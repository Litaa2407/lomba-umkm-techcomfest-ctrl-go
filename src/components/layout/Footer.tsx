import { Link } from 'react-router-dom'
import suroCraftLogo from '../../assets/logo-surocraft.webp'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'

export function Footer() {
  return (
    <footer className="site-footer" data-mascot-quiet>
      <Container>
        <div className="footer__main">
          <div className="footer__intro">
            <Link viewTransition
              className="brand brand--footer"
              to="/"
              aria-label="SuroCraft, beranda"
            >
              <img className="brand__logo" src={suroCraftLogo} alt="" />
            </Link>
            <p>
              Merayakan karya tangan, cerita, dan semangat pengrajin lokal
              Surabaya.
            </p>
          </div>

          <div className="footer__links">
            <p className="footer__label">Jelajahi</p>
            <Link viewTransition to="/kerajinan">Kerajinan</Link>
            <Link viewTransition to="/pengrajin">Pengrajin</Link>
            <Link viewTransition to="/tentang">Tentang SuroCraft</Link>
          </div>

          <div className="footer__join">
            <p className="footer__label">Punya karya untuk dibagikan?</p>
            <p>Bawa cerita dan kerajinanmu lebih dekat ke pembeli.</p>
            <Button size="sm" to="/daftar" variant="outline">
              Gabung sebagai pengrajin
            </Button>
          </div>
        </div>
        <div className="footer__bottom">
          <p>© 2027 SuroCraft Surabaya. Ruang untuk karya lokal.</p>
          <p>Dibuat untuk mendukung pekerjaan layak dan pertumbuhan ekonomi.</p>
        </div>
      </Container>
    </footer>
  )
}
