import { useEffect, useRef } from 'react'
import {
  type RGB,
  SPECIES,
  drawCrab,
  drawFish,
  drawOctopus,
  drawShark,
  makeCrab,
  makeOctopus,
  makeShark,
  mix,
  rgba,
} from '../sea/seaLife'

const WATER: RGB = [10, 70, 120]
const SAND: RGB = [150, 138, 104]

// The loading screen's own little sea: Sura and a school of sardines swim
// past, a crab and an octopus wait on the sand at the bottom
export function IntroSea({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const width = window.innerWidth
    const height = window.innerHeight
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * pixelRatio
    canvas.height = height * pixelRatio
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    // Sura starts already in view: the intro lasts only a few seconds
    const shark = makeShark(width, height)
    shark.dir = 1
    shark.x = width * 0.04
    shark.y = shark.baseY = height * 0.72
    shark.speed = Math.max(70, width * 0.07)
    const school = Array.from({ length: width < 700 ? 8 : 12 }, (_, index) => ({
      dx: (index % 4) * 30 + (Math.random() - 0.5) * 18,
      dy: Math.floor(index / 4) * 18 + (Math.random() - 0.5) * 10,
      t: Math.random() * 100,
    }))
    let schoolX = width * 0.82
    const crab = makeCrab(width)
    crab.x = width * 0.18
    crab.moving = true
    const octopus = makeOctopus(width)
    octopus.x = width * 0.84
    octopus.tint = 0.6
    const floor = height - 22
    let frameId = 0
    let last = performance.now()

    const draw = (now: number) => {
      if (!reducedMotion) frameId = requestAnimationFrame(draw)
      if (pausedRef.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const time = reducedMotion ? 0 : now / 1000
      context.clearRect(0, 0, width, height)

      schoolX -= 46 * dt
      if (schoolX < -200) schoolX = width + 80
      for (const fish of school) {
        drawFish(
          context,
          schoolX + fish.dx + Math.sin(time * 0.4 + fish.t) * 8,
          height * 0.24 + fish.dy + Math.sin(time * 1.4 + fish.t) * 4,
          12,
          -1,
          0,
          time * 15 + fish.t,
          0,
          SPECIES.sardine,
          WATER,
          0.15,
          0.9,
          0,
        )
      }

      shark.x += shark.speed * dt
      if (shark.x > width + shark.size) shark.x = -shark.size
      drawShark(context, shark, time, WATER, 0.9, 0)

      const sand = context.createLinearGradient(0, floor - 14, 0, height)
      sand.addColorStop(0, rgba(mix(SAND, WATER, 0.6), 0.85))
      sand.addColorStop(1, rgba(mix(SAND, [4, 26, 58], 0.88), 1))
      context.fillStyle = sand
      context.beginPath()
      context.moveTo(0, height)
      for (let step = 0; step <= 24; step += 1) {
        context.lineTo((step / 24) * width, floor + Math.sin(step * 1.7) * 5 - 6)
      }
      context.lineTo(width, height)
      context.closePath()
      context.fill()

      drawOctopus(context, octopus, floor, time, 1)
      crab.x += crab.size * 1.2 * dt
      crab.walk += dt * 9
      if (crab.x > width * 0.4) crab.x = width * 0.12
      drawCrab(context, crab.x, floor, crab, time, 1)
    }

    frameId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frameId)
  }, [])

  return <canvas aria-hidden="true" className="page-intro__sea" ref={canvasRef} />
}
