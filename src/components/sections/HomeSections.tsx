import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import cityPhoto from '../../assets/hero-surabaya.jpg'
import { products, type CraftProduct } from '../../data/products'
import { ProductCard } from '../catalog/ProductCard'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { mascotMessages } from '../mascot/MascotGuideContext'
import { TypewriterHeadline } from './TypewriterHeadline'

const heroEase = [0.2, 0.8, 0.2, 1] as const

const categories = [
  { name: 'Batik', detail: 'Motif penuh cerita', shape: 'batik' },
  { name: 'Anyaman', detail: 'Rapi dari jemari', shape: 'anyaman' },
  { name: 'Keramik', detail: 'Bentuk dari tanah', shape: 'keramik' },
  { name: 'Kayu', detail: 'Hangat dan tahan lama', shape: 'kayu' },
  { name: 'Aksesori', detail: 'Sentuhan yang personal', shape: 'aksesori' },
]

const steps = [
  {
    number: '01',
    title: 'Temukan karya',
    description:
      'Jelajahi berbagai kerajinan tangan khas Surabaya berdasarkan kategori dan lokasi.',
    icon: 'search',
  },
  {
    number: '02',
    title: 'Kenali pengrajinnya',
    description:
      'Baca cerita, proses, dan semangat orang-orang di balik setiap karya.',
    icon: 'story',
  },
  {
    number: '03',
    title: 'Hubungi langsung',
    description:
      'Tanyakan detail atau pesan karya langsung kepada pengrajinnya.',
    icon: 'connect',
  },
]

const heroHighlights = [
  {
    title: 'Karya lokal asli',
    description: 'Dibuat tangan di Surabaya',
  },
  {
    title: 'Langsung ke pengrajin',
    description: 'Tanpa perantara',
  },
  {
    title: 'Dukung UMKM',
    description: 'Setiap pembelian berarti',
  },
]

const districtNames = [
  'Pakal',
  'Sukomanunggal',
  'Genteng',
  'Tambaksari',
  'Sawahan',
  'Wonokromo',
  'Wonocolo',
  'Rungkut',
  'Karangpilang',
]

