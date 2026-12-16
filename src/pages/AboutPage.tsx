import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import kotaLama from '../assets/Kota Lama Surabaya.jpg'
import mascot from '../assets/maskot-surocraft.webp'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { artisans, craftCategories, products } from '../data/products'
import { Tone } from '../components/ui/Tone'

const neighborhoods = new Set(artisans.map((artisan) => artisan.neighborhood))

const stats = [
  { value: artisans.length, label: 'Pengrajin di katalog' },
  { value: products.length, label: 'Karya bisa dijelajahi' },
  { value: neighborhoods.size, label: 'Kecamatan' },
  { value: craftCategories.length, label: 'Jenis kerajinan' },
]

const chapters = [
  { id: 'tentang-awal', depth: 0, label: 'Permukaan' },
  { id: 'tentang-nama', depth: 8, label: 'Nama' },
  { id: 'tentang-masalah', depth: 18, label: 'Masalah' },
  { id: 'tentang-cara', depth: 30, label: 'Cara kerja' },
  { id: 'tentang-beda', depth: 44, label: 'Pembeda' },
  { id: 'tentang-dampak', depth: 60, label: 'Dampak' },
  { id: 'tentang-arah', depth: 78, label: 'Arah' },
  { id: 'tentang-ajak', depth: 100, label: 'Dasar laut' },
]

const problems = [
  {
    icon: '🧭',
    title: 'Tersembunyi di gang kampung',
    text: 'Banyak bengkel kerajinan ada di rumah warga. Tanpa papan nama besar, pembeli dari luar kampung sulit menemukannya.',
  },
  {
    icon: '🌊',
    title: 'Tenggelam di marketplace besar',
    text: 'Di toko daring raksasa, karya tangan bersaing dengan barang pabrik. Ceritanya hilang, yang tersisa hanya harga.',
  },
  {
    icon: '📍',
    title: 'Pembeli tidak tahu harus ke mana',
    text: 'Orang yang ingin membeli produk lokal sering tidak tahu siapa pembuatnya, di kecamatan mana, dan cara menghubunginya.',
  },
]

const steps = [
  {
    title: 'Temukan',
    text: 'Telusuri katalog berdasarkan jenis kerajinan, lalu buka detail setiap karya.',
    to: '/kerajinan',
    cta: 'Buka katalog',
  },
  {
    title: 'Kenali',
    text: 'Selami pasar pengrajin, baca profil, bahan, dan proses di balik karyanya.',
    to: '/pengrajin',
    cta: 'Jelajahi pengrajin',
  },
  {
    title: 'Hubungi langsung',
    text: 'Datangi lokasinya lewat peta atau sapa pengrajin. Transaksi terjadi langsung, tanpa perantara.',
    to: '/pengrajin',
    cta: 'Lihat lokasi',
  },
]

const differences = [
  {
    title: 'Hanya Surabaya',
    text: 'Fokus pada satu kota supaya setiap pengrajin mudah ditemukan, bukan satu dari jutaan toko.',
  },
  {
    title: 'Cerita, bukan sekadar stok',
    text: 'Setiap profil memuat cerita usaha dan proses kerajinan, jadi pembeli tahu nilai di balik harga.',
  },
  {
    title: 'Peta per kecamatan',
    text: 'Lokasi dan jam buka ditampilkan jelas, cocok untuk yang ingin datang dan melihat langsung.',
  },
  {
    title: 'Tanpa potongan komisi',
    text: 'SuroCraft tidak memproses pembayaran. Pembeli dan pengrajin terhubung langsung.',
  },
]

const roadmap = [
  {
    phase: 'Sekarang',
    state: 'now',
    items: [
      'Katalog kerajinan per kategori',
      'Profil dan pasar pengrajin interaktif',
      'Lokasi lewat Google Maps',
      'Formulir pendaftaran UMKM',
    ],
  },
  {
    phase: 'Berikutnya',
    state: 'next',
    items: [
      'Cerita asli dari wawancara pengrajin',
      'Foto proses pembuatan karya',
      'Kontak WhatsApp yang terverifikasi',
    ],
  },
  {
    phase: 'Nanti',
    state: 'later',
    items: [
      'Jadwal workshop dan kelas kerajinan',
      'Rute wisata kerajinan Surabaya',
      'Kolaborasi dengan desainer dan sekolah',
    ],
  },
]

