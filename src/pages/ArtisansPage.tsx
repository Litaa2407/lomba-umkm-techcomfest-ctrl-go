import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { mascotMessages } from '../components/mascot/MascotGuideContext'
import { artisans, products } from '../data/products'

export function ArtisansPage() {
  return (
    <div className="artisans-page">
      <Container>
        <header
          className="artisans-page__header"
          data-mascot-message={mascotMessages.artisanList}
        >
          <Reveal>
            <SectionHeading
              eyebrow="Pengrajin Surabaya"
              level={1}
              title="Kenali tangan di balik setiap karya."
              description="Temui pengrajin lokal, cerita usahanya, dan karya yang mereka buat."
            />
          </Reveal>
          <p className="artisans-page__note">
            Alamat dan jam operasional mengikuti daftar yang diberikan.
            Nama produk dan cerita ditampilkan sebagai ilustrasi.
          </p>
        </header>

        <div className="artisans-grid">
          {artisans.map((artisan, index) => {
            const productCount = products.filter(
              (product) => product.artisan.id === artisan.id,
            ).length
            return (
              <Reveal
                className="card artisans-card"
                delay={index * 0.07}
                key={artisan.id}
              >
                <img
                  alt={`Logo ${artisan.name}`}
                  className="artisans-card__logo"
                  src={artisan.logo}
                />
                <div className="artisans-card__heading">
                  <Badge variant="neutral">{artisan.specialty}</Badge>
                  <h2>{artisan.name}</h2>
                  <p>
                    {artisan.area}, Kecamatan {artisan.neighborhood}
                  </p>
                </div>
                <p className="artisans-card__story">{artisan.story}</p>
                <div className="artisans-card__details">
                  <p>
                    <strong>Alamat:</strong> {artisan.address}
                  </p>
                  <p>
                    <strong>Jam:</strong> {artisan.operatingHours}
                  </p>
                </div>
                <div className="artisans-card__footer">
                  <span>{productCount} karya dalam katalog</span>
                  {artisan.isClosedPermanently ? (
                    <span className="artisans-card__closed">
                      Tutup permanen
                    </span>
                  ) : (
                    <Link to={`/pengrajin/${artisan.id}`}>
                      Lihat karya <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </div>
  )
}
