import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '../ui/Button'

const navigation = [
  { label: 'Beranda', to: '/' },
  { label: 'Kerajinan', to: '/kerajinan' },
  { label: 'Pengrajin', to: '/pengrajin' },
  { label: 'Tentang', to: '/tentang' },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Navigasi utama">
        <Link className="brand" to="/" aria-label="Ronce, beranda">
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

        <Button
          className="navbar__menu-toggle"
          variant="ghost"
          size="sm"
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span />
          <span />
        </Button>

        <div
          className={`navbar__content${menuOpen ? ' navbar__content--open' : ''}`}
          id="primary-navigation"
        >
          <div className="navbar__links">
            {navigation.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  `navbar__link${isActive ? ' navbar__link--active' : ''}`
                }
                end={item.to === '/'}
                key={item.to}
                onClick={() => setMenuOpen(false)}
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <Button
            onClick={() => setMenuOpen(false)}
            size="sm"
            to="/daftar"
          >
            Daftarkan UMKM
          </Button>
        </div>
      </nav>
    </header>
  )
}
