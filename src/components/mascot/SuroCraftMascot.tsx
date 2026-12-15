import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import mascotImage from '../../assets/maskot-surocraft.webp'
import { useMascotGuideState } from './MascotGuideContext'
import { MascotEyes } from './MascotEyes'
import { MascotSpeechBubble } from './MascotSpeechBubble'

export function SuroCraftMascot() {
  const imageRef = useRef<HTMLImageElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const { message, isOpen, closeMessage, chat } = useMascotGuideState()
  const { pathname } = useLocation()
  // Over areas marked data-mascot-quiet (closing section, footer) the
  // mascot stays, but keeps its bubble shut so it covers no text there
  const [isQuiet, setIsQuiet] = useState(false)

  useEffect(() => {
    const inView = new Set<Element>()
    let observer: IntersectionObserver | null = null
    // After the new page has mounted its sections
    const timeoutId = window.setTimeout(() => {
      const zones = document.querySelectorAll('[data-mascot-quiet]')
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) inView.add(entry.target)
            else inView.delete(entry.target)
          })
          setIsQuiet(inView.size > 0)
        },
        // Only what reaches the lower part of the screen, where the bubble is
        { rootMargin: '-45% 0px 0px 0px' },
      )
      zones.forEach((zone) => observer?.observe(zone))
    }, 350)

    return () => {
      window.clearTimeout(timeoutId)
      observer?.disconnect()
      setIsQuiet(false)
    }
  }, [pathname])

  return (
    <div
      // Always the small corner mascot: the home hero now has product
      // cards on the right, where the big one used to stand
      className="surocraft-mascot surocraft-mascot--compact"
    >
      <MascotSpeechBubble
        isOpen={isOpen && !isQuiet}
        message={message}
        onClose={closeMessage}
      />
      <button
        aria-label="Ajak maskot ngobrol"
        className="surocraft-mascot__trigger"
        onClick={chat}
        type="button"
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
      </button>
    </div>
  )
}
