import { useEffect } from 'react'
import { Link, useParams, useViewTransitionState } from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import {
  artisanLogoTransitionName,
  isMakerJump,
} from '../components/catalog/productTransition'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import {
  artisanStories,
  clayCraftProcess,
  craftProcesses,
} from '../data/artisanStories'
import { artisans, formatRupiah, products } from '../data/products'
import { Tone } from '../components/ui/Tone'

function artisanMapEmbedUrl(gmapsUrl: string) {
  const query = new URL(gmapsUrl).searchParams.get('query')
  return query
    ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=id`
    : ''
}

// "Senin–Sabtu 09.00–17.00, Minggu tutup." → one row per stretch of days.
// A comma only ends a row once that row has its hours ("Senin, Rabu–Minggu
// 11.00–18.00" stays together).
function hourRows(text: string) {
  const rows: { days: string; hours: string }[] = []
  let pending = ''
  for (const part of text.replace(/\.$/, '').split(/,\s*/)) {
    pending = pending ? `${pending}, ${part}` : part
    if (!/\d|tutup/i.test(part)) continue
    const match = pending.match(/^(.*?)\s+(\d{2}\.\d{2}–\d{2}\.\d{2}|tutup)$/i)
    rows.push(
      match
        ? { days: match[1], hours: match[2] }
        : { days: pending, hours: '' },
    )
    pending = ''
  }
  if (pending) rows.push({ days: pending, hours: '' })
  return rows
}

export function ArtisanDetailPage() {
  const { id } = useParams()
  const artisan = artisans.find((item) => item.id === id)
  // The logo morphs in from the "Dibuat oleh" card of the product page this
  // visit came from, and back into it with Back. useViewTransitionState
  // covers both directions of a transition to or from a product page.
  const involvesProductPage = useViewTransitionState('/kerajinan/:productId')
  const morphsLogo = involvesProductPage && Boolean(id && isMakerJump(id))

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById('artisan-products')
        ?.scrollIntoView({ behavior: 'auto', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [id])

  if (!artisan) {
    return (
      <Container className="product-not-found">
        <Card className="product-not-found__card">
          <p className="section-heading__eyebrow">Pengrajin belum ditemukan</p>
          <h1>Profil pengrajin ini tidak tersedia.</h1>
          <Button to="/pengrajin">Kembali ke daftar pengrajin</Button>
        </Card>
      </Container>
    )
  }

  const artisanProducts = products.filter(
    (product) => product.artisan.id === artisan.id,
  )
  const mapEmbedUrl = artisanMapEmbedUrl(artisan.gmaps_url)
  const story = artisanStories[artisan.id] ?? {}
  const hasArtisanStory = Boolean(
    story.paragraphs?.length ||
      story.founder ||
      story.since ||
      story.quote ||
      story.signature,
  )
  const paragraphs = story.paragraphs?.length
    ? story.paragraphs
    : [artisan.story]
  const ownProcess = Boolean(story.processSteps?.length)
  const isClayCraft =
    artisanProducts.length > 0 &&
    artisanProducts.every((product) =>
      product.materials.toLowerCase().includes('clay'),
    )
  const process = isClayCraft
    ? clayCraftProcess
    : craftProcesses[artisan.specialty]
  const steps = ownProcess ? story.processSteps! : process.steps
  const processEyebrow = ownProcess
    ? `Cara ${artisan.name} berkarya`
    : isClayCraft
      ? 'Proses umum kerajinan clay'
      : `Proses umum kerajinan ${artisan.specialty.toLowerCase()}`

  // "Sekilas" facts, all taken from the catalogue data
  const materials = [
    ...new Set(artisanProducts.map((product) => product.materials)),
  ].slice(0, 4)
  const prices = artisanProducts.map((product) => product.price)
  const priceRange =
    prices.length === 0
      ? null
      : Math.min(...prices) === Math.max(...prices)
        ? formatRupiah(prices[0])
        : `${formatRupiah(Math.min(...prices))} – ${formatRupiah(Math.max(...prices))}`

  return (
    <div className="artisan-detail-page">
      <Container>
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link viewTransition to="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link
            state={{ focusedArtisanId: artisan.id }}
            viewTransition
            to="/pengrajin"
          >
            Pengrajin
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{artisan.name}</span>
        </nav>

        {/* Above the fold: no reveal, the page transition already moves it */}
        <div
          className="artisan-detail__hero"
          data-mascot-topic="artisanDetail"
        >
          <div className="artisan-detail__intro">
            <div className="artisan-detail__identity">
              <img
                alt={`Logo ${artisan.name}`}
                className="artisan-detail__logo"
                src={artisan.logo}
                style={{
                  viewTransitionName: morphsLogo
                    ? artisanLogoTransitionName(artisan.id)
                    : undefined,
                }}
              />
              <div>
                <Badge variant="neutral">{artisan.specialty}</Badge>
                {artisan.isClosedPermanently && (
                  <Badge variant="accent">Tutup permanen</Badge>
                )}
                <h1>{artisan.name}</h1>
                <p>
                  {artisan.area}, Kec. {artisan.neighborhood}, Surabaya
                </p>
              </div>
            </div>

            <dl className="artisan-detail__quick">
              <div>
                <dt>Karya</dt>
                <dd>{artisanProducts.length} di katalog</dd>
              </div>
              {priceRange && (
                <div>
                  <dt>Kisaran harga</dt>
                  <dd>{priceRange}</dd>
                </div>
              )}
              <div>
                <dt>Kecamatan</dt>
                <dd>{artisan.neighborhood}</dd>
              </div>
            </dl>

            <div className="artisan-detail__actions">
              <a
                className="button button--primary button--md"
                href="#artisan-products"
                onClick={() =>
                  document
                    .getElementById('artisan-products')
                    ?.scrollIntoView({ behavior: 'auto' })
                }
              >
                Lihat produk ({artisanProducts.length})
              </a>
              {artisan.gmaps_url && (
                <a
                  className="button button--glass button--md"
                  href={artisan.gmaps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Petunjuk arah <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>

          {/* Their own works as the cover: one big, two small */}
          {artisanProducts.length > 0 && (
            <div
              className="artisan-detail__cover"
              data-count={Math.min(artisanProducts.length, 3)}
            >
              {artisanProducts.slice(0, 3).map((product) => (
                <Link
                  key={product.id}
                  to={`/kerajinan/${product.id}`}
                  viewTransition
                  className="artisan-detail__cover-item"
                  aria-label={`Lihat ${product.name}`}
                >
                  <img
                    alt={product.images[0].alt}
                    decoding="async"
                    src={product.images[0].src}
                  />
                  <span className="artisan-detail__cover-name">
                    {product.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <section
          className="artisan-detail__products"
          id="artisan-products"
          aria-labelledby="artisan-products-title"
          data-mascot-topic="artisanProducts"
        >
          <SectionHeading
            eyebrow="Karya dari pengrajin ini"
            level={2}
            title={`Produk ${artisan.name}`}
            accent={artisan.name}
          />
          {artisanProducts.length > 0 ? (
            <div className="catalog-grid">
              {artisanProducts.map((product, index) => (
                <Reveal delay={index * 0.07} key={product.id}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Card className="catalog-empty">
              <h3>Belum ada produk aktif dalam katalog.</h3>
              <p>
                Pengrajin ini tercatat tutup permanen, sehingga belum ada
                produk aktif yang ditampilkan.
              </p>
              <Link
                className="button button--primary button--md"
                state={{ focusedArtisanId: artisan.id }}
                to="/pengrajin"
                viewTransition
              >
                Kembali ke daftar pengrajin
              </Link>
            </Card>
          )}
        </section>

        <p className="artisan-detail__disclaimer" role="note">
          Alamat dan jam mengikuti daftar yang diberikan. Cerita dan nama karya
          bersifat ilustrasi; pastikan harga dan ketersediaan sebelum berkunjung.
          {!hasArtisanStory &&
            ' Cerita khusus dari pengrajin belum tersedia.'}
        </p>

        <section
          className="artisan-visit"
          aria-labelledby="artisan-visit-title"
        >
          <div className="artisan-visit__details">
            <p className="section-heading__eyebrow">Kunjungi toko</p>
            <h2 id="artisan-visit-title">
              Mampir ke <Tone>{artisan.name}</Tone>
            </h2>
            <div className="artisan-visit__row">
              <span className="artisan-visit__icon" aria-hidden="true">
                📍
              </span>
              <div>
                <h3>Alamat</h3>
                <address>{artisan.address}</address>
              </div>
            </div>
            <div className="artisan-visit__row">
              <span className="artisan-visit__icon" aria-hidden="true">
                🕘
              </span>
              <div>
                <h3>Jam operasional</h3>
                <dl className="artisan-visit__hours">
                  {hourRows(artisan.operatingHours).map((row) => (
                    <div key={row.days}>
                      <dt>{row.days}</dt>
                      <dd data-closed={/tutup/i.test(row.hours) || undefined}>
                        {/tutup/i.test(row.hours) ? 'Tutup' : row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            {artisan.gmaps_url && (
              <a
                className="button button--primary button--md artisan-visit__maps"
                href={artisan.gmaps_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka di Google Maps <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          {mapEmbedUrl && (
            <iframe
              className="artisan-visit__map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={mapEmbedUrl}
              title={`Peta lokasi ${artisan.name}`}
            />
          )}
        </section>

        <section
          className="artisan-story"
          aria-labelledby="artisan-story-title"
        >
          <div className="artisan-story__main">
            <p className="section-heading__eyebrow">
              {hasArtisanStory ? 'Cerita usaha' : 'Ringkasan usaha ilustratif'}
            </p>
            <h2 id="artisan-story-title">
              {hasArtisanStory ? 'Di balik ' : 'Tentang '}
              <Tone color="sea">{artisan.name}</Tone>
            </h2>
            {(story.founder || story.since) && (
              <p className="artisan-story__meta">
                {story.founder && <span>Dikelola {story.founder}</span>}
                {story.since && <span>Berkarya sejak {story.since}</span>}
              </p>
            )}
            {paragraphs.map((paragraph) => (
              <p className="artisan-story__text" key={paragraph}>
                {paragraph}
              </p>
            ))}
            {story.signature && (
              <p className="artisan-story__signature">
                <strong>Ciri khas</strong> {story.signature}
              </p>
            )}
            {story.quote && (
              <blockquote className="artisan-story__quote">
                <p>{story.quote}</p>
                {story.founder && <cite>{story.founder}</cite>}
              </blockquote>
            )}
          </div>

          <div className="artisan-story__facts">
            <p className="section-heading__eyebrow">Sekilas</p>
            <dl>
              <div>
                <dt>Kerajinan</dt>
                <dd>{artisan.specialty}</dd>
              </div>
              <div>
                <dt>Lokasi</dt>
                <dd>
                  {artisan.area}, Kec. {artisan.neighborhood}
                </dd>
              </div>
              {materials.length > 0 && (
                <div>
                  <dt>Bahan</dt>
                  <dd>
                    <ul className="artisan-story__tags">
                      {materials.map((material) => (
                        <li key={material}>{material}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {priceRange && (
                <div>
                  <dt>Kisaran harga</dt>
                  <dd>{priceRange}</dd>
                </div>
              )}
              <div>
                <dt>Karya di katalog</dt>
                <dd>{artisanProducts.length} karya</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="artisan-process" aria-label="Proses pembuatan">
          <Reveal>
            <SectionHeading
              eyebrow={processEyebrow}
              level={2}
              title="Dari tangan ke karya"
              accent="ke karya"
              accentColor="gold"
              description={
                ownProcess
                  ? undefined
                  : `${process.intro} Ini gambaran umum; proses tiap pengrajin dapat berbeda.`
              }
            />
          </Reveal>
          <ol className="artisan-process__steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Reveal className="artisan-process__step" delay={index * 0.08}>
                  <span className="artisan-process__number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          {story.processPhotos && story.processPhotos.length > 0 && (
            <div className="artisan-process__photos">
              {story.processPhotos.map((photo) => (
                <img
                  alt={photo.alt}
                  decoding="async"
                  key={photo.src}
                  loading="lazy"
                  src={photo.src}
                />
              ))}
            </div>
          )}
        </section>

      </Container>
    </div>
  )
}
