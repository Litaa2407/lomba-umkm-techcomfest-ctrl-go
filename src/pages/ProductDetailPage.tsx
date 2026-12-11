import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { SectionHeading } from '../components/ui/SectionHeading'
import { formatRupiah, products } from '../data/products'

export function ProductDetailPage() {
  const { id } = useParams()
  const product = products.find((item) => item.id === id)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  if (!product) {
    return (
      <Container className="product-not-found">
        <Card className="product-not-found__card">
          <p className="section-heading__eyebrow">Karya belum ditemukan</p>
          <h1>Sepertinya karya ini tidak ada di katalog.</h1>
          <p>Jelajahi karya lain dari para pengrajin Surabaya.</p>
          <Button to="/kerajinan">Kembali ke katalog</Button>
        </Card>
      </Container>
    )
  }

  const activeImage =
    product.images[activeImageIndex] ?? product.images[0]
  const relatedProducts = products
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 3)
  const message = `Halo, saya tertarik dengan ${product.name}. Apakah karya ini masih tersedia?`
  const whatsappUrl = `https://wa.me/${product.artisan.whatsappNumber}?text=${encodeURIComponent(message)}`
  const { latitude, longitude } = product.artisan.coordinates
  const mapRadius = 0.01
  const mapBounds = [
    (longitude - mapRadius).toFixed(5),
    (latitude - mapRadius).toFixed(5),
    (longitude + mapRadius).toFixed(5),
    (latitude + mapRadius).toFixed(5),
  ].join(',')
  const mapEmbedQuery = new URLSearchParams({
    bbox: mapBounds,
    layer: 'mapnik',
    marker: `${latitude},${longitude}`,
  })
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?${mapEmbedQuery}`
  const mapUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`

  return (
    <div className="product-detail-page">
      <Container>
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link to="/kerajinan">Kerajinan</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="product-detail">
          <div className="product-detail__gallery">
            <Card className="product-detail__image-card">
              <img
                alt={activeImage.alt}
                className="product-detail__image"
                src={activeImage.src}
              />
              <p className="product-detail__image-note">
                Foto ilustrasi proses kerajinan.
              </p>
            </Card>
            {product.images.length > 1 && (
              <div
                className="product-detail__thumbnails"
                aria-label="Pilih foto produk"
              >
                {product.images.map((image, index) => (
                  <button
                    aria-label={`Lihat foto ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    className={`product-detail__thumbnail${activeImageIndex === index ? ' product-detail__thumbnail--active' : ''}`}
                    key={`${image.src}-${index}`}
                    onClick={() => setActiveImageIndex(index)}
                    type="button"
                  >
                    <img alt="" src={image.src} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="product-detail__content">
            <Badge variant="accent">{product.category}</Badge>
            <p className="product-detail__location">
              Dibuat di Kecamatan {product.artisan.neighborhood}, Surabaya
            </p>
            <h1>{product.name}</h1>
            <p className="product-detail__price">
              {formatRupiah(product.price)}
            </p>
            <p className="product-detail__description">
              {product.description}
            </p>

            <dl className="product-detail__specs">
              <div>
                <dt>Bahan</dt>
                <dd>{product.materials}</dd>
              </div>
              <div>
                <dt>Dibuat oleh</dt>
                <dd>{product.artisan.name}</dd>
              </div>
            </dl>

            <Button
              href={whatsappUrl}
              rel="noopener noreferrer"
              size="lg"
              target="_blank"
            >
              Pesan via WhatsApp <span aria-hidden="true">↗</span>
            </Button>
            <p className="product-detail__disclaimer">
              Harga, kontak, dan ketersediaan ditampilkan sebagai data
              ilustrasi.
            </p>
          </section>
        </div>

        <Card className="product-artisan">
          <div className="product-artisan__mark" aria-hidden="true">
            {product.artisan.name.charAt(0)}
          </div>
          <div className="product-artisan__copy">
            <p className="section-heading__eyebrow">Cerita di balik karya</p>
            <h2>{product.artisan.name}</h2>
            <p>{product.artisan.story}</p>
            <span>
              Spesialis {product.artisan.specialty} ·{' '}
              {product.artisan.neighborhood}, Surabaya
            </span>
          </div>
          <Badge variant="neutral">Pengrajin lokal</Badge>
        </Card>

        <section
          className="product-location"
          aria-label="Alamat dan peta pengrajin"
        >
          <div className="product-location__heading">
            <div>
              <p className="section-heading__eyebrow">Lokasi pengrajin</p>
              <h2>Alamat workshop</h2>
            </div>
            <Badge variant="neutral">Lokasi ilustrasi</Badge>
          </div>
          <Card className="product-location__card">
            <div className="product-location__address">
              <p className="section-heading__eyebrow">Alamat contoh</p>
              <address>{product.artisan.address}</address>
              <p>
                Alamat dan titik peta ini hanya ilustrasi untuk demo, bukan
                lokasi usaha sebenarnya.
              </p>
              <a href={mapUrl} rel="noopener noreferrer" target="_blank">
                Buka di OpenStreetMap <span aria-hidden="true">↗</span>
              </a>
            </div>
            <iframe
              className="product-location__map"
              loading="lazy"
              src={mapEmbedUrl}
              title={`Peta lokasi ilustratif pengrajin ${product.artisan.name}`}
            />
          </Card>
        </section>

        {relatedProducts.length > 0 && (
          <section className="product-related" aria-labelledby="related-title">
            <SectionHeading
              eyebrow="Masih dari kategori ini"
              title="Karya lain yang mungkin kamu suka."
            />
            <div className="catalog-grid">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                />
              ))}
            </div>
          </section>
        )}

      </Container>
    </div>
  )
}
