import { Link } from 'react-router-dom'
import {
  motion,
  useAnimationControls,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useState } from 'react'
import cityPhoto from '../../assets/hero-surabaya.jpg'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { RotatingWord } from './RotatingWord'
import {
  mascotMessages,
  useMascotGuideActions,
} from '../mascot/MascotGuideContext'

const heroEase = [0.2, 0.8, 0.2, 1] as const

const headlineVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const heroWordVariants = {
  hidden: { y: '110%' },
  visible: {
    y: '0%',
    transition: {
      duration: 0.28,
      ease: heroEase,
    },
  },
}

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

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [headlineFinished, setHeadlineFinished] = useState(false)
  const headlineControls = useAnimationControls()

  useEffect(() => {
    if (prefersReducedMotion) return

    let cancelled = false
    const timeoutId = window.setTimeout(() => {
      void headlineControls.start('visible').then(() => {
        if (!cancelled) setHeadlineFinished(true)
      })
    }, 500)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      headlineControls.stop()
    }
  }, [headlineControls, prefersReducedMotion])

  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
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
          <motion.h1
            id="home-hero-title"
            aria-label="Setiap karya punya cerita."
            variants={headlineVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={prefersReducedMotion ? 'visible' : headlineControls}
          >
            <span className="home-hero__headline-visual" aria-hidden="true">
              <span className="home-hero__word-clip">
                <motion.span variants={heroWordVariants}>Setiap</motion.span>
              </span>{' '}
              <span className="home-hero__word-clip">
                <motion.span variants={heroWordVariants}>karya</motion.span>
              </span>{' '}
              <span className="home-hero__word-clip">
                <motion.span variants={heroWordVariants}>punya</motion.span>
              </span>{' '}
              <span className="home-hero__word-clip">
                <motion.span variants={heroWordVariants}>
                  <RotatingWord active={headlineFinished} />
                </motion.span>
              </span>
            </span>
          </motion.h1>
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
    </section>
  )
}

export function ProblemSolutionSection() {
  return (
    <section className="home-problem section-space">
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
            <Card className="home-problem__point">
              <span className="home-problem__number">01</span>
              <div>
                <h3>Sulit menjangkau pembeli baru</h3>
                <p>
                  Promosi sering hanya berputar di lingkaran sekitar, sementara
                  calon pembeli belum tahu karya mereka ada.
                </p>
              </div>
            </Card>
            <Card className="home-problem__point">
              <span className="home-problem__number">02</span>
              <div>
                <h3>Cerita di balik karya tak terlihat</h3>
                <p>
                  Proses, keterampilan, dan identitas lokal adalah bagian dari
                  nilai karya—dan layak untuk dikenal.
                </p>
              </div>
            </Card>
            <p className="home-problem__answer">
              Ronce mempertemukan karya, cerita, dan pembeli dalam satu ruang.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

export function HowItWorksSection() {
  const showMascotMessage = useMascotGuideActions()

  return (
    <section
      className="home-how section-space"
      onFocus={() => showMascotMessage(mascotMessages.explore)}
      onMouseEnter={() => showMascotMessage(mascotMessages.explore)}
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
          {steps.map((step) => (
            <Card className="home-how__card" key={step.number}>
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
            </Card>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function CategoriesSection() {
  const showMascotMessage = useMascotGuideActions()

  return (
    <section className="home-categories section-space">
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
            <Link
              aria-label={`Jelajahi kerajinan ${category.name}`}
              className="home-category-link"
              key={category.name}
              onFocus={() => showMascotMessage(mascotMessages.categories)}
              onMouseEnter={() => showMascotMessage(mascotMessages.categories)}
              to={`/kerajinan?kategori=${encodeURIComponent(category.name.toLowerCase())}`}
            >
              <Card className={`home-category home-category--${category.shape}`}>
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
          ))}
        </div>
      </Container>
    </section>
  )
}

export function ArtisanStorySection() {
  const showMascotMessage = useMascotGuideActions()

  return (
    <section
      className="home-story section-space"
      id="cerita-pengrajin"
      aria-labelledby="home-story-title"
      onFocus={() => showMascotMessage(mascotMessages.makers)}
      onMouseEnter={() => showMascotMessage(mascotMessages.makers)}
    >
      <Container>
        <Card className="home-story__card">
          <div className="home-story__visual" aria-hidden="true">
            <div className="home-story__sun" />
            <div className="home-story__thread home-story__thread--one" />
            <div className="home-story__thread home-story__thread--two" />
            <div className="home-story__stamp">
              CERITA
              <br />
              DARI
              <br />
              SURABAYA
            </div>
            <span className="home-story__visual-caption">
              KARYA · KETEKUNAN · KOTA
            </span>
          </div>
          <div className="home-story__content">
            <p className="section-heading__eyebrow">Cerita dari tangan lokal</p>
            <Reveal>
              <h2 id="home-story-title">
                “Saya ingin setiap motif punya kesempatan untuk bercerita.”
              </h2>
            </Reveal>
            <p className="home-story__body">
              Di balik kain dan warna, ada waktu, ketelitian, dan kecintaan
              pada tradisi. Melalui ruang ini, cerita para pengrajin bisa
              sampai lebih jauh—bersama karya yang mereka banggakan.
            </p>
            <div className="home-story__artisan">
              <span className="home-story__avatar" aria-hidden="true">
                S
              </span>
              <div>
                <strong>Sari, pengrajin batik</strong>
                <span>Surabaya, Jawa Timur</span>
              </div>
            </div>
            <Button to="/pengrajin" variant="ghost">
              Baca cerita pengrajin <span aria-hidden="true">↗</span>
            </Button>
            <p className="home-story__sample-note">
              Cerita dan nama ditampilkan sebagai ilustrasi.
            </p>
          </div>
        </Card>
      </Container>
    </section>
  )
}

export function ImpactSection() {
  return (
    <section className="home-impact section-space">
      <Container>
        <div className="home-impact__inner">
          <Reveal>
            <SectionHeading
              eyebrow="Karya tumbuh, hidup ikut tumbuh"
              title="Ketika usaha lokal berkembang, lebih banyak peluang ikut terbuka."
              description="Ronce mendukung semangat SDG 8: pekerjaan layak dan pertumbuhan ekonomi yang inklusif."
            />
          </Reveal>
          <div className="home-impact__stats">
            <Card className="home-impact__stat">
              <span className="home-impact__value">24</span>
              <span className="home-impact__label">UMKM bergabung</span>
            </Card>
            <Card className="home-impact__stat">
              <span className="home-impact__value">5</span>
              <span className="home-impact__label">Kategori kerajinan</span>
            </Card>
            <Card className="home-impact__stat">
              <span className="home-impact__value">11</span>
              <span className="home-impact__label">Kecamatan terjangkau</span>
            </Card>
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
    <section className="home-cta section-space">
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
          <Link className="home-cta__text-link" to="/tentang">
            Kenali misi Ronce <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  )
}
