import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSession } from '../../demo/store'
import suroCraftLogo from '../../assets/logo-surocraft.webp'
import { Button } from '../ui/Button'

const navigation = [
  { label: 'Beranda', to: '/' },
  { label: 'Kerajinan', to: '/kerajinan' },
  { label: 'Pengrajin', to: '/pengrajin' },
  { label: 'Tentang', to: '/tentang' },
]

// Marks a navbar navigation so index.css plays the Pengrajin-like dive
// instead of the default page transition. Layout clears it once the new page
// has swum in; the long fallback covers a click that never navigates.
let diveTimer = 0
function startDive() {
  const root = document.documentElement
  root.dataset.nav = 'dive'
  root.style.setProperty('--dive-y', `${window.scrollY}px`)
  window.clearTimeout(diveTimer)
  diveTimer = window.setTimeout(() => {
    delete root.dataset.nav
  }, 10000)
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const session = useSession()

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
        <Link viewTransition className="brand" to="/" aria-label="SuroCraft, beranda" onClick={startDive}>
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
                onClick={() => {
                  setMenuOpen(false)
                  startDive()
                }}
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="navbar__account">
            {session ? (
              <Button
                onClick={() => setMenuOpen(false)}
                size="sm"
                to={session.role === 'admin' ? '/admin' : '/dasbor'}
              >
                {session.role === 'admin' ? 'Dasbor admin' : 'Dasbor toko'}
              </Button>
            ) : (
              // Visitors browse without an account; sellers and admins
              // sign in from the Daftarkan UMKM page
              <Button
                onClick={() => setMenuOpen(false)}
                size="sm"
                to="/daftar"
              >
                Daftarkan UMKM
              </Button>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
