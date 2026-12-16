import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  formatRupiah,
  type Artisan,
  type CraftProduct,
} from '../../data/products'
import { FavoriteButton } from '../catalog/FavoriteButton'
import {
  rememberClickedProduct,
  rememberMakerJump,
} from '../catalog/productTransition'
import type { ShopTheme } from './shopThemes'

type StoreInteriorProps = {
  artisan: Artisan
  products: CraftProduct[]
  theme?: ShopTheme
  tint: string
  onLeave: () => void
}

// Each stall paints its sign and counter in its own colours, some of them
// pale (Tenostori's cream). The text on them is picked for contrast instead
// of always being white, and a theme colour is used for small text only
// where it stays readable on that background.
const INK_DARK = '#2a1d16'
const INK_LIGHT = '#fff8ee'
const TAG_PAPER = '#fffaf0'

function luminance(hex: string) {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function signColors(palette: ShopTheme['palette']) {
  const ink =
    contrast(INK_DARK, palette.secondary) > contrast(INK_LIGHT, palette.secondary)
      ? INK_DARK
      : INK_LIGHT
  const rgb = ink === INK_DARK ? '42, 29, 22' : '255, 248, 238'
  const label =
    [palette.accent, palette.primary].find(
      (color) => contrast(color, palette.secondary) >= 3,
    ) ?? ink
  const price =
    contrast(palette.primary, TAG_PAPER) >= 4.5 ? palette.primary : INK_DARK
  return {
    '--store-ink': ink,
    '--store-ink-soft': `rgba(${rgb}, 0.84)`,
    '--store-ink-faint': `rgba(${rgb}, 0.1)`,
    '--store-ink-line': `rgba(${rgb}, 0.32)`,
    '--store-label': label,
    '--store-price': price,
  }
}

const phoneQuery = '(max-width: 520px)'
const tabletQuery = '(max-width: 860px)'

// Products a shelf: 2 on phones, 3 on wide phones / landscape, 4 otherwise,
// so every row stands on its own plank
function useShelfSize() {
  const read = () =>
    window.matchMedia(phoneQuery).matches
      ? 2
      : window.matchMedia(tabletQuery).matches
        ? 3
        : 4
  const [size, setSize] = useState(read)
  useEffect(() => {
    const update = () => setSize(read())
    const queries = [phoneQuery, tabletQuery].map((q) => window.matchMedia(q))
    queries.forEach((media) => media.addEventListener('change', update))
    return () =>
      queries.forEach((media) => media.removeEventListener('change', update))
  }, [])
  return size
}

// The inside of a stall: its awning and sign up top, its own products set
// out on wooden shelves with price tags, and a counter at the bottom.
export function StoreInterior({
  artisan,
  products,
  theme,
  tint,
  onLeave,
}: StoreInteriorProps) {
  const reducedMotion = useReducedMotion() ?? false
  const shelfSize = useShelfSize()
  // Walking in: in front of the closed doors with a welcome, then the doors
  // swing open, then the products are set out on the shelves
  const [phase, setPhase] = useState<'welcome' | 'opening' | 'inside'>(
    reducedMotion ? 'inside' : 'welcome',
  )
  const entered = phase !== 'welcome'
  const closeRef = useRef<HTMLButtonElement>(null)
  const palette = theme?.palette ?? {
    primary: tint,
    secondary: '#172d3a',
    accent: '#e5b84b',
    wall: '#f4e6d6',
  }

  useEffect(() => {
    if (phase !== 'welcome') return
    const timer = window.setTimeout(() => setPhase('opening'), 1500)
    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (entered) closeRef.current?.focus({ preventScroll: true })
  }, [entered])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onLeave()
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = overflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [onLeave])

  const shelves: CraftProduct[][] = []
  for (let i = 0; i < products.length; i += shelfSize) {
    shelves.push(products.slice(i, i + shelfSize))
  }

  const closed = Boolean(artisan.isClosedPermanently)
  const whatsapp = artisan.whatsappNumber?.replace(/\D/g, '')

  return createPortal(
    <motion.div
      animate={{ opacity: 1 }}
      aria-labelledby="store-interior-title"
      aria-modal="true"
      className="store"
      data-lenis-prevent
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      role="dialog"
      style={
        {
          '--store-primary': palette.primary,
          '--store-secondary': palette.secondary,
          '--store-accent': palette.accent,
          '--store-wall': palette.wall,
          ...signColors(palette),
        } as CSSProperties
      }
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
    >
      <motion.div
        animate={{ scale: 1, y: 0, opacity: 1 }}
        className="store__room"
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.92, y: 30, opacity: 0 }}
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.86, y: 50, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="store__awning" aria-hidden="true" />

        <header className="store__sign">
          <img alt="" className="store__logo" src={artisan.logo} />
          <div className="store__sign-text">
            <p className="store__eyebrow">
              {artisan.specialty} · {artisan.area}, Kec. {artisan.neighborhood}
            </p>
            <h2 id="store-interior-title">{artisan.name}</h2>
            <p className="store__hours">
              <span
                className={`store__status${closed ? ' store__status--closed' : ''}`}
              >
                {closed ? 'Tutup permanen' : 'Buka'}
              </span>
              {!closed && artisan.operatingHours}
            </p>
          </div>
          <button
            className="store__leave"
            onClick={onLeave}
            ref={closeRef}
            type="button"
          >
            <span aria-hidden="true">←</span> Keluar
            <span className="store__long"> toko</span>
          </button>
        </header>

        <div className="store__wall" data-entered={entered || undefined}>
          {products.length === 0 ? (
            <p className="store__empty">
              Rak toko ini sedang kosong. Belum ada produk aktif di katalog.
            </p>
          ) : (
            shelves.map((row, rowIndex) => (
              <section
                aria-label={`Rak ${rowIndex + 1}`}
                className="store__shelf"
                key={rowIndex}
              >
                <ul
                  className="store__items"
                  style={{
                    gridTemplateColumns: `repeat(${shelfSize}, minmax(0, 1fr))`,
                  }}
                >
                  {row.map((product, index) => (
                    <motion.li
                      animate={
                        entered ? { opacity: 1, y: 0 } : { opacity: 0, y: -28 }
                      }
                      className="store__item"
                      initial={reducedMotion ? false : { opacity: 0, y: -28 }}
                      key={product.id}
                      style={
                        {
                          '--tag-delay': `${0.55 + (rowIndex * shelfSize + index) * 0.08}s`,
                        } as CSSProperties
                      }
                      transition={{
                        delay: 0.35 + (rowIndex * shelfSize + index) * 0.08,
                        duration: 0.45,
                        ease: [0.2, 0.8, 0.2, 1],
                      }}
                    >
                      <Link
                        className="store__product"
                        onClick={() => {
                          rememberClickedProduct(product.id)
                          rememberMakerJump(null)
                        }}
                        to={`/kerajinan/${product.id}`}
                        viewTransition
                      >
                        <span className="store__photo">
                          <img
                            alt={product.images[0].alt}
                            decoding="async"
                            loading="lazy"
                            src={product.images[0].src}
                          />
                        </span>
                        <span className="store__tag">
                          <span className="store__tag-name">{product.name}</span>
                          <span className="store__tag-price">
                            {formatRupiah(product.price)}
                          </span>
                        </span>
                      </Link>
                      <FavoriteButton
                        className="store__fav"
                        productId={product.id}
                        productName={product.name}
                      />
                    </motion.li>
                  ))}
                </ul>
                <div className="store__plank" aria-hidden="true" />
              </section>
            ))
          )}
        </div>

        <footer className="store__counter">
          <p>
            {products.length} karya di rak · Ketuk produk untuk melihat detail
          </p>
          <div className="store__counter-actions">
            <Link
              className="button button--ghost button--md"
              state={{ focusedArtisanId: artisan.id }}
              to={`/pengrajin/${artisan.id}`}
              viewTransition
            >
              Profil<span className="store__long"> &amp; cerita toko</span>
            </Link>
            {whatsapp && !closed && (
              <a
                className="button button--ghost button--md"
                href={`https://wa.me/${whatsapp}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                Chat<span className="store__long"> penjual</span>
              </a>
            )}
            <a
              className="button button--primary button--md"
              href={artisan.gmaps_url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="store__long">Petunjuk arah</span>
              <span className="store__short">Arah</span>{' '}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </footer>

        {/* a sweep of light across the room as the doors open */}
        {phase !== 'welcome' && !reducedMotion && (
          <motion.div
            animate={{ x: '120%', opacity: [0, 0.7, 0] }}
            aria-hidden="true"
            className="store__light"
            initial={{ x: '-120%', opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.15 }}
          />
        )}

        {phase !== 'inside' && (
          <div
            aria-hidden="true"
            className="store__entrance"
            onClick={() => setPhase('opening')}
          >
            {(['left', 'right'] as const).map((side) => (
              <motion.div
                animate={
                  entered
                    ? { rotateY: side === 'left' ? 100 : -100, opacity: 0 }
                    : { rotateY: 0, opacity: 1 }
                }
                className={`store__door store__door--${side}`}
                initial={false}
                key={side}
                onAnimationComplete={() => {
                  if (entered && side === 'left') setPhase('inside')
                }}
                transition={{
                  rotateY: { duration: 0.9, ease: [0.45, 0, 0.2, 1] },
                  opacity: { duration: 0.3, delay: 0.6 },
                }}
              />
            ))}

            <motion.div
              animate={
                entered
                  ? { opacity: 0, scale: 1.08, y: -10 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              className="store__welcome"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              transition={
                entered
                  ? { duration: 0.3 }
                  : { duration: 0.55, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }
              }
            >
              <span
                className={`store__open-sign${closed ? ' store__open-sign--closed' : ''}`}
              >
                {closed ? 'Tutup' : 'Buka'}
              </span>
              <motion.img
                alt=""
                animate={{ scale: 1, rotate: 0 }}
                className="store__welcome-logo"
                initial={{ scale: 0.4, rotate: -20 }}
                src={artisan.logo}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.35 }}
              />
              <p className="store__welcome-eyebrow">Selamat datang di</p>
              <p className="store__welcome-name">{artisan.name}</p>
              <p className="store__welcome-hint">Ketuk untuk masuk</p>
            </motion.div>
          </div>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
