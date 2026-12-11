import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import mascotImage from '../../assets/Maskot-SuroCraft.png'

const introCards = [
  { title: 'Temukan karya', detail: 'Kerajinan Surabaya' },
  { title: 'Kenali pengrajin', detail: 'Cerita di balik karya' },
  { title: 'Dukung UMKM', detail: 'Karya lokal tumbuh' },
]

export function PageIntroOverlay() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [isVisible, setIsVisible] = useState(true)
  const [doorsOpen, setDoorsOpen] = useState(false)

  useEffect(() => {
    const openDelay = prefersReducedMotion ? 120 : 700
    const closeDelay = prefersReducedMotion ? 300 : 2400
    const openTimeout = window.setTimeout(() => setDoorsOpen(true), openDelay)
    const closeTimeout = window.setTimeout(
      () => setIsVisible(false),
      closeDelay,
    )

    return () => {
      window.clearTimeout(openTimeout)
      window.clearTimeout(closeTimeout)
    }
  }, [prefersReducedMotion])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          animate={{ opacity: 1 }}
          aria-label="Pembuka SuroCraft"
          className="page-intro"
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, transition: { duration: 0.25 } }
          }
          initial={{ opacity: 1 }}
          role="dialog"
        >
          <motion.div
            animate={{ x: doorsOpen ? '-100%' : '0%' }}
            className="page-intro__door page-intro__door--left"
            transition={{
              duration: prefersReducedMotion ? 0 : 0.9,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          />
          <motion.div
            animate={{ x: doorsOpen ? '100%' : '0%' }}
            className="page-intro__door page-intro__door--right"
            transition={{
              duration: prefersReducedMotion ? 0 : 0.9,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          />

          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: [0, 1, 1, 0], y: [12, 0, 0, -8] }
            }
            className="page-intro__content"
            transition={{
              duration: prefersReducedMotion ? 0 : 2.15,
              times: prefersReducedMotion ? undefined : [0, 0.18, 0.78, 1],
            }}
          >
            <motion.img
              alt=""
              animate={
                prefersReducedMotion
                  ? { y: 0 }
                  : { y: [0, -8, 0], rotate: [0, -1.5, 0] }
              }
              className="page-intro__mascot"
              src={mascotImage}
              transition={{
                duration: 1.3,
                repeat: prefersReducedMotion ? 0 : Infinity,
                ease: 'easeInOut',
              }}
            />
            <p className="page-intro__eyebrow">Selamat datang di</p>
            <h1>SuroCraft</h1>
            <p className="page-intro__tagline">
              Setiap karya punya cerita.
            </p>
            <div className="page-intro__cards">
              {introCards.map((card, index) => (
                <motion.div
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="page-intro__card"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  key={card.title}
                  transition={{
                    delay: prefersReducedMotion ? 0 : 0.28 + index * 0.12,
                    duration: prefersReducedMotion ? 0 : 0.42,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                >
                  <strong>{card.title}</strong>
                  <span>{card.detail}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <button
            className="page-intro__skip"
            onClick={() => setIsVisible(false)}
            type="button"
          >
            Lewati intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
