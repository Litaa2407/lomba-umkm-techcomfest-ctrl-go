import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#konten-utama">
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="konten-utama">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