const craftDistricts = districtNames
  .map((district) => {
    const districtProducts = products.filter(
      (product) => product.artisan.neighborhood === district,
    )

    return {
      neighborhood: district,
      products: districtProducts,
      artisanCount: new Set(
        districtProducts.map((product) => product.artisan.id),
      ).size,
    }
  })
  .filter((district) => district.products.length > 0)

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const location = useLocation()
  const [finishedLocationKey, setFinishedLocationKey] = useState('')
  const headlineFinished = finishedLocationKey === location.key
  const handleHeadlineFinished = useCallback(() => {
    setFinishedLocationKey(location.key)
  }, [location.key])

  return (
    <section
      className="home-hero"
      aria-labelledby="home-hero-title"
      data-mascot-message={mascotMessages.welcome}
    >
      <motion.img
        className="home-hero__image"
        src={cityPhoto}
        alt="Bangunan heritage di kawasan Kota Lama Surabaya"
        initial={prefersReducedMotion ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 1.6,
          ease: heroEase,
        }}
      />
      <div className="home-hero__shade" aria-hidden="true" />
      <div className="home-hero__caustics" aria-hidden="true" />
      <Container className="home-hero__container">
        <motion.div
          className="home-hero__panel"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.35,
            delay: prefersReducedMotion ? 0 : 0.15,
            ease: heroEase,
          }}
        >
          <Badge variant="accent">Dari tangan Surabaya</Badge>
          <h1 id="home-hero-title" aria-label="Setiap karya punya cerita.">
            <TypewriterHeadline
              key={location.key}
              onFinished={handleHeadlineFinished}
            />
          </h1>
          <motion.div
            className="home-hero__intro"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={
              prefersReducedMotion || headlineFinished
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.35,
              ease: heroEase,
            }}
          >
            <p>
              Temukan kerajinan tangan lokal dan kenali para pengrajin yang
              membuat Surabaya terus berkarya.
            </p>
            <div className="home-hero__actions">
              <Button to="/kerajinan" size="lg" variant="primary">
                Jelajahi kerajinan
              </Button>
              <Button to="/pengrajin" size="lg" variant="glass">
                Kenali pengrajin
              </Button>
            </div>
          </motion.div>
          <div className="home-hero__highlights">
            {heroHighlights.map((highlight) => (
              <div className="home-hero__highlight" key={highlight.title}>
                <h2>{highlight.title}</h2>
                <p>{highlight.description}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </Container>
      <p className="home-hero__caption">
        Surabaya, kota kita, cerita kita
      </p>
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

export function ProblemSolutionSection() {
  return (
    <section
      className="home-problem section-space"
      data-mascot-message={mascotMessages.problem}
    >
      <Container>
        <div className="home-problem__grid">
          <Reveal className="home-problem__heading-reveal">
            <SectionHeading
              eyebrow="Karya lokal, jangkauan lebih luas"
              title="Karya hebat seharusnya mudah ditemukan."
              description="Banyak pengrajin punya karya berkualitas, tetapi akses ke pasar dan ruang untuk menceritakan prosesnya masih terbatas."
            />
          </Reveal>
          <div className="home-problem__points">
            <Reveal
              className="card home-problem__point"
              delay={0.06}
              scale={0.96}
            >
              <span className="home-problem__number">01</span>
              <div>
                <h3>Sulit menjangkau pembeli baru</h3>
                <p>
                  Promosi sering hanya berputar di lingkaran sekitar, sementara
                  calon pembeli belum tahu karya mereka ada.
                </p>
              </div>
            </Reveal>
            <Reveal
              className="card home-problem__point"
              delay={0.12}
              scale={0.96}
            >
              <span className="home-problem__number">02</span>
              <div>
                <h3>Cerita di balik karya tak terlihat</h3>
                <p>
                  Proses, keterampilan, dan identitas lokal adalah bagian dari
                  nilai karya—dan layak untuk dikenal.
                </p>
              </div>
            </Reveal>
            <p className="home-problem__answer">
              SuroCraft mempertemukan karya, cerita, dan pembeli dalam satu ruang.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

export function HowItWorksSection() {
  return (
    <section
      className="home-how section-space"
      data-mascot-message={mascotMessages.explore}
    >
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Semudah itu"
            title="Dari rasa ingin tahu, jadi dukungan nyata."
            description="Tiga langkah untuk menemukan karya lokal dan terhubung langsung dengan pembuatnya."
          />
        </Reveal>
        <div className="home-how__grid">
          {steps.map((step, index) => (
            <Reveal
              className="card home-how__card"
              delay={index * 0.07}
              scale={0.96}
              key={step.number}
            >
              <span className="home-how__number">{step.number}</span>
              <span className="home-how__ornament" aria-hidden="true">
                {step.icon === 'search' && (
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="10.8" cy="10.8" r="6.3" />
                    <path d="m15.4 15.4 4.1 4.1" />
                  </svg>
                )}
                {step.icon === 'story' && (
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M5 5.8h14a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2h-7l-4.5 2v-2H5a2 2 0 0 1-2-2V7.8a2 2 0 0 1 2-2Z" />
                    <path d="M8 10h8M8 13.5h5" />
                  </svg>
                )}
                {step.icon === 'connect' && (
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M8.2 15.8 6.7 17.3a3 3 0 0 1-4.2-4.2l4-4a3 3 0 0 1 4.2 0" />
                    <path d="m15.8 8.2 1.5-1.5a3 3 0 0 1 4.2 4.2l-4 4a3 3 0 0 1-4.2 0" />
                    <path d="m8.5 15.5 7-7" />
                  </svg>
                )}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function CategoriesSection() {
  return (
    <section
      className="home-categories section-space"
      data-mascot-message={mascotMessages.categories}
    >
      <Container>
        <div className="home-categories__heading">
          <Reveal>
            <SectionHeading
              eyebrow="Dibuat dengan rasa"
              title="Temukan karya yang terasa dekat."
              description="Setiap bahan punya karakter, setiap tangan punya cara bercerita."
            />
          </Reveal>
          <Button to="/kerajinan" variant="ghost">
            Lihat semua kategori <span aria-hidden="true">↗</span>
          </Button>
        </div>
        <div className="home-categories__grid">
          {categories.map((category, index) => (
            <Reveal
              className="home-category-reveal"
              delay={index * 0.07}
              scale={0.96}
              key={category.name}
            >
              <Link viewTransition
                aria-label={`Jelajahi kerajinan ${category.name}`}
                className="home-category-link"
                to={`/kerajinan?kategori=${encodeURIComponent(category.name.toLowerCase())}`}
              >
                <Card
                  className={`home-category home-category--${category.shape}`}
                >
                  <div className="home-category__art" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <i />
                  </div>
                  <div className="home-category__copy">
                    <h3>{category.name}</h3>
                    <p>{category.detail}</p>
                  </div>
                  <span className="home-category__arrow" aria-hidden="true">
                    ↗
                  </span>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function ArtisanStorySection() {
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('Wonocolo')
  const prefersReducedMotion = useReducedMotion() ?? false
  const selectedDistrict = craftDistricts.find(
    (district) => district.neighborhood === selectedNeighborhood,
  )

  if (!selectedDistrict) return null
  const featuredProducts = selectedDistrict.products.reduce<CraftProduct[]>(
    (featured, product) => {
      const makerAlreadyFeatured = featured.some(
        (featuredProduct) =>
          featuredProduct.artisan.id === product.artisan.id,
      )

      if (
        featured.length < 2 &&
        (!makerAlreadyFeatured || selectedDistrict.artisanCount === 1)
      ) {
        featured.push(product)
      }

      return featured
    },
    [],
  )
  const featuredWork = featuredProducts[0]
  if (!featuredWork) return null
  const featuredArtisan = featuredWork.artisan
  const otherFeaturedProducts = featuredProducts.slice(1)

  const selectedDistrictNumber = String(
    craftDistricts.findIndex(
      (district) => district.neighborhood === selectedNeighborhood,
    ) + 1,
  ).padStart(2, '0')
  const neighborhoodSlug = selectedNeighborhood.toLocaleLowerCase('id-ID')

  return (
    <section
      className="home-story home-atlas section-space"
      id="cerita-pengrajin"
      data-mascot-message={mascotMessages.story}
    >
      <Container>
        <div className="home-atlas__heading">
          <Reveal>
            <SectionHeading
              eyebrow="Jejak Cerita"
              title="Setiap area menyimpan cerita."
              description="Pilih kecamatan, kenali pengrajinnya, lalu temukan karya yang lahir dari tangan mereka."
            />
          </Reveal>
          <span className="home-atlas__index" aria-hidden="true">
            SURABAYA
            <br />
            {String(craftDistricts.length).padStart(2, '0')} AREA
          </span>
        </div>

        <div className="home-atlas__content">
          <nav
            aria-label="Pilih kecamatan untuk melihat cerita pengrajin"
            className="home-atlas__district-nav"
          >
            {craftDistricts.map((district, index) => (
              <button
                aria-label={`${district.neighborhood}, ${district.products.length} karya, ${district.artisanCount} pengrajin`}
                aria-pressed={selectedNeighborhood === district.neighborhood}
                className={`home-atlas__district-button${
                  selectedNeighborhood === district.neighborhood
                    ? ' home-atlas__district-button--active'
                    : ''
                }`}
                key={district.neighborhood}
                onClick={() => setSelectedNeighborhood(district.neighborhood)}
                type="button"
              >
                <span className="home-atlas__district-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="home-atlas__district-name">
                  {district.neighborhood}
                </span>
                <span className="home-atlas__district-count">
                  {district.products.length} karya
                </span>
              </button>
            ))}
          </nav>

          <Card className="home-atlas__story-card">
            <motion.div
              aria-live="polite"
              className="home-atlas__story-feature"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              key={selectedNeighborhood}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.32,
                ease: heroEase,
              }}
            >
              <Link viewTransition
                aria-label={`Lihat ${featuredWork.name}`}
                className="home-atlas__story-art"
                to={`/kerajinan/${featuredWork.id}`}
              >
                <img
                  alt=""
                  decoding="async"
                  loading="lazy"
                  src={featuredWork.images[0].src}
                />
                <span className="home-atlas__story-art-caption">
                  <span>{featuredWork.category}</span>
                  <strong>{featuredWork.name}</strong>
                </span>
              </Link>
              <div className="home-atlas__story-copy">
                <div className="home-atlas__story-meta">
                  <span>
                    CERITA AREA {selectedDistrictNumber} /{' '}
                    {String(craftDistricts.length).padStart(2, '0')}
                  </span>
                  <Badge variant="neutral">
                    {selectedDistrict.products.length} karya
                  </Badge>
                </div>
                <p className="home-atlas__eyebrow">
                  Dari kecamatan {selectedNeighborhood}
                </p>
                <h3>{featuredArtisan.name}</h3>
                <blockquote>{featuredArtisan.story}</blockquote>
                <div className="home-atlas__story-byline">
                  <img
                    alt=""
                    decoding="async"
                    loading="lazy"
                    src={featuredArtisan.logo}
                  />
                  <span>
                    <strong>
                      {selectedDistrict.artisanCount} pengrajin lokal
                    </strong>
                    <span>{selectedNeighborhood}, Surabaya</span>
                  </span>
                  <Button
                    to={`/pengrajin/${featuredArtisan.id}`}
                    size="sm"
                    variant="ghost"
                  >
                    Kenali <span aria-hidden="true">↗</span>
                  </Button>
                </div>
              </div>
            </motion.div>

            <div className="home-atlas__works">
              <div className="home-atlas__works-heading">
                <div>
                  <p className="home-atlas__eyebrow">Dibuat di sekitar kita</p>
                  <h4>Jelajahi karya {selectedNeighborhood}</h4>
                </div>
                <Button
                  to={`/kerajinan?kecamatan=${encodeURIComponent(neighborhoodSlug)}`}
                  size="sm"
                  variant="outline"
                >
                  Lihat semua <span aria-hidden="true">↗</span>
                </Button>
              </div>
              {otherFeaturedProducts.length > 0 && (
                <div
                  aria-label={`Karya lainnya dari kecamatan ${selectedNeighborhood}`}
                  className="home-atlas__collection-grid"
                  role="group"
                >
                  {otherFeaturedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
        <p className="home-atlas__disclaimer">
          Informasi pengrajin dan produk ditampilkan sebagai ilustrasi.
        </p>
      </Container>
    </section>
  )
}

export function ImpactSection() {
  return (
    <section
      className="home-impact section-space"
      data-mascot-message={mascotMessages.impact}
    >
      <Container>
        <div className="home-impact__inner">
          <Reveal>
            <SectionHeading
              eyebrow="Karya tumbuh, hidup ikut tumbuh"
              title="Ketika usaha lokal berkembang, lebih banyak peluang ikut terbuka."
              description="SuroCraft mendukung semangat SDG 8: pekerjaan layak dan pertumbuhan ekonomi yang inklusif."
            />
          </Reveal>
          <div className="home-impact__stats">
            <Reveal
              className="card home-impact__stat"
              delay={0.06}
              scale={0.96}
            >
              <span className="home-impact__value">24</span>
              <span className="home-impact__label">UMKM bergabung</span>
            </Reveal>
            <Reveal
              className="card home-impact__stat"
              delay={0.12}
              scale={0.96}
            >
              <span className="home-impact__value">5</span>
              <span className="home-impact__label">Kategori kerajinan</span>
            </Reveal>
            <Reveal
              className="card home-impact__stat"
              delay={0.18}
              scale={0.96}
            >
              <span className="home-impact__value">11</span>
              <span className="home-impact__label">Kecamatan terjangkau</span>
            </Reveal>
            <p className="home-impact__disclaimer">
              Data ilustrasi untuk konsep.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

export function ClosingCtaSection() {
  return (
    <section
      className="home-cta section-space"
      data-mascot-message={mascotMessages.closing}
    >
      <Container>
        <div className="home-cta__panel">
          <span className="home-cta__spark" aria-hidden="true">
            ✳
          </span>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Kota ini penuh karya"
              title="Mari bawa cerita Surabaya lebih jauh."
              description="Mulai dari menemukan karya istimewa, sampai memperkenalkan usaha kerajinanmu kepada lebih banyak orang."
            />
          </Reveal>
          <div className="home-cta__actions">
            <Button to="/kerajinan" size="lg">
              Temukan kerajinan
            </Button>
            <Button to="/daftar" size="lg" variant="outline">
              Daftarkan UMKM
            </Button>
          </div>
          <Link viewTransition className="home-cta__text-link" to="/tentang">
            Kenali misi SuroCraft <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  )
}
