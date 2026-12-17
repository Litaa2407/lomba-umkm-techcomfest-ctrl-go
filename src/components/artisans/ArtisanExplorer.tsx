import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { visibleCatalogArtisans, visibleCatalogProducts } from '../../demo/catalogSync'
import { craftCategories, type CraftCategory } from '../../data/products'
import { Badge } from '../ui/Badge'
import { shopThemes } from './shopThemes'
import type {
  ReefController,
  ReefQuality,
  ReefViewMode,
} from './reefScene'
import { Tone } from '../ui/Tone'
import { StoreInterior } from './StoreInterior'

const categoryTint: Record<CraftCategory, string> = {
  Batik: '#f2967a',
  Anyaman: '#e8c46a',
  Keramik: '#6fa8ec',
  Kayu: '#c08552',
  Aksesori: '#c79ae8',
}

type Mode = ReefQuality | 'flat'
type Filter = CraftCategory | 'Semua'
type ExplorerLocationState = {
  focusedArtisanId?: unknown
}

const explorerReturnKey = 'surocraft:artisan-explorer-return'
const artisans = visibleCatalogArtisans()
const products = visibleCatalogProducts()

// How much 3D this device gets. No WebGL, or data saver on, gets the flat
// (2D) version of the same explorer; modest devices get the light 3D scene.
function detectMode(): Mode {
  if (typeof window === 'undefined') return 'flat'
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  if (connection?.saveData) return 'flat'

  try {
    const probe = document.createElement('canvas')
    const gl = probe.getContext('webgl2') ?? probe.getContext('webgl')
    if (!gl) return 'flat'
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    return 'flat'
  }

  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory
  const cores = navigator.hardwareConcurrency ?? 4
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 560
  if ((memory !== undefined && memory <= 4) || cores <= 4 || smallScreen) {
    return 'low'
  }
  return 'high'
}

const productsByArtisan = new Map<string, typeof products>()
for (const product of products) {
  const list = productsByArtisan.get(product.artisan.id) ?? []
  list.push(product)
  productsByArtisan.set(product.artisan.id, list)
}

