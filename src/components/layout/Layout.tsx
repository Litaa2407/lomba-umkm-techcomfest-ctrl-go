import { motion, useReducedMotion } from 'motion/react'
import Lenis from 'lenis'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { catalogIsStale, reloadInto, skipIntro } from '../../demo/catalogSync'
import DeepSeaBackground from '../DeepSeaBackground'
import { MascotGuideProvider } from '../mascot/MascotGuideProvider'
import type { MascotTopic } from '../mascot/MascotGuideContext'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { IntroDoneContext } from './introState'
import { PageIntroOverlay } from './PageIntroOverlay'
import { registerLenis } from './smoothScroll'
import 'lenis/dist/lenis.css'

const pageEase = [0.2, 0.8, 0.2, 1] as const

// Browsers with View Transitions animate page changes in CSS (index.css);
// the others get a small fade from Motion instead.
const supportsViewTransition =
  typeof document !== 'undefined' && 'startViewTransition' in document

// Each page sits at its own depth, so moving between pages feels like
// swimming to another part of the same sea.
function depthForPath(pathname: string) {
  // the dashboards work in calm, dark water: no light rays behind the text
  if (isDashboardPath(pathname)) return 0.6
  if (pathname.startsWith('/pengrajin/')) return 0.34
  if (pathname.startsWith('/pengrajin')) return 0.26
  if (pathname.startsWith('/kerajinan/')) return 0.2
  if (pathname.startsWith('/kerajinan')) return 0.12
  if (pathname.startsWith('/daftar')) return 0.08
  if (pathname.startsWith('/tentang')) return 0.05
  return 0
}

// Seller and admin dashboards are an app of their own: no site navigation
const isDashboardPath = (pathname: string) => /^\/(dasbor|admin)(\/|$)/.test(pathname)

// Demo pages work on the live demo data; every other page shows the catalog
// built when the site was loaded
const isAccountPath = (pathname: string) =>
  ['/masuk', '/daftar', '/dasbor', '/admin'].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )

export function Layout() {
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion() ?? false
  const lenisRef = useRef<Lenis | null>(null)
  // The page stays mounted under the intro; its entrance waits for this
  const [introDone, setIntroDone] = useState(skipIntro)
  const dashboard = isDashboardPath(location.pathname)
  const finishIntro = useCallback(() => setIntroDone(true), [])
  const isMascotPage =
    location.pathname === '/' ||
    location.pathname === '/kerajinan' ||
    location.pathname === '/tentang' ||
    location.pathname.startsWith('/pengrajin')
  const initialMascotTopic: MascotTopic = location.pathname.startsWith(
    '/pengrajin',
  )
    ? 'makers'
    : location.pathname === '/kerajinan'
      ? 'catalogHero'
      : location.pathname === '/tentang'
        ? 'aboutHero'
        : 'welcome'

  useEffect(() => {
    if (prefersReducedMotion) return

    // anchors: links like href="#tentang-nama" glide there (the target's
    // CSS scroll-margin-top keeps it clear of the navbar)
    const lenis = new Lenis({ anchors: true })
    lenisRef.current = lenis
    registerLenis(lenis)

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
      registerLenis(null)
    }
  }, [prefersReducedMotion])

  // <ScrollRestoration> (rendered below) puts the window at the top on a new
  // page and back where it was on Back/Forward. Its layout effect runs before
  // this one, so Lenis only has to adopt that position instead of gliding
  // back to where it was. Layout effect: done before the transition snapshot.
  useLayoutEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    // Measure the new page first, or Lenis clamps to the old page's height
    lenis.resize()
    lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  }, [location.key])

  // Coming back to the catalog after approving a shop or adding a product:
  // load the page again so it shows them
  useLayoutEffect(() => {
    if (isAccountPath(location.pathname) || !catalogIsStale()) return
    reloadInto(`${location.pathname}${location.search}${location.hash}`)
  }, [location.pathname, location.search, location.hash])

  // A navbar dive (Navbar.tsx) ends once the new page has swum in: the
  // transition starts as this page commits and lasts about 0.95s (index.css)
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.nav !== 'dive') return
    const timer = window.setTimeout(() => {
      delete root.dataset.nav
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [location.key])

  // Flips on every navigation: the page transition (index.css) names the old
  // and the new page differently so each animates on its own
  const [generation, setGeneration] = useState({ key: location.key, odd: false })
  if (generation.key !== location.key) {
    setGeneration({ key: location.key, odd: !generation.odd })
  }

  return (
    <>
      <DeepSeaBackground
        baseDepth={depthForPath(location.pathname)}
        paused={!introDone}
      />
      <IntroDoneContext.Provider value={introDone}>
      <div
        className={`app-shell${dashboard ? ' app-shell--dashboard' : ''}`}
        data-gen={generation.odd ? 'b' : 'a'}
      >
        {!skipIntro && <PageIntroOverlay onFinish={finishIntro} />}
        <a className="skip-link" href="#konten-utama">
          Lewati ke konten utama
        </a>
        {!dashboard && <Navbar />}
        <main id="konten-utama">
          <MascotGuideProvider
            enabled={isMascotPage && introDone}
            initialTopic={initialMascotTopic}
            initialOpen={location.pathname === '/'}
            key={location.pathname}
          >
            <motion.div
              key={location.pathname}
              // Each page's first screen swims in piece by piece (index.css).
              // Keyed by path, so it plays again on every page; held until the
              // intro has drained away on the first visit
              className={introDone ? 'page-enter' : undefined}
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
        {!dashboard && <Footer />}
      </div>
      </IntroDoneContext.Provider>
      <ScrollRestoration
        // Every page loaded fresh (typed URL, outside link) gets the key
        // 'default'; keyed on that alone, it would open at the scroll
        // position of whatever page was loaded fresh before it
        getKey={(location) =>
          location.key === 'default' ? location.pathname : location.key
        }
      />
    </>
  )
}
