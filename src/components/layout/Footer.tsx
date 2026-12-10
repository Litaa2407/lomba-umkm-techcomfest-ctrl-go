import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'

export function Footer() {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer__main">
          <div className="footer__intro">
            <Link className="brand brand--footer" to="/">
              <span className="brand__mark" aria-hidden="true">
                <svg viewBox="0 0 40 40" fill="none">
                  <path
                    d="M20 4.5c2.4 6.7 8.8 9.2 15.5 9.3-6.7 2.4-9.2 8.8-9.3 15.5-2.4-6.7-8.8-9.2-15.5-9.3 6.7-2.4 9.2-8.8 9.3-15.5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="19.8" r="2.3" fill="currentColor" />
                </svg>
              </span>
              <span className="brand__name">ronce</span>
              <span className="brand__city">SURABAYA</span>
            </Link>
            <p>
              Merayakan karya tangan, cerita, dan semangat pengrajin lokal
              Surabaya.
            </p>
          </div>

          <div className="footer__links">
            <p className="footer__label">Jelajahi</p>
            <Link to="/kerajinan">Kerajinan</Link>
            <Link to="/pengrajin">Pengrajin</Link>
            <Link to="/tentang">Tentang Ronce</Link>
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
          <p>© 2027 Ronce Surabaya. Ruang untuk karya lokal.</p>
          <p>Dibuat untuk mendukung pekerjaan layak dan pertumbuhan ekonomi.</p>
        </div>
      </Container>
    </footer>
  )
}
