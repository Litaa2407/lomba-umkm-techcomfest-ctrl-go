import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MascotGuideProvider } from '../mascot/MascotGuideProvider'
import { mascotMessages } from '../mascot/MascotGuideContext'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { PageIntroOverlay } from './PageIntroOverlay'
import 'lenis/dist/lenis.css'

const pageEase = [0.2, 0.8, 0.2, 1] as const

export function Layout() {
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion() ?? false
  const lenisRef = useRef<Lenis | null>(null)
  const isMascotPage =
    location.pathname === '/' || location.pathname.startsWith('/pengrajin')
  const initialMascotMessage = location.pathname.startsWith('/pengrajin')
    ? mascotMessages.makers
    : mascotMessages.welcome

  useEffect(() => {
    if (prefersReducedMotion) return

    const lenis = new Lenis()
    lenisRef.current = lenis

    let animationFrameId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      animationFrameId = requestAnimationFrame(raf)
    }

    animationFrameId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(animationFrameId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname])

  return (
    <div className="app-shell">
      <PageIntroOverlay />
      <a className="skip-link" href="#konten-utama">
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="konten-utama">
        <MascotGuideProvider
          enabled={isMascotPage}
          initialMessage={initialMascotMessage}
          initialOpen={location.pathname === '/'}
          key={initialMascotMessage}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.3,
                ease: pageEase,
              }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </MascotGuideProvider>
      </main>
      <Footer />
    </div>
  )
}
