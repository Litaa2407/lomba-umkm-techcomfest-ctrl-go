import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import {
  productPhotoTransitionName,
  rememberViewedProduct,
} from '../components/catalog/productTransition'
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

  // So the matching card can morph the photo back on the way out
  useEffect(() => {
    if (product) rememberViewedProduct(product.id)
  }, [product])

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
  const whatsappNumber = product.artisan.whatsappNumber
  const hasValidWhatsapp =
    /^628\d{8,11}$/.test(whatsappNumber) &&
    !whatsappNumber.startsWith('628000')
  const whatsappUrl = hasValidWhatsapp
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    : ''
  const googleMapsQuery = new URL(product.gmaps_url).searchParams.get(
    'query',
  )
  const googleMapsEmbedUrl = googleMapsQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(googleMapsQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=id`
    : ''

  return (
    <div className="product-detail-page">
      <Container>
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link viewTransition to="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link viewTransition to="/kerajinan">Kerajinan</Link>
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
                style={{
                  viewTransitionName: productPhotoTransitionName(product.id),
                }}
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

            {hasValidWhatsapp && (
              <Button
                href={whatsappUrl}
                rel="noopener noreferrer"
                size="lg"
                target="_blank"
              >
                Pesan via WhatsApp <span aria-hidden="true">↗</span>
              </Button>
            )}
            <p className="product-detail__disclaimer">
              {hasValidWhatsapp
                ? 'Harga, kontak, dan ketersediaan ditampilkan sebagai data ilustrasi.'
                : 'Nomor WhatsApp belum tersedia. Kontak pengrajin ditampilkan sebagai data ilustrasi.'}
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
          aria-label="Alamat dan lokasi pengrajin"
        >
          <div className="product-location__heading">
            <div>
              <p className="section-heading__eyebrow">Lokasi pengrajin</p>
              <h2>Alamat workshop</h2>
            </div>
            <Badge variant="neutral">Lokasi workshop</Badge>
          </div>
          <Card className="product-location__card">
            <div className="product-location__address">
              <p className="section-heading__eyebrow">Alamat workshop</p>
              <address>{product.artisan.address}</address>
              <p>
                Jam operasional: {product.artisan.operatingHours}
              </p>
              <Button
                className="product-location__maps-button"
                href={product.gmaps_url}
                rel="noopener noreferrer"
                size="lg"
                target="_blank"
              >
                Buka di Google Maps <span aria-hidden="true">↗</span>
              </Button>
            </div>
            <div className="product-location__map-wrap">
              <iframe
                allowFullScreen
                className="product-location__map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={googleMapsEmbedUrl}
                title={`Peta lokasi ${product.artisan.name}`}
              />
              <span
                aria-hidden="true"
                className="product-location__map-pin"
              />
            </div>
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
