import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react'
import mascotImage from '../../assets/maskot-surocraft.webp'

const ease = [0.2, 0.8, 0.2, 1] as const
const TITLE = 'SuroCraft'.split('')
const MIN_DURATION = 2800
const MAX_DURATION = 6500

// Deterministic "random" values so render stays pure
const BUBBLES = Array.from({ length: 22 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  size: 6 + ((index * 13) % 22),
  duration: 5 + ((index * 7) % 6),
  delay: -((index * 5) % 9),
  drift: ((index % 5) - 2) * 14,
}))

const FISH = Array.from({ length: 7 }, (_, index) => ({
  x: (index % 4) * 26 + (index > 3 ? 12 : 0),
  y: (index * 17) % 46,
  scale: 0.7 + ((index * 3) % 5) * 0.12,
}))

function useLoadProgress(
  fillRef: RefObject<HTMLDivElement | null>,
  labelRef: RefObject<HTMLSpanElement | null>,
  minDuration: number,
  onDone: () => void,
) {
  useEffect(() => {
    let loaded = document.readyState === 'complete'
    let frameId = 0
    let doneTimeout = 0
    const start = performance.now()
    let shown = 0
    let last = start

    const markLoaded = () => {
      document.fonts?.ready.then(() => {
        loaded = true
      })
    }

    if (loaded) markLoaded()
    else window.addEventListener('load', markLoaded, { once: true })

    const tick = (now: number) => {
      const elapsed = now - start
      const timeShare = Math.min(1, elapsed / minDuration)
      // Hold just short of full until the page has really loaded
      const ceiling = loaded || elapsed > MAX_DURATION ? 100 : 92
      const target = Math.min(ceiling, timeShare * 100)
      // Time-based easing, so slow devices do not stall the meter
      const step = 1 - Math.exp(-((now - last) / 1000) * 7)
      last = now
      shown += (target - shown) * step

      if (target >= 100 && shown > 99.4) shown = 100

      fillRef.current?.style.setProperty('--intro-fill', `${shown}%`)
      if (labelRef.current) labelRef.current.textContent = `${Math.round(shown)}%`

      if (shown >= 100) {
        doneTimeout = window.setTimeout(onDone, 380)
        return
      }
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      window.clearTimeout(doneTimeout)
      window.removeEventListener('load', markLoaded)
    }
  }, [fillRef, labelRef, minDuration, onDone])
}

type PageIntroOverlayProps = {
  onFinish?: () => void
}

