import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react'
import { Link, useSearchParams } from 'react-router-dom'
import accessoryImage from '../assets/handmade-accecoris.jpg'
import weavingImage from '../assets/handmade-anyaman.jpg'
import batikImage from '../assets/handmade-batik.jpg'
import woodImage from '../assets/handmade-kayu.jpg'
import ceramicImage from '../assets/handmade-keramik.jpg'
import {
  categoryOfQuery,
  correctQuery,
  countMatchedTokens,
  matchesTokens,
  searchTokens,
} from '../components/catalog/catalogSearch'
import { ProductCard } from '../components/catalog/ProductCard'
import { useRotatingPicks } from '../components/catalog/useRotatingPicks'
import { favoriteProducts, useIdList } from '../components/catalog/savedProducts'
import { useMascotGuideActions } from '../components/mascot/MascotGuideContext'
import { scrollToY } from '../components/layout/smoothScroll'
import { Container } from '../components/ui/Container'
import { Dropdown, type DropdownOption } from '../components/ui/Dropdown'
import { Reveal } from '../components/ui/Reveal'
import { visibleCatalogProducts } from '../demo/catalogSync'
import {
  craftCategories,
  formatRupiah,
  type CraftCategory,
  type CraftProduct,
} from '../data/products'
import { Tone } from '../components/ui/Tone'

const products = visibleCatalogProducts()

const categoryLook: Record<CraftCategory, { image: string; tint: string }> = {
  Batik: { image: batikImage, tint: '#f2967a' },
  Anyaman: { image: weavingImage, tint: '#e8c46a' },
  Keramik: { image: ceramicImage, tint: '#6fa8ec' },
  Kayu: { image: woodImage, tint: '#c08552' },
  Aksesori: { image: accessoryImage, tint: '#c79ae8' },
}

// What the mascot says when a category is picked
const categoryRemarks: Record<CraftCategory, string> = {
  Batik: 'Batik! Lihat motif dan warna buatan tangan pengrajinnya.',
  Anyaman: 'Anyaman! Dibuat helai demi helai, sabar banget.',
  Keramik: 'Keramik! Dibentuk dari tanah liat dengan tangan.',
  Kayu: 'Kayu! Dipahat dan dihaluskan satu per satu.',
  Aksesori: 'Aksesori! Cocok buat hadiah kecil yang punya cerita.',
}

const neighborhoods = [
  ...new Set(products.map((product) => product.artisan.neighborhood)),
].sort((first, second) => first.localeCompare(second, 'id-ID'))

const priceRanges = [
  { id: 'semua', label: 'Semua' },
  { id: '0-100000', label: '< Rp100 rb', min: 0, max: 100000 },
  { id: '100000-250000', label: '100–250 rb', min: 100000, max: 250000 },
  { id: '250000-500000', label: '250–500 rb', min: 250000, max: 500000 },
  { id: '500000-', label: '> Rp500 rb', min: 500000 },
]

const sortOptions: DropdownOption[] = [
  { value: 'pilihan', label: 'Pilihan' },
  { value: 'termurah', label: 'Termurah' },
  { value: 'termahal', label: 'Termahal' },
  { value: 'nama', label: 'Nama A–Z' },
]

const neighborhoodOptions: DropdownOption[] = [
  { value: 'semua', label: 'Semua', hint: `${products.length}` },
  ...neighborhoods.map((neighborhood) => ({
    value: neighborhood.toLocaleLowerCase('id-ID'),
    label: neighborhood,
    hint: `${
      products.filter(
        (product) => product.artisan.neighborhood === neighborhood,
      ).length
    }`,
  })),
]

const priceOptions: DropdownOption[] = priceRanges.map((range) => ({
  value: range.id,
  label: range.label,
  hint: `${
    products.filter(
      (product) =>
        product.price >= (range.min ?? 0) &&
        product.price < (range.max ?? Infinity),
    ).length
  }`,
}))

const suggestions = ['eceng gondok', 'kayu jati', 'mutiara', 'clay', 'tas']

const featuredIds = [
  'dewi-saraswati-mangrove',
  'witrove-tas-tenun',
  'indopot-vase-bunga-matahari',
]
const featured = featuredIds
  .map((id) => products.find((product) => product.id === id))
  .filter((product): product is CraftProduct => product !== undefined)

const lowercase = (value: string) => value.toLocaleLowerCase('id-ID')

const pickEase = [0.2, 0.8, 0.2, 1] as const

