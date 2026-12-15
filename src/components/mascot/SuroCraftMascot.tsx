import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import mascotImage from '../../assets/Maskot-SuroCraft.webp'
import { useMascotGuideState } from './MascotGuideContext'
import { MascotEyes } from './MascotEyes'
import { MascotSpeechBubble } from './MascotSpeechBubble'

export function SuroCraftMascot() {
  const imageRef = useRef<HTMLImageElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [isHeroPassed, setIsHeroPassed] = useState(false)
  const [isAtlasVisible, setIsAtlasVisible] = useState(false)
  const { message, isOpen, closeMessage } = useMascotGuideState()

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

  useEffect(() => {
    if (!isHome) return

    const atlas = document.querySelector('.home-atlas')
    if (!atlas) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsAtlasVisible(entry.isIntersecting),
      { threshold: 0.1 },
    )

    observer.observe(atlas)
    return () => observer.disconnect()
  }, [isHome])

  return (
    <div
      aria-hidden={isHome && isAtlasVisible}
      className={`surocraft-mascot ${
        isHome && !isHeroPassed
          ? 'surocraft-mascot--hero'
          : 'surocraft-mascot--compact'
      }${isHome && isAtlasVisible ? ' surocraft-mascot--atlas-hidden' : ''}`}
    >
      <MascotSpeechBubble
        isOpen={isOpen}
        message={message}
        onClose={closeMessage}
      />
      <div
        aria-hidden="true"
        className="surocraft-mascot__trigger"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { y: 0, rotate: 0 }
              : { y: [0, -7, 0], rotate: [0, -1.2, 0] }
          }
          className="surocraft-mascot__figure"
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 3.2, ease: 'easeInOut', repeat: Infinity }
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
      </div>
    </div>
  )
}