export function PageIntroOverlay({ onFinish }: PageIntroOverlayProps) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [isVisible, setIsVisible] = useState(true)
  // Set a frame before the exit, so the curtain slides as one plain layer
  const [isLeaving, setIsLeaving] = useState(false)
  const fillRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const hide = useCallback(() => {
    setIsLeaving(true)
    requestAnimationFrame(() => {
      setIsVisible(false)
      // Let the curtain start moving on a quiet frame before the page
      // underneath begins its own entrance
      window.setTimeout(() => onFinish?.(), 160)
    })
  }, [onFinish])

  useLoadProgress(
    fillRef,
    labelRef,
    prefersReducedMotion ? 300 : MIN_DURATION,
    hide,
  )

  useEffect(() => {
    if (!isVisible) return
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = overflow
    }
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          aria-label="Memuat SuroCraft"
          className={`page-intro${isLeaving ? ' page-intro--leaving' : ''}`}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.2 } }
              : { y: '-118%', transition: { duration: 1.05, ease: [0.7, 0, 0.2, 1] } }
          }
          initial={{ opacity: 1 }}
          ref={fillRef}
          role="status"
        >
          <div className="page-intro__rays" aria-hidden="true" />
          <div className="page-intro__caustics" aria-hidden="true" />

          <div className="page-intro__bubbles" aria-hidden="true">
            {BUBBLES.map((bubble, index) => (
              <span
                key={index}
                style={
                  {
                    left: `${bubble.left}%`,
                    width: bubble.size,
                    height: bubble.size,
                    animationDuration: `${bubble.duration}s`,
                    animationDelay: `${bubble.delay}s`,
                    '--drift': `${bubble.drift}px`,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          {!prefersReducedMotion && (
            <>
              <motion.svg
                animate={{ x: ['-30vw', '130vw'] }}
                aria-hidden="true"
                className="page-intro__shark"
                transition={{ duration: 9, ease: 'linear', repeat: Infinity, delay: 0.4 }}
                viewBox="0 0 200 80"
              >
                <path d="M196 40 C170 26 120 22 96 24 L104 2 L80 24 C56 26 40 32 28 38 L4 18 L12 40 L4 62 L28 44 C40 50 60 54 84 54 L76 72 L100 54 C130 56 170 52 196 40 Z" />
              </motion.svg>

              <motion.div
                animate={{ x: ['110vw', '-40vw'] }}
                aria-hidden="true"
                className="page-intro__school"
                transition={{ duration: 11, ease: 'linear', repeat: Infinity }}
              >
                {FISH.map((fish, index) => (
                  <motion.svg
                    animate={{ y: [0, -6, 0] }}
                    key={index}
                    style={{ left: fish.x, top: fish.y, scale: fish.scale }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      delay: index * 0.18,
                      ease: 'easeInOut',
                    }}
                    viewBox="0 0 40 20"
                  >
                    <path d="M2 10 C10 2 24 2 30 10 C24 18 10 18 2 10 Z M30 10 L39 3 L37 10 L39 17 Z" />
                  </motion.svg>
                ))}
              </motion.div>
            </>
          )}

          <motion.div
            className="page-intro__content"
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -40, scale: 1.04 }}
            transition={{ duration: 0.45, ease }}
          >
            <motion.div
              animate={{ y: 0, opacity: 1, scale: 1 }}
              className="page-intro__orb"
              initial={
                prefersReducedMotion ? false : { y: 160, opacity: 0, scale: 0.6 }
              }
              transition={{ type: 'spring', stiffness: 70, damping: 13, delay: 0.1 }}
            >
              <span className="page-intro__ring" aria-hidden="true" />
              <span className="page-intro__ring page-intro__ring--late" aria-hidden="true" />
              <motion.img
                alt=""
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -10, 0], rotate: [0, -2, 0, 2, 0] }
                }
                className="page-intro__mascot"
                src={mascotImage}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>

            <motion.p
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              className="page-intro__eyebrow"
              initial={
                prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.9em' }
              }
              transition={{ duration: 0.9, delay: 0.35, ease }}
            >
              Menyelam ke cerita Surabaya
            </motion.p>

            <h1 className="page-intro__title" aria-label="SuroCraft">
              {TITLE.map((letter, index) => (
                <motion.span
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  aria-hidden="true"
                  className="page-intro__letter"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 70, rotate: index % 2 ? 8 : -8 }
                  }
                  key={index}
                  transition={{
                    type: 'spring',
                    stiffness: 120,
                    damping: 12,
                    delay: 0.45 + index * 0.06,
                  }}
                >
                  <span
                    className="page-intro__letter-bob"
                    style={{ animationDelay: `${index * -0.18}s` }}
                  >
                    {letter}
                  </span>
                </motion.span>
              ))}
            </h1>

            <motion.p
              animate={{ opacity: 1, y: 0 }}
              className="page-intro__tagline"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, delay: 1.05, ease }}
            >
              Setiap karya punya cerita.
            </motion.p>

            <motion.div
              animate={{ opacity: 1 }}
              className="page-intro__meter"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              transition={{ duration: 0.5, delay: 1.2 }}
            >
              <div className="page-intro__meter-track">
                <div className="page-intro__meter-fill" />
              </div>
              <span className="page-intro__meter-label">
                Memuat karya pengrajin <span ref={labelRef}>0%</span>
              </span>
            </motion.div>
          </motion.div>

          <svg
            aria-hidden="true"
            className="page-intro__edge"
            preserveAspectRatio="none"
            viewBox="0 0 2880 160"
          >
            <path d="M0 0 H2880 V70 C2640 140 2400 140 2160 70 S1680 0 1440 70 S960 140 720 70 S240 0 0 70 Z" />
          </svg>

          <button
            className="page-intro__skip"
            onClick={hide}
            type="button"
          >
            Lewati intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
