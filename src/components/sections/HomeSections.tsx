import { Link } from 'react-router-dom'
import cityPhoto from '../../assets/Kota Lama Surabaya.jpg'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Container } from '../ui/Container'
import { SectionHeading } from '../ui/SectionHeading'

const categories = [
  { name: 'Batik', detail: 'Motif penuh cerita', shape: 'batik' },
  { name: 'Anyaman', detail: 'Rapi dari jemari', shape: 'anyaman' },
  { name: 'Keramik', detail: 'Bentuk dari tanah', shape: 'keramik' },
  { name: 'Kayu', detail: 'Hangat dan tahan lama', shape: 'kayu' },
  { name: 'Rajut', detail: 'Simpul demi simpul', shape: 'rajut' },
  { name: 'Aksesori', detail: 'Sentuhan yang personal', shape: 'aksesori' },
]

const steps = [
  {
    number: '01',
    title: 'Temukan karya',
    description:
      'Jelajahi berbagai kerajinan tangan khas Surabaya berdasarkan kategori dan lokasi.',
  },
  {
    number: '02',
    title: 'Kenali pengrajinnya',
    description:
      'Baca cerita, proses, dan semangat orang-orang di balik setiap karya.',
  },
  {
    number: '03',
    title: 'Hubungi langsung',
    description:
      'Tanyakan detail atau pesan karya langsung kepada pengrajinnya.',
  },
]

export function HeroSection() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <img
        className="home-hero__image"
        src={cityPhoto}
        alt="Bangunan bersejarah di kawasan Kota Lama Surabaya"
      />
      <div className="home-hero__shade" />
      <Container className="home-hero__container">
        <div className="home-hero__panel">
          <Badge variant="accent">DARI TANGAN SURABAYA</Badge>
          <h1 id="home-hero-title">
            <span className="home-hero__title-line">Setiap karya</span>
            <span className="home-hero__title-line home-hero__title-line--accent">
              punya cerita.
            </span>
          </h1>
          <p>
            Temukan kerajinan tangan lokal dan kenali para pengrajin yang
            membuat Surabaya terus berkarya.
          </p>
          <div className="home-hero__actions">
            <Button to="/kerajinan" size="lg">
              Jelajahi kerajinan
              <span aria-hidden="true">↗</span>
            </Button>
            <Button
              href="#cerita-pengrajin"
              size="lg"
              variant="outline"
            >
              Kenali pengrajin
            </Button>
          </div>
          <div className="home-hero__note">
            <span className="home-hero__note-line" />
            <span>Ruang temu karya dan cerita lokal</span>
          </div>
        </div>
      </Container>
      <div className="home-hero__caption" aria-hidden="true">
        SURABAYA · KOTA KITA, CERITA KITA
      </div>
    </section>
  )
}

export function ProblemSolutionSection() {
  return (
    <section className="home-problem section-space">
      <Container>
        <div className="home-problem__grid">
          <SectionHeading
            eyebrow="Karya lokal, jangkauan lebih luas"
            title="Karya hebat seharusnya mudah ditemukan."
            description="Banyak pengrajin punya karya berkualitas, tetapi akses ke pasar dan ruang untuk menceritakan prosesnya masih terbatas."
          />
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
  return (
    <section className="home-how section-space">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="Semudah itu"
          title="Dari rasa ingin tahu, jadi dukungan nyata."
          description="Tiga langkah untuk menemukan karya lokal dan terhubung langsung dengan pembuatnya."
        />
        <div className="home-how__grid">
          {steps.map((step) => (
            <Card className="home-how__card" key={step.number}>
              <span className="home-how__number">{step.number}</span>
              <span className="home-how__ornament" aria-hidden="true">
                ✳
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
  return (
    <section className="home-categories section-space">
      <Container>
        <div className="home-categories__heading">
          <SectionHeading
            eyebrow="Dibuat dengan rasa"
            title="Temukan karya yang terasa dekat."
            description="Setiap bahan punya karakter, setiap tangan punya cara bercerita."
          />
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
  return (
    <section
      className="home-story section-space"
      id="cerita-pengrajin"
      aria-labelledby="home-story-title"
    >
      <Container>
        <Card className="home-story__card">
          <div className="home-story__visual" aria-hidden="true">
            <div className="home-story__sun" />
            <div className="home-story__thread home-story__thread--one" />
            <div className="home-story__thread home-story__thread--two" />
            <div className="home-story__stamp">CERITA<br />DARI<br />SURABAYA</div>
            <span className="home-story__visual-caption">KARYA · KETEKUNAN · KOTA</span>
          </div>
          <div className="home-story__content">
            <p className="section-heading__eyebrow">Cerita dari tangan lokal</p>
            <h2 id="home-story-title">
              “Saya ingin setiap motif punya kesempatan untuk bercerita.”
            </h2>
            <p className="home-story__body">
              Di balik kain dan warna, ada waktu, ketelitian, dan kecintaan
              pada tradisi. Melalui ruang ini, cerita para pengrajin bisa
              sampai lebih jauh—bersama karya yang mereka banggakan.
            </p>
            <div className="home-story__artisan">
              <span className="home-story__avatar" aria-hidden="true">S</span>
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
          <SectionHeading
            eyebrow="Karya tumbuh, hidup ikut tumbuh"
            title="Ketika usaha lokal berkembang, lebih banyak peluang ikut terbuka."
            description="Ronce mendukung semangat SDG 8: pekerjaan layak dan pertumbuhan ekonomi yang inklusif."
          />
          <div className="home-impact__stats">
            <Card className="home-impact__stat">
              <span className="home-impact__value">24</span>
              <span className="home-impact__label">UMKM bergabung</span>
            </Card>
            <Card className="home-impact__stat">
              <span className="home-impact__value">6</span>
              <span className="home-impact__label">Kategori kerajinan</span>
            </Card>
            <Card className="home-impact__stat">
              <span className="home-impact__value">11</span>
              <span className="home-impact__label">Kecamatan terjangkau</span>
            </Card>
            <p className="home-impact__disclaimer">Data ilustrasi untuk konsep.</p>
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
          <span className="home-cta__spark" aria-hidden="true">✳</span>
          <SectionHeading
            align="center"
            eyebrow="Kota ini penuh karya"
            title="Mari bawa cerita Surabaya lebih jauh."
            description="Mulai dari menemukan karya istimewa, sampai memperkenalkan usaha kerajinanmu kepada lebih banyak orang."
          />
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
