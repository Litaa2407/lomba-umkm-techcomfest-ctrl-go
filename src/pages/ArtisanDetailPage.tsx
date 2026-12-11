import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { mascotMessages } from '../components/mascot/MascotGuideContext'
import { artisans, products } from '../data/products'

export function ArtisanDetailPage() {
  const { id } = useParams()
  const artisan = artisans.find((item) => item.id === id)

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

  return (
    <div className="artisan-detail-page">
      <Container>
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link to="/pengrajin">Pengrajin</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{artisan.name}</span>
        </nav>

        <Reveal
          className="artisan-detail__hero"
          data-mascot-message={mascotMessages.artisanDetail}
        >
          <img
            alt={`Logo ${artisan.name}`}
            className="artisan-detail__logo"
            src={artisan.logo}
          />
          <div>
            <Badge variant="neutral">{artisan.specialty}</Badge>
            <h1>{artisan.name}</h1>
            <p>
              {artisan.area}, Kecamatan {artisan.neighborhood}, Surabaya
            </p>
          </div>
          {artisan.isClosedPermanently && (
            <Badge variant="accent">Tutup permanen</Badge>
          )}
        </Reveal>

        <div className="artisan-detail__info-grid">
          <Reveal className="card artisan-detail__info-card" delay={0.06}>
            <p className="section-heading__eyebrow">Alamat</p>
            <address>{artisan.address}</address>
          </Reveal>
          <Reveal className="card artisan-detail__info-card" delay={0.12}>
            <p className="section-heading__eyebrow">Jam operasional</p>
            <p>{artisan.operatingHours}</p>
          </Reveal>
        </div>

        <Reveal className="artisan-detail__story" delay={0.18}>
          <p className="section-heading__eyebrow">Tentang usaha</p>
          <p>{artisan.story}</p>
        </Reveal>

        <section
          className="artisan-detail__products"
          aria-labelledby="artisan-products-title"
          data-mascot-message={mascotMessages.artisanProducts}
        >
          <SectionHeading
            eyebrow="Karya dari pengrajin ini"
            level={2}
            title={`Produk ${artisan.name}`}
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
              <Button to="/pengrajin">Kembali ke daftar pengrajin</Button>
            </Card>
          )}
        </section>
      </Container>
    </div>
  )
}
