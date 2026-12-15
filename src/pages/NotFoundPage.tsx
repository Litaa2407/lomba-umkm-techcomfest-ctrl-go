import mascotImage from '../assets/maskot-surocraft.webp'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <Container>
        <Reveal className="not-found-card">
          <img
            alt="Maskot SuroCraft"
            className="not-found-card__mascot"
            src={mascotImage}
          />
          <p className="section-heading__eyebrow">404 · Halaman tak ditemukan</p>
          <h1>Sepertinya karya ini belum ada.</h1>
          <p>
            Tautan yang kamu buka tidak tersedia. Kembali ke beranda atau
            jelajahi katalog kerajinan Surabaya.
          </p>
          <div className="not-found-card__actions">
            <Button to="/" size="lg">
              Kembali ke beranda
            </Button>
            <Button to="/kerajinan" size="lg" variant="outline">
              Lihat katalog
            </Button>
          </div>
        </Reveal>
      </Container>
    </div>
  )
}
