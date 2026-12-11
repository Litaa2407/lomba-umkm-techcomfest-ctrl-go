import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import mascotImage from '../../assets/Maskot-SuroCraft.png'
import { useMascotGuideState } from './MascotGuideContext'
import { MascotEyes } from './MascotEyes'
import { MascotSpeechBubble } from './MascotSpeechBubble'

export function SuroCraftMascot() {
  const imageRef = useRef<HTMLImageElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [isHeroPassed, setIsHeroPassed] = useState(false)
  const { message, isOpen, showMessage, closeMessage } =
    useMascotGuideState()

  useEffect(() => {
    if (!isHome) return

    const hero = document.querySelector('.home-hero')
    if (!hero) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroPassed(
          !entry.isIntersecting || entry.intersectionRatio < 0.25,
        )
      },
      { threshold: 0.25 },
    )

    observer.observe(hero)
    return () => observer.disconnect()
  }, [isHome])

  return (
    <div
      className={`surocraft-mascot ${
        isHome && !isHeroPassed
          ? 'surocraft-mascot--hero'
          : 'surocraft-mascot--compact'
      }`}
    >
      <MascotSpeechBubble
        isOpen={isOpen}
        message={message}
        onClose={closeMessage}
      />
      <button
        aria-label="Tampilkan pesan sambutan SuroCraft"
        className="surocraft-mascot__trigger"
        onClick={() => showMessage(message)}
        type="button"
      >
        <motion.div
          animate={prefersReducedMotion ? { y: 0 } : { y: [0, -5, 0] }}
          className="surocraft-mascot__figure"
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 4, ease: 'easeInOut', repeat: Infinity }
          }
        >
          <img
            alt=""
            className="surocraft-mascot__image"
            draggable={false}
            ref={imageRef}
            src={mascotImage}
          />
          <MascotEyes imageRef={imageRef} />
        </motion.div>
      </button>
    </div>
  )
}
