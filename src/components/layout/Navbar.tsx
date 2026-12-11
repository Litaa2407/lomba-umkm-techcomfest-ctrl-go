import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import suroCraftLogo from '../../assets/Logo SuroCraft.png'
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
        <Link className="brand" to="/" aria-label="SuroCraft, beranda">
          <img className="brand__logo" src={suroCraftLogo} alt="" />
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
