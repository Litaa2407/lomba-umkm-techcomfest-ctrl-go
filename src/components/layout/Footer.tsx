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
            <Link viewTransition to="/kerajinan?favorit=1">Favorit saya</Link>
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
          <div>
            <p>© 2027 SuroCraft Surabaya. Ruang untuk karya lokal.</p>
            <p>Dibuat untuk mendukung pekerjaan layak dan pertumbuhan ekonomi.</p>
          </div>
          <p className="footer__credit">
            <span>Dibuat oleh tim</span>
            <span className="keycaps" aria-label="Ctrl + Go">
              <kbd>Ctrl</kbd>
              <span aria-hidden="true">+</span>
              <kbd>Go</kbd>
            </span>
            <span className="footer__credit-school">
              Universitas Katolik Widya Mandala Surabaya
            </span>
          </p>
        </div>
      </Container>
    </footer>
  )
}
