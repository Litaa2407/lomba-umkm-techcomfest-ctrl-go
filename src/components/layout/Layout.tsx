import { motion, useReducedMotion } from 'motion/react'
import Lenis from 'lenis'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import DeepSeaBackground from '../DeepSeaBackground'
import { MascotGuideProvider } from '../mascot/MascotGuideProvider'
import { mascotMessages } from '../mascot/MascotGuideContext'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { PageIntroOverlay } from './PageIntroOverlay'
import 'lenis/dist/lenis.css'

const pageEase = [0.2, 0.8, 0.2, 1] as const

// Browsers with View Transitions animate page changes in CSS (index.css);
// the others get a small fade from Motion instead.
const supportsViewTransition =
  typeof document !== 'undefined' && 'startViewTransition' in document

// Each page sits at its own depth, so moving between pages feels like
// swimming to another part of the same sea.
function depthForPath(pathname: string) {
  if (pathname.startsWith('/pengrajin/')) return 0.34
  if (pathname.startsWith('/pengrajin')) return 0.26
  if (pathname.startsWith('/kerajinan/')) return 0.2
  if (pathname.startsWith('/kerajinan')) return 0.12
  if (pathname.startsWith('/daftar')) return 0.08
  if (pathname.startsWith('/tentang')) return 0.05
  return 0
}

export function Layout() {
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion() ?? false
  const lenisRef = useRef<Lenis | null>(null)
  // The page remounts when the intro drains away, so its entrance plays in view
  const [introDone, setIntroDone] = useState(false)
  const finishIntro = useCallback(() => setIntroDone(true), [])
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

  // Layout effect: the page is at the top before the transition snapshots it
  useLayoutEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname])

  return (
    <>
      <DeepSeaBackground baseDepth={depthForPath(location.pathname)} />
      <div className="app-shell">
        <PageIntroOverlay onFinish={finishIntro} />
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
            <motion.div
              key={`${location.pathname}:${introDone}`}
              initial={
                prefersReducedMotion || supportsViewTransition
                  ? false
                  : { opacity: 0, y: 8 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.3,
                ease: pageEase,
              }}
            >
              <Outlet />
            </motion.div>
          </MascotGuideProvider>
        </main>
        <Footer />
      </div>
    </>
  )
}
