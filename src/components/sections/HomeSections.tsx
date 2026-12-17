import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Link, useLocation } from 'react-router-dom'
import accessoryImage from '../../assets/handmade-accecoris.jpg'
import weavingImage from '../../assets/handmade-anyaman.jpg'
import batikImage from '../../assets/handmade-batik.jpg'
import woodImage from '../../assets/handmade-kayu.jpg'
import ceramicImage from '../../assets/handmade-keramik.jpg'
import cityPhoto from '../../assets/hero-surabaya.jpg'
import {
  craftCategories,
  formatRupiah,
  type CraftCategory,
  type CraftProduct,
} from '../../data/products'
import {
  visibleCatalogArtisans,
  visibleCatalogProducts,
} from '../../demo/catalogSync'
import { useRotatingPicks } from '../catalog/useRotatingPicks'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { useIntroDone } from '../layout/introState'
import { TypewriterHeadline } from './TypewriterHeadline'
import { scrollToY } from '../layout/smoothScroll'
import { Tone } from '../ui/Tone'

const artisans = visibleCatalogArtisans()
const products = visibleCatalogProducts()
const heroEase = [0.2, 0.8, 0.2, 1] as const

// The three polaroids beside the hero: the frames stay, and one at a time
// their photo and caption cross-fade to another work from the catalog
function HeroStack({ introDone }: { introDone: boolean }) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const stackRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stackRef)
  const [isHeld, setIsHeld] = useState(false)
  const picks = useRotatingPicks(heroProducts, {
    paused: prefersReducedMotion || !introDone || !inView || isHeld,
  })

  return (
    <div
      className="hm-hero__stack"
      aria-label="Contoh karya"
      ref={stackRef}
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      {picks.map((product, index) => (
        <motion.div
          key={index}
          className="hm-polaroid"
          style={{ '--i': index } as CSSProperties}
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 60, rotate: 0 }
          }
          animate={introDone ? { opacity: 1, y: 0 } : undefined}
          transition={{
            type: 'spring',
            stiffness: 90,
            damping: 16,
            delay: prefersReducedMotion ? 0 : 0.3 + index * 0.15,
          }}
        >
          <Link to={`/kerajinan/${product.id}`} viewTransition>
            <span className="pick-swap">
              <AnimatePresence initial={false}>
                <motion.span
                  key={product.id}
                  className="pick-swap__face"
                  initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                  transition={{ duration: 0.8, ease: heroEase }}
                >
                  <img
                    src={product.images[0].src}
                    alt={product.images[0].alt}
                  />
                  <span className="hm-polaroid__caption">
                    <strong>{product.name}</strong>
                    <span>
                      {product.artisan.neighborhood} ·{' '}
                      {formatRupiah(product.price)}
                    </span>
                  </span>
                </motion.span>
              </AnimatePresence>
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}

const categoryLook: Record<
  CraftCategory,
  { image: string; tint: string; detail: string }
> = {
  Batik: { image: batikImage, tint: '#f2967a', detail: 'Motif yang bercerita' },
  Anyaman: { image: weavingImage, tint: '#e8c46a', detail: 'Rapi dari jemari' },
  Keramik: { image: ceramicImage, tint: '#6fa8ec', detail: 'Bentuk dari tanah' },
  Kayu: { image: woodImage, tint: '#c08552', detail: 'Hangat dan tahan lama' },
  Aksesori: { image: accessoryImage, tint: '#c79ae8', detail: 'Sentuhan personal' },
}

const lowercase = (value: string) => value.toLocaleLowerCase('id-ID')

const neighborhoods = [
  ...new Set(artisans.map((artisan) => artisan.neighborhood)),
]

const facts = [
  { value: artisans.length, label: 'pengrajin' },
  { value: products.length, label: 'karya' },
  { value: neighborhoods.length, label: 'kecamatan' },
]

function byId(ids: string[]) {
  return ids
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is CraftProduct => product !== undefined)
}

const heroProducts = byId([
  'dewi-saraswati-mangrove',
  'witrove-tas-tenun',
  'kawo-lampu',
])

// One work from every craft, picked for photos that fill a tall panel
const casePicks = byId([
  'dewi-saraswati-sarimbit-sawunggaling',
  'witrove-topi-pantai',
  'indopot-vase-bunga-matahari',
  'kawo-jam',
  'tenostori-kalung-tembaga',
])