// The fanned "Karya pilihan" cards: the cards stay put, and one at a time
// their photo and details cross-fade to another work from the catalog
function FeaturedPicks() {
  const reduceMotion = useReducedMotion() ?? false
  const handRef = useRef<HTMLDivElement>(null)
  const inView = useInView(handRef)
  const [isHeld, setIsHeld] = useState(false)
  const picks = useRotatingPicks(featured, {
    paused: reduceMotion || !inView || isHeld,
  })

  return (
    <div
      className="shop-hero__float"
      aria-label="Karya pilihan"
      ref={handRef}
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      <p className="shop-hero__float-label">
        <span aria-hidden="true">✦</span> Karya pilihan
      </p>
      {picks.map((product, index) => (
        <Link
          key={index}
          to={`/kerajinan/${product.id}`}
          viewTransition
          className="shop-pick"
          style={
            {
              '--i': index,
              '--tint': categoryLook[product.category].tint,
            } as CSSProperties
          }
        >
          <span className="pick-swap">
            <AnimatePresence initial={false}>
              <motion.span
                key={product.id}
                className="pick-swap__face shop-pick__face"
                style={
                  { '--tint': categoryLook[product.category].tint } as CSSProperties
                }
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                transition={{ duration: 0.8, ease: pickEase }}
              >
                <span className="shop-pick__photo">
                  <img
                    src={product.images[0].src}
                    alt={product.images[0].alt}
                    decoding="async"
                  />
                </span>
                <span className="shop-pick__meta">
                  <span className="shop-pick__category">
                    {product.category}
                  </span>
                  <strong>{product.name}</strong>
                  <span className="shop-pick__price">
                    {formatRupiah(product.price)}
                  </span>
                </span>
              </motion.span>
            </AnimatePresence>
          </span>
        </Link>
      ))}
    </div>
  )
}

function countBy(category: CraftCategory) {
  return products.filter((product) => product.category === category).length
}

function sortProducts(list: CraftProduct[], sort: string) {
  const sorted = [...list]
  if (sort === 'termurah') sorted.sort((a, b) => a.price - b.price)
  if (sort === 'termahal') sorted.sort((a, b) => b.price - a.price)
  if (sort === 'nama') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'id-ID'))
  }
  return sorted
}

const PAGE_SIZE = 12

/** The filters in the URL, without the page number. */
function filterSignatureOf(searchParams: URLSearchParams) {
  const params = new URLSearchParams(searchParams)
  params.delete('hal')
  params.sort()
  return params.toString()
}

// The leaving page slides out against the direction of travel. `direction`
// comes from AnimatePresence, so it is current even for the leaving page.
const pageVariants = {
  leave: (direction: number) => ({ opacity: 0, x: direction * -40 }),
}

/** Page numbers to show, with null standing for a "…" gap. */
function pageNumbers(current: number, total: number) {
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((first, second) => first - second)

  return sorted.flatMap((page, index) => {
    const previous = sorted[index - 1]
    if (previous === undefined || page - previous === 1) return [page]
    // A gap of exactly one page is shown as that page, not as "…"
    return page - previous === 2 ? [page - 1, page] : [null, page]
  })
}

