import type Lenis from 'lenis'

// Layout owns the Lenis instance; pages scroll through it so a scroll they
// start is not fought by Lenis' own smoothing.
let activeLenis: Lenis | null = null

export function registerLenis(lenis: Lenis | null) {
  activeLenis = lenis
}

export function scrollToY(y: number, { smooth = true } = {}) {
  const top = Math.max(0, y)

  if (activeLenis) {
    activeLenis.scrollTo(top, smooth ? { duration: 0.7 } : { immediate: true })
    return
  }

  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
}
