import { useEffect, useLayoutEffect, useRef } from 'react'
import type { AmbientFishController } from './ambientFishScene'

type AmbientFishProps = {
  baseDepth: number
  paused: boolean
  onReady: (ready: boolean) => void
}

export default function AmbientFish({
  baseDepth,
  paused,
  onReady,
}: AmbientFishProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controllerRef = useRef<AmbientFishController | null>(null)
  const baseDepthRef = useRef(baseDepth)
  const pausedRef = useRef(paused)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let active = true
    let removeMotionListener: (() => void) | null = null

    import('./ambientFishScene')
      .then(({ createAmbientFishScene }) => {
        if (!active) return
        const motionPreference = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        )
        const controller = createAmbientFishScene(canvas, {
          baseDepth: baseDepthRef.current,
          paused: pausedRef.current,
          reducedMotion: motionPreference.matches,
        })
        const updateReducedMotion = () =>
          controller.setReducedMotion(motionPreference.matches)
        motionPreference.addEventListener('change', updateReducedMotion)
        removeMotionListener = () =>
          motionPreference.removeEventListener('change', updateReducedMotion)
        controllerRef.current = controller
        onReady(true)
      })
      .catch((error: unknown) => {
        if (active) {
          console.error('Unable to initialize the 3D ambient fish scene.', error)
        }
      })

    return () => {
      active = false
      removeMotionListener?.()
      controllerRef.current?.dispose()
      controllerRef.current = null
      onReady(false)
    }
  }, [onReady])

  useLayoutEffect(() => {
    baseDepthRef.current = baseDepth
    controllerRef.current?.setBaseDepth(baseDepth)
  }, [baseDepth])

  useLayoutEffect(() => {
    pausedRef.current = paused
    controllerRef.current?.setPaused(paused)
  }, [paused])

  return (
    <canvas
      aria-hidden="true"
      className="deep-sea-fish"
      ref={canvasRef}
    />
  )
}
