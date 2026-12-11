import { useEffect, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

const eyeAnchors = [
  { x: 0.423, y: 0.286 },
  { x: 0.562, y: 0.249 },
] as const

export function useMascotEyeTracking(
  imageRef: RefObject<HTMLImageElement | null>,
  leftPupilRef: RefObject<HTMLSpanElement | null>,
  rightPupilRef: RefObject<HTMLSpanElement | null>,
) {
  const prefersReducedMotion = useReducedMotion() ?? false

  useEffect(() => {
    if (
      prefersReducedMotion ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return
    }

    let animationFrameId = 0

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return

      const pointerX = event.clientX
      const pointerY = event.clientY

      cancelAnimationFrame(animationFrameId)
      animationFrameId = requestAnimationFrame(() => {
        const imageRect = imageRef.current?.getBoundingClientRect()
        if (!imageRect) return

        const pupils = [leftPupilRef.current, rightPupilRef.current]
        const maxOffset = Math.min(1.8, imageRect.width * 0.012)

        pupils.forEach((pupil, index) => {
          if (!pupil) return

          const anchor = eyeAnchors[index]
          const deltaX = pointerX - (imageRect.left + imageRect.width * anchor.x)
          const deltaY = pointerY - (imageRect.top + imageRect.height * anchor.y)
          const distance = Math.hypot(deltaX, deltaY)
          const movement = Math.min(distance / 100, 1) * maxOffset
          const offsetX = distance ? (deltaX / distance) * movement : 0
          const offsetY = distance ? (deltaY / distance) * movement * 0.7 : 0

          pupil.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`
        })
      })
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [
    imageRef,
    leftPupilRef,
    prefersReducedMotion,
    rightPupilRef,
  ])
}