export function ArtisanExplorer() {
  const location = useLocation()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion() ?? false
  const stageRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<ReefController | null>(null)
  const [mode] = useState<Mode>(detectMode)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(() => {
    const locationState = location.state as ExplorerLocationState | null
    const savedId =
      typeof window === 'undefined'
        ? null
        : window.sessionStorage.getItem(explorerReturnKey)
    if (savedId) window.sessionStorage.removeItem(explorerReturnKey)
    const requestedId =
      new URLSearchParams(location.search).get('toko') ??
      savedId ??
      (typeof locationState?.focusedArtisanId === 'string'
        ? locationState.focusedArtisanId
        : null)
    const restoredIndex = artisans.findIndex(
      (entry) => entry.id === requestedId,
    )
    return restoredIndex >= 0 ? restoredIndex : 0
  })
  const [filter, setFilter] = useState<Filter>('Semua')
  const [viewMode, setViewMode] = useState<ReefViewMode>('focus')
  const viewModeRef = useRef<ReefViewMode>('focus')

  const show3d = mode !== 'flat' && !failed
  const artisan = artisans[focusedIndex]
  const artisanProducts = productsByArtisan.get(artisan.id) ?? []

  const availableCategories = craftCategories.filter((item) =>
    artisans.some((entry) => entry.specialty === item),
  )
  const visibleIndexes = useMemo(
    () =>
      artisans
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) => filter === 'Semua' || entry.specialty === filter)
        .map(({ index }) => index),
    [filter],
  )
  // The open store lives in the URL (?toko=id): Back leaves the store, and
  // returning from a product page walks straight back into it.
  const openStoreId = new URLSearchParams(location.search).get('toko')
  const openStore = artisans.find((entry) => entry.id === openStoreId) ?? null
  const openedHere = useRef(false)
  const openArtisan = useCallback(
    (id: string) => {
      window.sessionStorage.setItem(explorerReturnKey, id)
      const index = artisans.findIndex((entry) => entry.id === id)
      if (index >= 0) setFocusedIndex(index)
      openedHere.current = true
      navigate(
        { search: `?toko=${encodeURIComponent(id)}` },
        { preventScrollReset: true, state: { focusedArtisanId: id } },
      )
    },
    [navigate],
  )
  // Opened from here: step back out. Arrived by link: replace the entry.
  const leaveStore = useCallback(() => {
    if (openedHere.current) {
      openedHere.current = false
      navigate(-1)
    } else {
      navigate({ search: '' }, { replace: true, preventScrollReset: true })
    }
  }, [navigate])

  useEffect(() => {
    viewModeRef.current = viewMode
  }, [viewMode])

  // Fetch the thumbnails of the shops on either side ahead of time, so the
  // card never shows empty boxes while its pictures are still downloading
  useEffect(() => {
    for (const offset of [-1, 1]) {
      const neighbour =
        artisans[(focusedIndex + offset + artisans.length) % artisans.length]
      for (const product of (productsByArtisan.get(neighbour.id) ?? []).slice(0, 4)) {
        const image = new Image()
        image.decoding = 'async'
        image.src = product.images[0].src
      }
    }
  }, [focusedIndex])

  // Build the 3D scene once; Three.js is only downloaded here
  useEffect(() => {
    if (!show3d || !stageRef.current) return
    let cancelled = false
    const stage = stageRef.current

    import('./reefScene')
      .then(({ createReefScene }) => {
        if (cancelled) return
        controllerRef.current = createReefScene(stage, {
          stalls: artisans.map((entry) => ({
            id: entry.id,
            logo: entry.logo,
            tint: categoryTint[entry.specialty],
            closed: Boolean(entry.isClosedPermanently),
            theme: shopThemes[entry.id],
          })),
          quality: mode === 'high' ? 'high' : 'low',
          reducedMotion: prefersReducedMotion,
          initialIndex: 0,
          initialViewMode: viewModeRef.current,
          label: labelRef.current,
          onFocusChange: setFocusedIndex,
          onOpen: openArtisan,
          onViewModeChange: setViewMode,
          onReady: () => setReady(true),
        })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
      controllerRef.current?.dispose()
      controllerRef.current = null
    }
  }, [show3d, mode, prefersReducedMotion, openArtisan])

  useEffect(() => {
    controllerRef.current?.focus(focusedIndex)

    // keep the active logo in view in the strip (without scrolling the page)
    const strip = stripRef.current
    const active = strip?.querySelector<HTMLElement>('[aria-current="true"]')
    if (strip && active) {
      strip.scrollTo({
        left: active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [focusedIndex, ready, prefersReducedMotion])

  useEffect(() => {
    controllerRef.current?.setVisible(
      filter === 'Semua'
        ? null
        : new Set(artisans.filter((entry) => entry.specialty === filter).map((entry) => entry.id)),
    )
  }, [filter, ready])

  useEffect(() => {
    controllerRef.current?.setViewMode(viewMode)
  }, [viewMode, ready])

  // The open store covers the whole market: stop drawing it meanwhile
  const storeOpen = openStore !== null
  useEffect(() => {
    controllerRef.current?.setPaused(storeOpen)
  }, [storeOpen, ready])

  const go = (direction: 1 | -1) => {
    const position = visibleIndexes.indexOf(focusedIndex)
    const next =
      position === -1
        ? visibleIndexes[0]
        : visibleIndexes[
            (position + direction + visibleIndexes.length) % visibleIndexes.length
          ]
    if (next !== undefined) setFocusedIndex(next)
  }

  const chooseFilter = (next: Filter) => {
    setFilter(next)
    if (next !== 'Semua' && artisans[focusedIndex].specialty !== next) {
      const first = artisans.findIndex((entry) => entry.specialty === next)
      if (first >= 0) setFocusedIndex(first)
    }
  }

  const selectArtisan = (index: number) => {
    controllerRef.current?.focus(index)
    setFocusedIndex(index)
    if (viewMode === 'overview') setViewMode('focus')
  }

  const flatNeighbours = [-1, 0, 1].map((offset) => {
    const position = Math.max(0, visibleIndexes.indexOf(focusedIndex))
    return visibleIndexes[
      (position + offset + visibleIndexes.length) % visibleIndexes.length
    ]
  })

  return (
    <section
      aria-label="Jelajahi toko pengrajin"
      className={[
        'reef',
        show3d ? 'reef--3d' : 'reef--flat',
        ready ? 'reef--ready' : '',
      ].join(' ')}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement) return
        if (event.key === 'ArrowRight') go(1)
        if (event.key === 'ArrowLeft') go(-1)
      }}
    >
      <div className="reef__stage" ref={stageRef}>
        {show3d && (
          <div className="reef__label" ref={labelRef} aria-hidden="true">
            <span>{artisan.name}</span>
          </div>
        )}
        {show3d && !ready && (
          <p className="sr-only" role="status">
            Menyelam ke pasar...
          </p>
        )}
        {/* Without 3D this is the explorer itself; with 3D it stands in for
            the scene while Three.js loads, then fades out under it */}
        <div
          className={`reef__flat${show3d ? ' reef__flat--placeholder' : ''}`}
          aria-hidden="true"
        >
          {flatNeighbours.map((index, slot) => (
            <button
              className={`reef__flat-stall${slot === 1 ? ' reef__flat-stall--focus' : ''}`}
              key={`${artisans[index].id}-${slot}`}
              onClick={() => selectArtisan(index)}
              tabIndex={-1}
              type="button"
            >
              <img alt="" src={artisans[index].logo} />
            </button>
          ))}
        </div>
      </div>

      <header
        className="reef__head"
        data-mascot-topic="artisanList"
      >
        <p className="section-heading__eyebrow">Pasar bawah laut</p>
        <h1>
          Selami pasar <Tone color="sea">pengrajin Surabaya.</Tone>
        </h1>
        <div
          className="reef__filters"
          role="group"
          aria-label="Saring toko di pasar"
        >
          {(['Semua', ...availableCategories] as const).map((item) => (
            <button
              aria-pressed={filter === item}
              className={`reef__chip${filter === item ? ' reef__chip--active' : ''}`}
              key={item}
              onClick={() => chooseFilter(item)}
              style={
                item === 'Semua'
                  ? undefined
                  : ({ '--chip': categoryTint[item] } as CSSProperties)
              }
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
        <p className="reef__filter-scope">
          Filter menyaring tampilan pasar di atas.{' '}
          <a
            href="#artisan-directory"
            onClick={() =>
              document
                .getElementById('artisan-directory')
                ?.scrollIntoView({ behavior: 'auto' })
            }
          >
            Daftar lengkap tetap di bawah.
          </a>
        </p>
        {show3d && (
          <div
            className="reef__view-toggle"
            role="group"
            aria-label="Pilih tampilan pasar"
          >
            <button
              aria-pressed={viewMode === 'focus'}
              onClick={() => setViewMode('focus')}
              type="button"
            >
              Fokus toko
            </button>
            <button
              aria-pressed={viewMode === 'overview'}
              onClick={() => setViewMode('overview')}
              type="button"
            >
              Lihat semua
            </button>
          </div>
        )}
      </header>

      <div className="reef__dock">
        <p className="reef__hint">
          {show3d
            ? viewMode === 'overview'
              ? 'Geser untuk memutar pasar. Ketuk toko untuk memilih, ketuk lagi untuk masuk.'
              : 'Geser untuk berkeliling. Ketuk toko lain untuk memilih, lalu ketuk toko terpilih untuk masuk.'
            : 'Pilih toko di bawah'}
        </p>
        <button
          aria-label={`Masuk ke toko ${artisan.name}`}
          className="button button--primary button--md reef__quick-action"
          onClick={() => openArtisan(artisan.id)}
          type="button"
        >
          Masuk toko <span aria-hidden="true">↗</span>
        </button>
        <div className="reef__dock-row">
          <button
            aria-label="Toko sebelumnya"
            className="reef__arrow"
            onClick={() => go(-1)}
            type="button"
          >
            ←
          </button>
          <div
            className="reef__strip"
            ref={stripRef}
            role="group"
            aria-label="Pilih toko"
          >
            {artisans.map((entry, index) => {
              const shown = visibleIndexes.includes(index)
              return (
                <button
                  aria-current={index === focusedIndex}
                  aria-label={entry.name}
                  className="reef__strip-item"
                  disabled={!shown}
                  key={entry.id}
                  onClick={() => selectArtisan(index)}
                  title={entry.name}
                  type="button"
                >
                  <img alt="" src={entry.logo} />
                </button>
              )
            })}
          </div>
          <button
            aria-label="Toko berikutnya"
            className="reef__arrow"
            onClick={() => go(1)}
            type="button"
          >
            →
          </button>
        </div>
      </div>

      {/* The card itself stays put while the shop changes: only its contents
          are swapped, at once, with a light fade. (Fading the old card out
          before the new one came in left the spot empty for a moment.) */}
      <article aria-live="polite" className="reef__card">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="reef__card-body"
          initial={prefersReducedMotion ? false : { opacity: 0.35, y: 6 }}
          key={artisan.id}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="reef__card-head">
            <img alt="" className="reef__card-logo" src={artisan.logo} />
            <div>
              <Badge
                className="reef__card-badge"
                variant="neutral"
              >
                {artisan.specialty}
              </Badge>
              <h2>{artisan.name}</h2>
              <p className="reef__card-place">
                {artisan.area}, Kec. {artisan.neighborhood}
              </p>
            </div>
          </div>
          <p className="reef__card-story">{artisan.story}</p>
          <dl className="reef__card-facts">
            <div>
              <dt>Jam buka</dt>
              <dd>{artisan.operatingHours}</dd>
            </div>
            <div>
              <dt>Karya</dt>
              <dd>{artisanProducts.length} di katalog</dd>
            </div>
          </dl>
          {artisanProducts.length > 0 && (
            <ul className="reef__card-products" aria-label="Contoh karya">
              {artisanProducts.slice(0, 4).map((product) => (
                <li key={product.id}>
                  <Link
                    aria-label={product.name}
                    title={product.name}
                    to={`/kerajinan/${product.id}`}
                    viewTransition
                  >
                    <img alt="" decoding="async" src={product.images[0].src} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="reef__card-actions">
            {artisan.isClosedPermanently ? (
              <span className="reef__card-closed">Tutup permanen</span>
            ) : (
              <button
                className="button button--primary button--md"
                onClick={() => openArtisan(artisan.id)}
                type="button"
              >
                Masuk toko <span aria-hidden="true">↗</span>
              </button>
            )}
            <a
              className="button button--ghost button--md"
              href={artisan.gmaps_url}
              rel="noopener noreferrer"
              target="_blank"
            >
              Petunjuk arah
            </a>
          </div>
          {show3d && (
            <p className="reef__card-hint">
              Ketuk toko yang sedang dipilih atau tekan “Masuk toko” untuk melihat produk.
            </p>
          )}
        </motion.div>
      </article>

      <AnimatePresence>
        {openStore && (
          <StoreInterior
            artisan={openStore}
            key={openStore.id}
            onLeave={leaveStore}
            products={productsByArtisan.get(openStore.id) ?? []}
            theme={shopThemes[openStore.id]}
            tint={categoryTint[openStore.specialty]}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