function useActiveChapter() {
  const [active, setActive] = useState(chapters[0].id)

  useEffect(() => {
    const targets = chapters
      .map((chapter) => document.getElementById(chapter.id))
      .filter((element): element is HTMLElement => element !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return active
}

function DepthMeter({ active }: { active: string }) {
  const index = chapters.findIndex((chapter) => chapter.id === active)
  const current = chapters[Math.max(index, 0)]

  return (
    <nav className="about-depth" aria-label="Bagian halaman Tentang">
      <p className="about-depth__value" aria-hidden="true">
        −{current.depth}
        <span>m</span>
      </p>
      <ol className="about-depth__list">
        {chapters.map((chapter, chapterIndex) => (
          <li key={chapter.id}>
            <a
              href={`#${chapter.id}`}
              className="about-depth__link"
              data-passed={chapterIndex <= index || undefined}
              aria-current={chapter.id === active ? 'true' : undefined}
            >
              <span className="about-depth__dot" aria-hidden="true" />
              <span className="about-depth__label">{chapter.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function ChapterTag({ depth, children }: { depth: number; children: string }) {
  return (
    <p className="about-tag">
      <span className="about-tag__depth">−{depth} m</span>
      {children}
    </p>
  )
}

export function AboutPage() {
  const active = useActiveChapter()

  return (
    <div className="about-page">
      <DepthMeter active={active} />

      <section id="tentang-awal" className="about-hero">
        <Container>
          <div className="about-hero__inner">
            <Reveal data-mascot-topic="aboutHero">
              <ChapterTag depth={0}>Tentang SuroCraft</ChapterTag>
              <h1 className="about-hero__title">
                Etalase karya tangan Surabaya,{' '}
                <span className="about-hero__accent">dari kampung ke layar.</span>
              </h1>
              <p className="about-hero__lead">
                SuroCraft mempertemukan pembeli dengan pengrajin batik,
                anyaman, keramik, kayu, dan aksesori di Surabaya. Kami
                menampilkan karya, cerita, dan lokasi mereka supaya kerajinan
                lokal lebih mudah ditemukan dan dihargai.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <dl className="about-stats">
                {stats.map((stat) => (
                  <div className="about-stats__item" key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <div className="about-sonar" aria-hidden="true">
              <span className="about-sonar__ring" />
              <span className="about-sonar__ring" />
              <span className="about-sonar__ring" />
              <img src={mascot} alt="" className="about-sonar__mascot" />
              {craftCategories.map((category, index) => (
                <span
                  key={category}
                  className="about-sonar__chip"
                  style={{ '--i': index } as CSSProperties}
                >
                  {category}
                </span>
              ))}
            </div>

          </div>
        </Container>
      </section>

      <section id="tentang-nama" className="about-section about-name">
        <Container>
          <div className="about-name__grid">
            <Reveal className="about-name__visual" scale={0.94}>
              <img
                src={kotaLama}
                alt="Kawasan Kota Lama Surabaya"
                className="about-name__photo"
                loading="lazy"
              />
              <img
                src={mascot}
                alt=""
                className="about-name__mascot"
                loading="lazy"
              />
            </Reveal>
            <Reveal delay={0.1} data-mascot-topic="aboutName">
              <ChapterTag depth={8}>Asal nama</ChapterTag>
              <h2 className="about-title">
                <span className="about-name__word">Suro</span>
                <span className="about-name__plus" aria-hidden="true">+</span>
                <span className="about-name__word about-name__word--alt">
                  Craft
                </span>
              </h2>
              <p className="about-text">
                <strong>Suro</strong> diambil dari Suroboyo, sebutan akrab
                untuk Surabaya. Nama kota ini lekat dengan legenda Sura, si ikan
                hiu, dan Baya, si buaya. Karena itu seluruh situs ini terasa
                seperti menyelam di laut.
              </p>
              <p className="about-text">
                <strong>Craft</strong> berarti kerajinan: karya yang dibuat
                dengan tangan, waktu, dan ketekunan. Gabungannya adalah janji
                kami, yaitu menampilkan kerajinan yang benar-benar lahir di
                Surabaya.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="tentang-masalah" className="about-section">
        <Container>
          <Reveal
            className="about-section__head"
            data-mascot-topic="aboutProblem"
          >
            <ChapterTag depth={18}>Kenapa SuroCraft ada</ChapterTag>
            <h2 className="about-title">
              Karyanya bagus, tapi sering <Tone>tidak terlihat.</Tone>
            </h2>
          </Reveal>
          <div className="about-problems">
            {problems.map((problem, index) => (
              <Reveal
                key={problem.title}
                className="about-card about-problem"
                delay={index * 0.08}
              >
                <span className="about-problem__icon" aria-hidden="true">
                  {problem.icon}
                </span>
                <h3>{problem.title}</h3>
                <p>{problem.text}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="tentang-cara" className="about-section">
        <Container>
          <Reveal
            className="about-section__head"
            data-mascot-topic="aboutSteps"
          >
            <ChapterTag depth={30}>Cara kerja</ChapterTag>
            <h2 className="about-title">
              Tiga langkah, <Tone color="sea">langsung ke pembuatnya.</Tone>
            </h2>
          </Reveal>
          <ol className="about-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Reveal className="about-card about-step" delay={index * 0.1}>
                  <span className="about-step__number" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <Link className="about-link" to={step.to} viewTransition>
                    {step.cta}
                    <span aria-hidden="true">→</span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="tentang-beda" className="about-section">
        <Container>
          <div className="about-diff">
            <Reveal className="about-diff__intro" data-mascot-topic="aboutDiff">
              <ChapterTag depth={44}>Yang membuat beda</ChapterTag>
              <h2 className="about-title">
                Bukan marketplace. Sebuah <Tone color="gold">peta karya tangan.</Tone>
              </h2>
              <p className="about-text">
                Marketplace bagus untuk berbelanja cepat. SuroCraft dibuat untuk
                hal lain: mengenal siapa pembuatnya dan mendukung mereka secara
                langsung.
              </p>
            </Reveal>
            <ul className="about-diff__list">
              {differences.map((item, index) => (
                <li key={item.title}>
                  <Reveal className="about-diff__item" delay={index * 0.06}>
                    <span className="about-diff__check" aria-hidden="true">
                      ✓
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section id="tentang-dampak" className="about-section">
        <Container>
          <Reveal
            className="about-card about-impact"
            data-mascot-topic="aboutImpact"
          >
            <div className="about-impact__badge" aria-hidden="true">
              <span>SDG</span>
              <strong>8</strong>
            </div>
            <div>
              <ChapterTag depth={60}>Dampak yang dituju</ChapterTag>
              <h2 className="about-title">
                Pekerjaan layak dan <Tone color="sea">pertumbuhan ekonomi lokal.</Tone>
              </h2>
              <p className="about-text">
                SuroCraft sejalan dengan Tujuan Pembangunan Berkelanjutan nomor
                8, khususnya target 8.3: mendorong tumbuhnya usaha mikro, kecil,
                dan menengah. Setiap kunjungan ke toko pengrajin berarti
                pemasukan yang langsung sampai ke tangan pembuatnya.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section id="tentang-arah" className="about-section">
        <Container>
          <Reveal className="about-section__head" data-mascot-topic="aboutFuture">
            <ChapterTag depth={78}>Arah ke depan</ChapterTag>
            <h2 className="about-title">
              Masih menyelam <Tone color="sea">lebih dalam.</Tone>
            </h2>
            <p className="about-text">
              Bagian yang belum selesai kami tandai sebagai rencana.
            </p>
          </Reveal>
          <ol className="about-roadmap">
            {roadmap.map((stage, index) => (
              <li key={stage.phase} data-state={stage.state}>
                <Reveal className="about-roadmap__stage" delay={index * 0.1}>
                  <span className="about-roadmap__marker" aria-hidden="true" />
                  <h3>
                    {stage.phase}
                    {stage.state === 'now' ? (
                      <span className="about-roadmap__live">Sudah jalan</span>
                    ) : (
                      <span className="about-roadmap__plan">Rencana</span>
                    )}
                  </h3>
                  <ul>
                    {stage.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="tentang-ajak" className="about-section about-cta">
        <Container>
          <Reveal
            className="about-section__head"
            data-mascot-topic="aboutClosing"
          >
            <ChapterTag depth={100}>Sampai di dasar laut</ChapterTag>
            <h2 className="about-title">
              Mau ikut <Tone>menyelam?</Tone>
            </h2>
          </Reveal>
          <div className="about-cta__grid">
            <Reveal className="about-card about-cta__card">
              <p className="about-cta__who">Untuk pembeli</p>
              <h3>Cari karya tangan untuk rumah atau hadiah.</h3>
              <Link
                className="button button--primary button--md"
                to="/kerajinan"
                viewTransition
              >
                Jelajahi kerajinan
              </Link>
            </Reveal>
            <Reveal
              className="about-card about-cta__card about-cta__card--coral"
              delay={0.1}
            >
              <p className="about-cta__who">Untuk pengrajin</p>
              <h3>Punya usaha kerajinan di Surabaya? Tampilkan di sini.</h3>
              <Link
                className="button button--accent button--md"
                to="/daftar"
                viewTransition
              >
                Daftarkan usaha
              </Link>
            </Reveal>
          </div>

          <Reveal className="about-team" delay={0.15}>
            <div>
              <p className="about-team__eyebrow">Tim di balik SuroCraft</p>
              <h3 className="keycaps keycaps--large" aria-label="Ctrl + Go">
                <kbd>Ctrl</kbd>
                <span aria-hidden="true">+</span>
                <kbd>Go</kbd>
              </h3>
              <p className="about-team__school">
                Universitas Katolik Widya Mandala Surabaya
              </p>
              <p className="about-team__text">
                SuroCraft kami buat untuk Techcomfest, dengan satu harapan:
                karya tangan pengrajin Surabaya lebih mudah ditemukan, dikenal,
                dan didukung.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
