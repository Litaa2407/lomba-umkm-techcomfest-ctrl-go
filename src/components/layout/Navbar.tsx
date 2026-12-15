import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import suroCraftLogo from '../../assets/logo-surocraft.webp'
import { Button } from '../ui/Button'

const navigation = [
  { label: 'Beranda', to: '/' },
  { label: 'Kerajinan', to: '/kerajinan' },
  { label: 'Pengrajin', to: '/pengrajin' },
  { label: 'Tentang', to: '/tentang' },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 24)
    updateScrolled()
    window.addEventListener('scroll', updateScrolled, { passive: true })
    return () => window.removeEventListener('scroll', updateScrolled)
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setMenuOpen(false), 0)
    return () => window.clearTimeout(timeoutId)
  }, [location.pathname])

  return (
    <header
      className={[
        'site-header',
        scrolled ? 'site-header--scrolled' : '',
        menuOpen ? 'site-header--menu-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <nav className="navbar container" aria-label="Navigasi utama">
        <Link viewTransition className="brand" to="/" aria-label="SuroCraft, beranda">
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
              <NavLink viewTransition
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
