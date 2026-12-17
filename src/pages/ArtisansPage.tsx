import { Link } from 'react-router-dom'
import { ArtisanExplorer } from '../components/artisans/ArtisanExplorer'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import {
  visibleCatalogArtisans,
  visibleCatalogProducts,
} from '../demo/catalogSync'

const artisans = visibleCatalogArtisans()
const products = visibleCatalogProducts()

export function ArtisansPage() {
  return (
    <div className="artisans-page">
      {artisans.length > 0 ? (
        <ArtisanExplorer />
      ) : (
        <Container className="product-not-found">
          <Card className="product-not-found__card">
            <p className="section-heading__eyebrow">Pasar bawah laut</p>
            <h1>Belum ada toko yang sedang aktif.</h1>
            <p>Admin dapat mengaktifkan kembali toko dari dasbor admin.</p>
          </Card>
        </Container>
      )}

      {artisans.length > 0 && (
        <Container id="artisan-directory">
          <div className="artisans-page__list-heading">
            <SectionHeading
              eyebrow="Daftar lengkap"
              title="Semua pengrajin"
              accent="pengrajin"
              accentColor="sea"
              description="Lebih suka membaca daftar? Semua toko ada di sini."
            />
            <p className="artisans-page__note">
              Alamat dan jam operasional mengikuti daftar yang diberikan.
              Nama produk dan cerita ditampilkan sebagai ilustrasi.
            </p>
          </div>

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
                      <Link viewTransition to={`/pengrajin/${artisan.id}`}>
                        Lihat karya <span aria-hidden="true">↗</span>
                      </Link>
                    )}
                  </div>
                </Reveal>
              )
            })}
          </div>
        </Container>
      )}
    </div>
  )
}