export function CatalogPage() {
  const reduceMotion = useReducedMotion()
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('q') ?? '',
  )
  const categoryFilter = searchParams.get('kategori') ?? 'semua'
  const neighborhoodFilter = searchParams.get('kecamatan') ?? 'semua'
  const sort = searchParams.get('urut') ?? 'pilihan'
  const minParam = searchParams.get('harga-min') ?? ''
  const maxParam = searchParams.get('harga-max') ?? ''
  const minimumPrice = Number(minParam || 0)
  const maximumPrice = maxParam ? Number(maxParam) : Infinity
  const priceRangeId = minParam || maxParam ? `${minParam}-${maxParam}` : 'semua'
  const activeRange = priceRanges.find((range) => range.id === priceRangeId)
  const normalizedSearch = lowercase(searchTerm.trim())

  // Hearts saved in this browser; ?favorit=1 shows only those
  const favorites = useIdList(favoriteProducts)
  const onlyFavorites = searchParams.get('favorit') === '1'

  const baseProducts = products.filter((product) => {
      const matchesCategory =
        categoryFilter === 'semua' ||
        lowercase(product.category) === categoryFilter
      const matchesNeighborhood =
        neighborhoodFilter === 'semua' ||
        lowercase(product.artisan.neighborhood) === neighborhoodFilter
      const matchesPrice =
        product.price >= minimumPrice && product.price < maximumPrice

      const matchesFavorites =
        !onlyFavorites || favorites.includes(product.id)

      return (
        matchesCategory &&
        matchesNeighborhood &&
        matchesPrice &&
        matchesFavorites
      )
    })

  // Search word by word; if nothing matches, try again with typos fixed.
  // A query that is just a category name filters by that category.
  const matchesQuery = (product: CraftProduct, words: string[]) => {
    const category = categoryOfQuery(words, craftCategories)
    return category
      ? product.category === category
      : matchesTokens(product, words)
  }
  const tokens = searchTokens(normalizedSearch)
  const queryIsCategory = categoryOfQuery(tokens, craftCategories) !== null
  const exactMatches = baseProducts.filter((product) =>
    matchesQuery(product, tokens),
  )
  const correctedTokens =
    exactMatches.length === 0 && tokens.length > 0 && !queryIsCategory
      ? correctQuery(tokens, products)
      : null
  const correctedMatches = correctedTokens
    ? baseProducts.filter((product) => matchesQuery(product, correctedTokens))
    : []
  const correctedQuery =
    correctedMatches.length > 0 ? correctedTokens?.join(' ') : undefined
  // Several words but no product has all of them: show those with some,
  // the ones matching the most words first
  const partialTokens = correctedTokens ?? tokens
  const partialMatches =
    exactMatches.length === 0 &&
    !correctedQuery &&
    !queryIsCategory &&
    tokens.length > 1
      ? baseProducts
          .map((product) => ({
            product,
            score: countMatchedTokens(product, partialTokens),
          }))
          .filter((entry) => entry.score > 0)
          .sort((first, second) => second.score - first.score)
          .map((entry) => entry.product)
      : []
  const isPartial = partialMatches.length > 0
  const filteredProducts = isPartial
    ? sort === 'pilihan'
      ? partialMatches
      : sortProducts(partialMatches, sort)
    : sortProducts(correctedQuery ? correctedMatches : exactMatches, sort)

  // Pages live in the URL (?hal=2), so Back/Forward move between pages
  // and a product page returns to the page it was opened from
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const requestedPage = Math.floor(Number(searchParams.get('hal')) || 1)
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages)
  const firstIndex = (currentPage - 1) * PAGE_SIZE
  const visibleProducts = filteredProducts.slice(
    firstIndex,
    firstIndex + PAGE_SIZE,
  )
  const resultsRef = useRef<HTMLElement>(null)
  const scrollAfterPageChange = useRef(false)

  // The mascot follows along: it comments on the category just picked,
  // and offers help when a search comes back empty
  const say = useMascotGuideActions()
  const lastCategory = useRef(categoryFilter)
  useEffect(() => {
    if (lastCategory.current === categoryFilter) return
    lastCategory.current = categoryFilter
    const category = craftCategories.find(
      (item) => lowercase(item) === categoryFilter,
    )
    say(
      category
        ? `${categoryRemarks[category]}\nAda ${countBy(category)} karya untukmu.`
        : `Semua kategori tampil lagi: ${products.length} karya.`,
    )
  }, [categoryFilter, say])

  const isEmpty = filteredProducts.length === 0
  useEffect(() => {
    if (!isEmpty) return
    // Wait until the visitor stops typing
    const timeoutId = window.setTimeout(
      () =>
        say(
          onlyFavorites
            ? 'Favoritmu masih kosong. Tekan ikon hati di kartu karya ya!'
            : 'Belum ketemu nih. Coba kata lain atau longgarkan filternya ya.',
        ),
      1000,
    )
    return () => window.clearTimeout(timeoutId)
  }, [isEmpty, normalizedSearch, onlyFavorites, say])

  // Remember what changed last, to pick the animation: a new page slides in
  // from the side it was asked for (also on Back/Forward), a new filter
  // result rises into place.
  const filterSignature = filterSignatureOf(searchParams)
  const [motionState, setMotionState] = useState({
    page: currentPage,
    filters: filterSignature,
    direction: 1,
    cause: 'none' as 'none' | 'page' | 'filter',
  })
  if (
    motionState.page !== currentPage ||
    motionState.filters !== filterSignature
  ) {
    setMotionState({
      page: currentPage,
      filters: filterSignature,
      direction: currentPage >= motionState.page ? 1 : -1,
      cause: motionState.filters !== filterSignature ? 'filter' : 'page',
    })
  }
  const { direction, cause } = motionState
  const slide = reduceMotion ? 0 : 56

  // After a page button, glide to the top of the new page. Only then:
  // Back/Forward keep the position restored by <ScrollRestoration>.
  useEffect(() => {
    if (!scrollAfterPageChange.current) return
    scrollAfterPageChange.current = false
    const results = resultsRef.current
    if (!results) return
    const stickyOffset = window.innerWidth >= 960 ? 220 : 200
    const top = results.getBoundingClientRect().top + window.scrollY
    scrollToY(top - stickyOffset, { smooth: !reduceMotion })
  }, [currentPage, reduceMotion])

  function goToPage(page: number) {
    const nextParams = new URLSearchParams(searchParams)
    if (page <= 1) nextParams.delete('hal')
    else nextParams.set('hal', String(page))
    scrollAfterPageChange.current = true
    setSearchParams(nextParams, { preventScrollReset: true })
  }

  const activeCategory = craftCategories.find(
    (category) => lowercase(category) === categoryFilter,
  )
  const activeNeighborhood = neighborhoods.find(
    (neighborhood) => lowercase(neighborhood) === neighborhoodFilter,
  )

  function updateParams(changes: Record<string, string>) {
    const nextParams = new URLSearchParams(searchParams)

    // Any filter change starts again from the first page
    nextParams.delete('hal')

    Object.entries(changes).forEach(([key, value]) => {
      if (value === 'semua' || value === '' || value === 'pilihan') {
        nextParams.delete(key)
      } else {
        nextParams.set(key, value)
      }
    })

    setSearchParams(nextParams, { replace: true, preventScrollReset: true })
  }

  function updateSearch(value: string) {
    setSearchTerm(value)
    updateParams({ q: value.trim() ? value : '' })
  }

  function updatePriceRange(id: string) {
    const range = priceRanges.find((item) => item.id === id)
    updateParams({
      'harga-min': range?.min ? String(range.min) : '',
      'harga-max': range?.max ? String(range.max) : '',
    })
  }

  function clearFilters() {
    setSearchTerm('')
    setSearchParams(new URLSearchParams(), {
      replace: true,
      preventScrollReset: true,
    })
  }

  const activeFilters = [
    normalizedSearch && {
      key: 'q',
      label: `“${searchTerm.trim()}”`,
      clear: () => updateSearch(''),
    },
    activeCategory && {
      key: 'kategori',
      label: activeCategory,
      clear: () => updateParams({ kategori: '' }),
    },
    activeNeighborhood && {
      key: 'kecamatan',
      label: `Kec. ${activeNeighborhood}`,
      clear: () => updateParams({ kecamatan: '' }),
    },
    onlyFavorites && {
      key: 'favorit',
      label: '♥ Favorit',
      clear: () => updateParams({ favorit: '' }),
    },
    priceRangeId !== 'semua' && {
      key: 'harga',
      label:
        activeRange?.label ??
        `${formatRupiah(minimumPrice)}${maxParam ? ` – ${formatRupiah(maximumPrice)}` : '+'}`,
      clear: () => updatePriceRange('semua'),
    },
  ].filter(
    (filter): filter is { key: string; label: string; clear: () => void } =>
      Boolean(filter),
  )

  return (
    <div className="shop">
      <section className="shop-hero">
        <Container>
          <div className="shop-hero__grid">
            <Reveal data-mascot-topic="catalogHero">
              <p className="shop-hero__eyebrow">
                <span className="shop-hero__pulse" aria-hidden="true" />
                Katalog kerajinan Surabaya
              </p>
              <h1 className="shop-hero__title">
                Pilih karyanya, <em>kenali pembuatnya.</em>
              </h1>
              <p className="shop-hero__lead">
                {products.length} karya tangan dari pengrajin batik, anyaman,
                keramik, kayu, dan aksesori di seluruh Surabaya.
              </p>

              <form
                className="shop-search"
                role="search"
                onSubmit={(event) => event.preventDefault()}
              >
                <label className="sr-only" htmlFor="catalog-search">
                  Cari karya, bahan, atau pengrajin
                </label>
                <svg
                  className="shop-search__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.6-3.6" />
                </svg>
                <input
                  autoComplete="off"
                  className="shop-search__input"
                  id="catalog-search"
                  onChange={(event) => updateSearch(event.target.value)}
                  placeholder="Cari batik, eceng gondok, nama pengrajin…"
                  type="search"
                  value={searchTerm}
                />
                {searchTerm && (
                  <button
                    className="shop-search__clear"
                    type="button"
                    onClick={() => updateSearch('')}
                    aria-label="Hapus pencarian"
                  >
                    ×
                  </button>
                )}
              </form>

              <div className="shop-hero__suggest">
                <span>Coba:</span>
                {suggestions.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => updateSearch(word)}
                    aria-pressed={normalizedSearch === word}
                  >
                    {word}
                  </button>
                ))}
              </div>
            </Reveal>

            <FeaturedPicks />
          </div>
        </Container>
      </section>

      <Container>
        <nav
          className="shop-cats"
          aria-label="Kategori kerajinan"
          data-mascot-topic="catalogCategories"
        >
          <button
            type="button"
            className="shop-cat shop-cat--all"
            aria-pressed={categoryFilter === 'semua'}
            onClick={() => updateParams({ kategori: '' })}
          >
            <span className="shop-cat__collage" aria-hidden="true">
              {(['Batik', 'Anyaman', 'Keramik', 'Aksesori'] as const).map(
                (category) => (
                  <img
                    key={category}
                    src={categoryLook[category].image}
                    alt=""
                    loading="lazy"
                  />
                ),
              )}
            </span>
            <span className="shop-cat__name">Semua</span>
            <span className="shop-cat__count">{products.length} karya</span>
          </button>
          {craftCategories.map((category) => (
            <button
              key={category}
              type="button"
              className="shop-cat"
              aria-pressed={categoryFilter === lowercase(category)}
              onClick={() =>
                updateParams({
                  kategori:
                    categoryFilter === lowercase(category)
                      ? ''
                      : lowercase(category),
                })
              }
              style={
                {
                  '--tint': categoryLook[category].tint,
                  '--image': `url("${categoryLook[category].image}")`,
                } as CSSProperties
              }
            >
              <span className="shop-cat__name">{category}</span>
              <span className="shop-cat__count">
                {countBy(category)} karya
              </span>
            </button>
          ))}
        </nav>

        {/* the filter bar sticks only while the results are on screen */}
        <div className="shop-browse">
        <div className="shop-bar">
          <p className="shop-bar__count" aria-live="polite">
            <strong>{filteredProducts.length}</strong>
            <span> dari {products.length} karya</span>
          </p>

          <div className="shop-bar__controls">
            <Dropdown
              label="Kecamatan"
              value={neighborhoodFilter}
              options={neighborhoodOptions}
              onChange={(value) => updateParams({ kecamatan: value })}
            />
            <Dropdown
              label="Harga"
              value={activeRange ? priceRangeId : 'custom'}
              options={
                activeRange
                  ? priceOptions
                  : [{ value: 'custom', label: 'Khusus' }, ...priceOptions]
              }
              onChange={updatePriceRange}
            />
            <Dropdown
              label="Urutkan"
              value={sort}
              options={sortOptions}
              onChange={(value) => updateParams({ urut: value })}
              align="end"
            />
            <button
              type="button"
              className="shop-fav-toggle"
              aria-pressed={onlyFavorites}
              aria-label={`Tampilkan favorit saja (${favorites.length})`}
              onClick={() => updateParams({ favorit: onlyFavorites ? '' : '1' })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.5 0 5.4 3.5 4.3 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z" />
              </svg>
              <span className="shop-fav-toggle__label">Favorit</span>
              <span className="shop-fav-toggle__count">{favorites.length}</span>
            </button>
          </div>

          {activeFilters.length > 0 && (
            <div className="shop-bar__active">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  className="shop-pill"
                  onClick={filter.clear}
                  aria-label={`Hapus filter ${filter.label}`}
                >
                  {filter.label}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button
                type="button"
                className="shop-bar__reset"
                onClick={clearFilters}
              >
                Hapus semua
              </button>
            </div>
          )}
        </div>

        <section
          className="shop-results"
          aria-label="Hasil katalog"
          data-mascot-topic="catalogResults"
          ref={resultsRef}
        >
          {correctedQuery && (
            <p className="shop-correction" role="status">
              <span aria-hidden="true">🔎</span>
              <span>
                Tidak ada yang persis cocok dengan{' '}
                <q>{searchTerm.trim()}</q>. Menampilkan hasil untuk{' '}
                <strong>{correctedQuery}</strong>.
              </span>
              <button type="button" onClick={() => updateSearch(correctedQuery)}>
                Pakai ejaan ini
              </button>
            </p>
          )}

          {isPartial && (
            <p className="shop-correction" role="status">
              <span aria-hidden="true">🧩</span>
              <span>
                Tidak ada karya yang memuat semua kata{' '}
                <q>{searchTerm.trim()}</q>. Menampilkan karya yang cocok
                dengan sebagian katanya.
              </span>
            </p>
          )}

          {filteredProducts.length > 0 ? (
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={`halaman-${currentPage}`}
                className="shop-page"
                custom={direction}
                variants={pageVariants}
                exit="leave"
                transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeIn' }}
              >
                <motion.ul className="shop-grid" layout={!reduceMotion}>
                  <AnimatePresence mode="popLayout" initial={cause !== 'none'}>
                    {visibleProducts.map((product, index) => (
                      <motion.li
                        key={product.id}
                        layout={!reduceMotion}
                        initial={
                          reduceMotion
                            ? { opacity: 0 }
                            : cause === 'page'
                              ? { opacity: 0, x: direction * slide, y: 0, scale: 1 }
                              : { opacity: 0, x: 0, y: 24, scale: 0.94 }
                        }
                        animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
                        transition={{
                          type: 'spring',
                          stiffness: 230,
                          damping: 28,
                          delay: reduceMotion ? 0 : Math.min(index, 11) * 0.035,
                        }}
                      >
                        <ProductCard product={product} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="shop-empty">
              <div className="shop-empty__bubbles" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              {onlyFavorites && favorites.length === 0 ? (
                <>
                  <h2>Belum ada karya favorit.</h2>
                  <p>
                    Tekan ikon hati di kartu karya untuk menyimpannya di sini.
                    Favorit tersimpan di browser ini saja.
                  </p>
                </>
              ) : (
                <>
                  <h2>Belum ada karya yang cocok.</h2>
                  <p>
                    Coba kata lain atau longgarkan filternya. Siapa tahu karya
                    yang kamu cari sedang bersembunyi di kategori lain.
                  </p>
                </>
              )}
              <div className="shop-empty__cats">
                {craftCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setSearchTerm('')
                      setSearchParams(
                        new URLSearchParams({ kategori: lowercase(category) }),
                        { replace: true, preventScrollReset: true },
                      )
                    }}
                    style={
                      { '--tint': categoryLook[category].tint } as CSSProperties
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="button button--primary button--md"
                onClick={clearFilters}
              >
                Lihat semua karya
              </button>
            </div>
          )}

          {filteredProducts.length > 0 && (
            <nav className="shop-pager" aria-label="Halaman katalog">
              <p className="shop-pager__info">
                Menampilkan{' '}
                <strong>
                  {firstIndex + 1}–{firstIndex + visibleProducts.length}
                </strong>{' '}
                dari {filteredProducts.length} karya
              </p>

              {totalPages > 1 && (
                <div className="shop-pager__controls">
                  <button
                    type="button"
                    className="shop-pager__step"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Halaman sebelumnya"
                  >
                    <span aria-hidden="true">←</span>
                    <span className="shop-pager__step-text">Sebelumnya</span>
                  </button>

                  <ol className="shop-pager__pages">
                    {pageNumbers(currentPage, totalPages).map((page, index) =>
                      page === null ? (
                        <li key={`gap-${index}`} aria-hidden="true">
                          <span className="shop-pager__gap">…</span>
                        </li>
                      ) : (
                        <li key={page}>
                          <button
                            type="button"
                            className="shop-pager__page"
                            onClick={() => goToPage(page)}
                            aria-current={
                              page === currentPage ? 'page' : undefined
                            }
                            aria-label={`Halaman ${page}`}
                          >
                            {page}
                          </button>
                        </li>
                      ),
                    )}
                  </ol>

                  <button
                    type="button"
                    className="shop-pager__step"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Halaman berikutnya"
                  >
                    <span className="shop-pager__step-text">Berikutnya</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </nav>
          )}
        </section>
        </div>

        <Reveal className="shop-cta" data-mascot-topic="catalogCta">
          <div>
            <p className="shop-cta__eyebrow">Di balik setiap karya</p>
            <h2>
              Ada <Tone>tangan dan cerita</Tone> yang membuatnya.
            </h2>
            <p>
              Masuk ke pasar pengrajin untuk melihat toko, lokasi, dan cara
              mereka berkarya.
            </p>
          </div>
          <Link
            className="button button--accent button--lg"
            to="/pengrajin"
            viewTransition
          >
            Jelajahi pengrajin
          </Link>
        </Reveal>

        <p className="shop-note">
          Data produk dan pengrajin pada katalog ini merupakan ilustrasi.
          Hubungi pengrajin untuk memastikan harga dan ketersediaan.
        </p>
      </Container>
    </div>
  )
}
