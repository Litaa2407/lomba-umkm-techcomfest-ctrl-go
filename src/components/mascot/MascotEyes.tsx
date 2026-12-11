import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'
import { useMascotEyeTracking } from './useMascotEyeTracking'

type MascotEyesProps = {
  imageRef: RefObject<HTMLImageElement | null>
}

export function MascotEyes({ imageRef }: MascotEyesProps) {
  const leftPupilRef = useRef<HTMLSpanElement>(null)
  const rightPupilRef = useRef<HTMLSpanElement>(null)
  const [isBlinking, setIsBlinking] = useState(false)
  const prefersReducedMotion = useReducedMotion() ?? false

  useMascotEyeTracking(imageRef, leftPupilRef, rightPupilRef)

  useEffect(() => {
    if (prefersReducedMotion) return

    let nextBlinkTimeout = 0
    let openEyesTimeout = 0

    function scheduleBlink() {
      nextBlinkTimeout = window.setTimeout(
        () => {
          setIsBlinking(true)
          openEyesTimeout = window.setTimeout(() => {
            setIsBlinking(false)
            scheduleBlink()
          }, 120)
        },
        3500 + Math.random() * 2500,
      )
    }

    scheduleBlink()

    return () => {
      window.clearTimeout(nextBlinkTimeout)
      window.clearTimeout(openEyesTimeout)
    }
  }, [prefersReducedMotion])

  return (
    <span
      className={`surocraft-mascot__eyes${isBlinking ? ' surocraft-mascot__eyes--blinking' : ''}`}
      aria-hidden="true"
    >
      <span
        className="surocraft-mascot__pupil surocraft-mascot__pupil--left"
        ref={leftPupilRef}
      />
      <span
        className="surocraft-mascot__pupil surocraft-mascot__pupil--right"
        ref={rightPupilRef}
      />
      <span className="surocraft-mascot__eyelid surocraft-mascot__eyelid--left" />
      <span className="surocraft-mascot__eyelid surocraft-mascot__eyelid--right" />
    </span>
  )
}