function countIn(category: CraftCategory) {
  return products.filter((product) => product.category === category).length
}

/* ------------------------------------------------------------------ */

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion() ?? false
  // Mounted under the loading intro: hold the entrance until it lifts
  const introDone = useIntroDone()
  const location = useLocation()
  const [finishedLocationKey, setFinishedLocationKey] = useState('')
  const headlineFinished = finishedLocationKey === location.key
  const handleHeadlineFinished = useCallback(() => {
    setFinishedLocationKey(location.key)
  }, [location.key])

  const fadeIn = (delay: number) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 14 },
    animate:
      prefersReducedMotion || headlineFinished
        ? { opacity: 1, y: 0 }
        : { opacity: 0, y: 14 },
    transition: {
      duration: prefersReducedMotion ? 0 : 0.45,
      delay: prefersReducedMotion ? 0 : delay,
      ease: heroEase,
    },
  })

  return (
    <section
      className="home-hero hm-hero"
      aria-labelledby="home-hero-title"
      // the waterline: the sea canvas keeps its fish below this section
      data-sea-surface
      data-mascot-topic="welcome"
    >
      <motion.img
        className="home-hero__image"
        src={cityPhoto}
        alt="Bangunan heritage di kawasan Kota Lama Surabaya"
        initial={prefersReducedMotion ? false : { scale: 1.08 }}
        animate={introDone ? { scale: 1 } : undefined}
        transition={{ duration: prefersReducedMotion ? 0 : 1.6, ease: heroEase }}
      />
      <div className="home-hero__shade hm-hero__shade" aria-hidden="true" />
      <div className="home-hero__caustics" aria-hidden="true" />

      <Container className="hm-hero__inner">
        <div className="hm-hero__copy">
          <p className="hm-eyebrow hm-hero__eyebrow">
            <span className="hm-pulse" aria-hidden="true" />
            Dari tangan Surabaya
          </p>
          <h1
            id="home-hero-title"
            className="hm-hero__title"
            aria-label="Setiap karya punya cerita."
          >
            <TypewriterHeadline
              key={location.key}
              start={introDone}
              onFinished={handleHeadlineFinished}
            />
          </h1>

          <motion.p className="hm-hero__lead" {...fadeIn(0)}>
            Temukan kerajinan tangan dari {artisans.length} pengrajin lokal,
            kenali cerita di baliknya, lalu hubungi pembuatnya langsung.
          </motion.p>

          <motion.div className="hm-hero__chips" {...fadeIn(0.1)}>
            {craftCategories.map((category) => (
              <Link
                key={category}
                to={`/kerajinan?kategori=${lowercase(category)}`}
                viewTransition
                style={{ '--tint': categoryLook[category].tint } as CSSProperties}
              >
                {category}
              </Link>
            ))}
          </motion.div>

          <motion.dl className="hm-hero__facts" {...fadeIn(0.2)}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <HeroStack introDone={introDone} />
      </Container>

      <CategoryMarquee />

      <div className="home-hero__waterline" aria-hidden="true">
        {['back', 'mid', 'front'].map((layer) => (
          <svg
            className={`home-hero__wave home-hero__wave--${layer}`}
            key={layer}
            preserveAspectRatio="none"
            viewBox="0 0 2880 120"
          >
            <path d="M0 60 C 240 20 480 20 720 60 S 1200 100 1440 60 S 1920 20 2160 60 S 2640 100 2880 60 V120 H0 Z" />
          </svg>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const flowWords = craftCategories.map((category) => ({
  category,
  image:
    products.find((product) => product.category === category)?.images[0].src ??
    categoryLook[category].image,
}))

// Craft names drifting along the hero's waterline
function CategoryMarquee() {
  return (
    <div className="hm-marquee" aria-hidden="true">
      <div className="hm-marquee__track">
        {[0, 1, 2, 3].flatMap((round) =>
          flowWords.map(({ category, image }) => (
            <span
              key={`${round}-${category}`}
              className="hm-marquee__word"
              style={{ '--tint': categoryLook[category].tint } as CSSProperties}
            >
              <img src={image} alt="" loading="lazy" />
              {category}
            </span>
          )),
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function CategoriesSection() {
  return (
    <section
      className="hm-section"
      data-mascot-topic="categories"
    >
      <Container>
        <Reveal className="hm-head hm-head--row">
          <div>
            <p className="hm-eyebrow">Lima jenis kerajinan</p>
            <h2 className="hm-title">
              Mau <Tone color="sea">menyelam</Tone> ke mana dulu?
            </h2>
          </div>
          <Link className="hm-link" to="/kerajinan" viewTransition>
            Semua karya <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <div className="hm-bento">
          {craftCategories.map((category, index) => (
            <Reveal
              key={category}
              className="hm-bento__cell"
              delay={index * 0.06}
              scale={0.97}
            >
              <Link
                to={`/kerajinan?kategori=${lowercase(category)}`}
                viewTransition
                className="hm-tile"
                style={
                  {
                    '--tint': categoryLook[category].tint,
                    '--image': `url("${categoryLook[category].image}")`,
                  } as CSSProperties
                }
              >
                <span className="hm-tile__count">{countIn(category)} karya</span>
                <span className="hm-tile__text">
                  <strong>{category}</strong>
                  <span>{categoryLook[category].detail}</span>
                </span>
                <span className="hm-tile__arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ------------------------------------------------------------------ */

// Phones stack the showcase panels, and opening one closes the open one
// above it, so the panel under the finger can slide off screen. After a tap
// the page scrolls, only if needed, to show the whole panel just below the
// navbar. The sizes mirror the stacked .hm-case rules in index.css.
const CASE_STACKED = '(max-width: 760px)'
const CASE_CLOSED_HEIGHT = 76
const caseOpenHeight = () => Math.min(520, window.innerWidth * 1.32)

function revealCasePanel(list: HTMLElement, index: number, smooth: boolean) {
  if (!window.matchMedia(CASE_STACKED).matches) return
  // Where the panel will sit once the animation ends: every panel above it
  // is closed by then
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0
  const top =
    list.getBoundingClientRect().top +
    window.scrollY +
    index * (CASE_CLOSED_HEIGHT + gap)
  const bottom = top + caseOpenHeight()
  const header = document.querySelector('.site-header')
  const minTop = window.scrollY + (header?.getBoundingClientRect().height ?? 0) + 12
  const maxBottom = window.scrollY + window.innerHeight - 12

  if (top >= minTop && bottom <= maxBottom) return // already in full view
  const toShowTop = window.scrollY + (top - minTop)
  const toShowBottom = window.scrollY + (bottom - maxBottom)
  // Hidden above, or too tall to fit: line its top up under the navbar.
  // Cut off below: scroll just far enough to show its bottom edge.
  scrollToY(top < minTop ? toShowTop : Math.min(toShowBottom, toShowTop), {
    smooth,
  })
}

export function FeaturedSection() {
  const [active, setActive] = useState(0)
  const reduceMotion = useReducedMotion() ?? false
  const openCase = (index: number, trigger: HTMLElement) => {
    if (index === active) return
    setActive(index)
    const list = trigger.closest<HTMLElement>('.hm-case')
    if (list) revealCasePanel(list, index, !reduceMotion)
  }
  // Hover intent: a mouse sweeping across the strips on its way elsewhere
  // should not set off every panel in turn
  const hoverTimer = useRef(0)
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  return (
    <section
      className="hm-section hm-case-section"
      data-mascot-topic="explore"
    >
      <Container>
        <Reveal className="hm-head hm-head--row">
          <div>
            <p className="hm-eyebrow">Etalase karya</p>
            <h2 className="hm-title">
              Satu karya dari <Tone>tiap jenis kerajinan.</Tone>
            </h2>
          </div>
          <Link className="hm-link" to="/kerajinan" viewTransition>
            Semua {products.length} karya <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <Reveal className="hm-case">
          {casePicks.map((product, index) => {
            const isActive = index === active
            const infoId = `hm-case-${product.id}`
            const category = product.category
            const hidden = isActive ? undefined : -1
            return (
              <article
                key={product.id}
                className="hm-case__panel"
                data-active={isActive || undefined}
                style={
                  { '--tint': categoryLook[category].tint } as CSSProperties
                }
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return
                  window.clearTimeout(hoverTimer.current)
                  hoverTimer.current = window.setTimeout(
                    () => setActive(index),
                    110,
                  )
                }}
                onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
              >
                <img
                  className="hm-case__photo"
                  src={product.images[0].src}
                  alt=""
                  loading="lazy"
                />
                <span className="hm-case__shade" aria-hidden="true" />

                <button
                  type="button"
                  className="hm-case__trigger"
                  aria-expanded={isActive}
                  aria-controls={infoId}
                  // A tap focuses the strip first, and the strip shrinks into
                  // the corner label at once, so the click that follows may
                  // miss it: the panel opens (and is scrolled to) on either
                  onClick={(event) => openCase(index, event.currentTarget)}
                  onFocus={(event) => openCase(index, event.currentTarget)}
                >
                  <span className="hm-case__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="hm-case__cat">{category}</span>
                </button>

                <div className="hm-case__info" id={infoId}>
                  <Link
                    className="hm-case__maker"
                    to={`/pengrajin/${product.artisan.id}`}
                    viewTransition
                    tabIndex={hidden}
                  >
                    <img src={product.artisan.logo} alt="" />
                    {product.artisan.name}
                  </Link>
                  <h3 className="hm-case__name">
                    <Link
                      to={`/kerajinan/${product.id}`}
                      viewTransition
                      tabIndex={hidden}
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="hm-case__desc">{product.description}</p>
                  <div className="hm-case__foot">
                    <strong className="hm-case__price">
                      {formatRupiah(product.price)}
                    </strong>
                    <Link
                      className="hm-case__more"
                      to={`/kerajinan?kategori=${lowercase(category)}`}
                      viewTransition
                      tabIndex={hidden}
                    >
                      {countIn(category)} karya {lowercase(category)}{' '}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </Reveal>
      </Container>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const whySteps = [
  {
    title: 'Temukan',
    text: 'Telusuri karya per kategori, kecamatan, atau harga.',
  },
  {
    title: 'Kenali',
    text: 'Baca cerita pengrajin dan proses di balik karyanya.',
  },
  {
    title: 'Hubungi langsung',
    text: 'Datangi tokonya atau sapa pengrajinnya, tanpa perantara.',
  },
]

export function WhySection() {
  return (
    <section className="hm-section" data-mascot-topic="problem">
      <Container>
        <div className="hm-why">
          <Reveal className="hm-why__intro">
            <p className="hm-eyebrow">Kenapa SuroCraft</p>
            <h2 className="hm-title">
              Karyanya bagus. <Tone color="gold">Sayang kalau tidak terlihat.</Tone>
            </h2>
            <p className="hm-lead">
              Banyak pengrajin Surabaya berkarya dari rumah dan gang kampung.
              SuroCraft mengumpulkan karya, cerita, dan lokasi mereka di satu
              tempat, supaya pembeli bisa menemukan dan mendukungnya langsung.
            </p>
            <Link className="hm-link" to="/tentang" viewTransition>
              Baca cerita SuroCraft <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
          <ol className="hm-why__steps">
            {whySteps.map((step, index) => (
              <li key={step.title}>
                <Reveal className="hm-why__step" delay={index * 0.08}>
                  <span className="hm-why__number" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export function ClosingCtaSection() {
  return (
    <section
      className="hm-section hm-section--last"
      data-mascot-topic="closing"
      // The CTA cards run to the right edge, under the mascot's bubble
      data-mascot-quiet
    >
      <Container>
        <Reveal className="hm-impact">
          <div className="hm-impact__badge" aria-hidden="true">
            <span>SDG</span>
            <strong>8</strong>
          </div>
          <p>
            Setiap kunjungan ke toko pengrajin adalah pemasukan yang langsung
            sampai ke pembuatnya. SuroCraft sejalan dengan SDG 8: pekerjaan
            layak dan pertumbuhan ekonomi.
          </p>
        </Reveal>

        <div className="hm-cta">
          <Reveal className="hm-cta__card">
            <p className="hm-eyebrow">Untuk pembeli</p>
            <h2>
              Cari hadiah yang <Tone color="sea">punya cerita?</Tone>
            </h2>
            <Link
              className="button button--primary button--lg"
              to="/kerajinan"
              viewTransition
            >
              Jelajahi kerajinan
            </Link>
          </Reveal>
          <Reveal className="hm-cta__card hm-cta__card--coral" delay={0.08}>
            <p className="hm-eyebrow">Untuk pengrajin</p>
            <h2>
              Punya usaha kerajinan <Tone color="gold">di Surabaya?</Tone>
            </h2>
            <Link
              className="button button--accent button--lg"
              to="/daftar"
              viewTransition
            >
              Daftarkan usaha
            </Link>
          </Reveal>
        </div>
        <p className="hm-note">
          Data produk dan pengrajin ditampilkan sebagai ilustrasi.
        </p>
      </Container>
    </section>
  )
}
