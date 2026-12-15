import { useCallback, useEffect, useRef } from 'react'
import AmbientFish from './AmbientFish'

type RGB = [number, number, number]
type Particle = {
  x: number
  y: number
  r: number
  z: number
  t: number
  k: number
}

const STOPS: [number, RGB][] = [
  [0, [20, 132, 172]],
  [0.1, [14, 108, 158]],
  [0.28, [12, 88, 146]],
  [0.48, [10, 56, 120]],
  [0.68, [8, 34, 80]],
  [0.85, [5, 15, 46]],
  [1, [2, 5, 15]],
]

type FishSchool = {
  x: number
  y: number
  dir: 1 | -1
  speed: number
  size: number
  members: { dx: number; dy: number; t: number }[]
}

type Shark = {
  x: number
  y: number
  dir: 1 | -1
  speed: number
  size: number
}

const PLANKTON = ['#4dffd2', '#ff8fc0', '#a98bff', '#ffb347', '#7ad3ff']

function makeSchool(
  width: number,
  height: number,
  offscreen: boolean,
): FishSchool {
  const dir = Math.random() < 0.5 ? 1 : -1
  const size = 5 + Math.random() * 5
  const count = 5 + Math.floor(Math.random() * 7)

  return {
    x: offscreen
      ? dir === 1
        ? -160 - Math.random() * width * 0.5
        : width + 160 + Math.random() * width * 0.5
      : Math.random() * width,
    y: height * (0.15 + Math.random() * 0.7),
    dir,
    speed: 18 + Math.random() * 26,
    size,
    members: Array.from({ length: count }, () => ({
      dx: (Math.random() - 0.5) * 120,
      dy: (Math.random() - 0.5) * 50,
      t: Math.random() * 6,
    })),
  }
}

function makeShark(width: number, height: number): Shark {
  const dir = Math.random() < 0.5 ? 1 : -1
  const size = Math.max(120, Math.min(260, width * 0.16))

  return {
    x: dir === 1 ? -size * 2 : width + size * 2,
    y: height * (0.3 + Math.random() * 0.4),
    dir,
    speed: 22 + Math.random() * 10,
    size,
  }
}

function drawFish(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dir: number,
  wiggle: number,
) {
  context.save()
  context.translate(x, y)
  context.scale(dir, 1)
  context.beginPath()
  context.ellipse(0, 0, size, size * 0.38, 0, 0, Math.PI * 2)
  context.moveTo(-size * 0.8, 0)
  context.lineTo(-size * 1.6, -size * 0.45 + wiggle)
  context.lineTo(-size * 1.6, size * 0.45 + wiggle)
  context.closePath()
  context.fill()
  context.restore()
}

// Sura, the shark of the Suro-Boyo legend, drawn as a soft silhouette
function drawShark(
  context: CanvasRenderingContext2D,
  shark: Shark,
  time: number,
) {
  const s = shark.size
  const sway = Math.sin(time * 2.2) * s * 0.06

  context.save()
  context.translate(shark.x, shark.y + Math.sin(time * 0.6) * 10)
  context.scale(shark.dir, 1)
  context.beginPath()
  context.moveTo(s * 0.62, 0)
  context.quadraticCurveTo(s * 0.4, -s * 0.15, 0, -s * 0.13)
  context.lineTo(s * 0.05, -s * 0.36)
  context.lineTo(-s * 0.16, -s * 0.12)
  context.quadraticCurveTo(
    -s * 0.4,
    -s * 0.07,
    -s * 0.52,
    -s * 0.02 + sway * 0.4,
  )
  context.lineTo(-s * 0.78, -s * 0.24 + sway)
  context.lineTo(-s * 0.68, sway * 0.6)
  context.lineTo(-s * 0.76, s * 0.18 + sway)
  context.lineTo(-s * 0.52, s * 0.04 + sway * 0.4)
  context.quadraticCurveTo(-s * 0.2, s * 0.12, 0.05 * s, s * 0.1)
  context.lineTo(-s * 0.08, s * 0.26)
  context.lineTo(s * 0.14, s * 0.1)
  context.quadraticCurveTo(s * 0.45, s * 0.1, s * 0.62, 0)
  context.closePath()
  context.fill()
  context.restore()
}
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))
const rgba = (color: RGB, alpha = 1) =>
  `rgba(${color[0]},${color[1]},${color[2]},${alpha})`

function colorAt(progress: number): RGB {
  const clampedProgress = clamp(progress, 0, 1)

  for (let index = 1; index < STOPS.length; index += 1) {
    if (clampedProgress <= STOPS[index][0]) {
      const [startProgress, startColor] = STOPS[index - 1]
      const [endProgress, endColor] = STOPS[index]
      const ratio =
        (clampedProgress - startProgress) / (endProgress - startProgress)

      return [0, 1, 2].map((channel) =>
        Math.round(
          startColor[channel] +
            (endColor[channel] - startColor[channel]) * ratio,
        ),
      ) as RGB
    }
  }

  return STOPS[STOPS.length - 1][1]
}

export default function DeepSeaBackground({
  beam = true,
  baseDepth = 0,
  paused = false,
}: {
  beam?: boolean
  // 0 = surface, 1 = seabed: where this page starts before any scrolling
  baseDepth?: number
  // True while something opaque (the loading intro) covers the whole screen
  paused?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const baseDepthRef = useRef(baseDepth)
  const pausedRef = useRef(paused)
  const fish3dReadyRef = useRef(false)
  const onFish3dReady = useCallback((ready: boolean) => {
    fish3dReadyRef.current = ready
  }, [])

  useEffect(() => {
    baseDepthRef.current = baseDepth
  }, [baseDepth])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')

    if (!canvas || !context) return

    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionPreference.matches
    const updateReducedMotion = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches
    }
    motionPreference.addEventListener('change', updateReducedMotion)
    const hasFinePointer = matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches
    let width = 0
    let height = 0
    let maxScroll = 1
    let velocity = 0
    let lastScrollY = window.scrollY
    let frameId = 0
    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2
    let targetMouseX = mouseX
    let targetMouseY = mouseY
    let particles: Particle[] = []
    let schools: FishSchool[] = []
    let shark: Shark | null = null
    let lastTime = performance.now()
    let depth = -1
    let drawnOnce = false

    const measure = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
    }

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * pixelRatio
      canvas.height = height * pixelRatio
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      const particleCount = width < 700 ? 70 : 130
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.4,
        z: Math.random(),
        t: Math.random() * 6,
        k:
          Math.random() < 0.22
            ? Math.floor(Math.random() * PLANKTON.length)
            : -1,
      }))
      schools = Array.from({ length: width < 700 ? 3 : 5 }, () =>
        makeSchool(width, height, false),
      )
      shark = makeShark(width, height)
      measure()
    }

    const onPointerMove = (event: PointerEvent) => {
      targetMouseX = event.clientX
      targetMouseY = event.clientY
    }

    const draw = (now: number) => {
      frameId = requestAnimationFrame(draw)
      // Hidden: skip the work, but keep one frame ready for the reveal
      if (pausedRef.current && drawnOnce) {
        lastTime = now
        return
      }
      drawnOnce = true
      const time = now / 1000
      const scrollY = window.scrollY
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      // A jump this large is a page change resetting scroll, not a swipe:
      // ignore it so the plankton does not shoot across the screen
      const scrollDelta = scrollY - lastScrollY
      velocity =
        velocity * 0.82 + (Math.abs(scrollDelta) > 400 ? 0 : scrollDelta) * 0.18
      lastScrollY = scrollY
      // Depth follows real distance, so short pages stay near the surface,
      // and starts from the page's own depth
      const base = baseDepthRef.current
      const targetDepth = clamp(
        base + (scrollY / Math.max(maxScroll, 2600)) * (1 - base),
        0,
        1,
      )
      // Ease toward the target: changing page swims up or down, never snaps
      depth =
        depth < 0
          ? targetDepth
          : depth +
            (targetDepth - depth) *
              (reducedMotion ? 1 : 1 - Math.exp(-dt * 2.2))
      const progress = depth

      const waterGradient = context.createLinearGradient(0, 0, 0, height)
      waterGradient.addColorStop(0, rgba(colorAt(progress - 0.02)))
      waterGradient.addColorStop(1, rgba(colorAt(progress + 0.1)))
      context.fillStyle = waterGradient
      context.fillRect(0, 0, width, height)

      const rayStrength = clamp(1 - progress / 0.32, 0, 1)
      if (rayStrength > 0) {
        context.save()
        context.globalCompositeOperation = 'lighter'

        for (let index = 0; index < 6; index += 1) {
          const x =
            width * (0.1 + index * 0.17) + Math.sin(time * 0.25 + index) * 40
          const rayWidth = width * 0.06 + index * 8
          const rayGradient = context.createLinearGradient(
            0,
            0,
            0,
            height * 0.9,
          )
          rayGradient.addColorStop(0, `rgba(190,255,255,${0.2 * rayStrength})`)
          rayGradient.addColorStop(1, 'rgba(190,255,255,0)')
          context.fillStyle = rayGradient
          context.beginPath()
          context.moveTo(x, 0)
          context.lineTo(x + rayWidth, 0)
          context.lineTo(x + rayWidth - 170, height * 0.9)
          context.lineTo(x - rayWidth * 0.4 - 170, height * 0.9)
          context.closePath()
          context.fill()
        }

        context.restore()
      }

      const motion = reducedMotion ? 0 : 1

      // Sura glides through the twilight zone, a dark shape against the water
      const sharkAlpha =
        clamp((progress - 0.18) * 5, 0, 1) * clamp((0.9 - progress) * 5, 0, 1)
      if (shark) {
        shark.x += shark.dir * shark.speed * dt * motion
        shark.y -= velocity * 0.15 * motion
        if (
          (shark.dir === 1 && shark.x > width + shark.size * 2) ||
          (shark.dir === -1 && shark.x < -shark.size * 2)
        ) {
          shark = makeShark(width, height)
        }
        if (sharkAlpha > 0) {
          context.fillStyle = `rgba(2, 10, 26, ${0.42 * sharkAlpha})`
          drawShark(context, shark, time)
        }
      }

      // Schools of small fish: silver near the surface, fading in the deep
      if (!fish3dReadyRef.current) {
        const fishAlpha = 0.55 * clamp(1 - progress * 0.9, 0.12, 1)
        context.fillStyle = `rgba(210, 245, 255, ${fishAlpha})`
        for (let index = 0; index < schools.length; index += 1) {
          const school = schools[index]
          school.x += school.dir * school.speed * dt * motion
          school.y -= velocity * 0.35 * motion
          if (school.y < -80) school.y += height + 160
          if (school.y > height + 80) school.y -= height + 160
          if (
            (school.dir === 1 && school.x > width + 200) ||
            (school.dir === -1 && school.x < -200)
          ) {
            schools[index] = makeSchool(width, height, true)
            continue
          }
          for (const member of school.members) {
            const bob = Math.sin(time * 1.4 + member.t) * 4 * motion
            drawFish(
              context,
              school.x + member.dx,
              school.y + member.dy + bob,
              school.size,
              school.dir,
              Math.sin(time * 9 + member.t) * school.size * 0.2 * motion,
            )
          }
        }
      }

      context.save()
      context.globalCompositeOperation = 'lighter'

      for (const particle of particles) {
        particle.y +=
          -velocity * (0.25 + particle.z * 0.9) +
          (reducedMotion ? 0 : (8 + particle.z * 14) * 0.016)
        particle.x += reducedMotion
          ? 0
          : Math.sin(time * 0.4 + particle.t) * 0.15

        if (particle.y < -10) particle.y = height + 10
        if (particle.y > height + 10) particle.y = -10
        if (particle.x < -10) particle.x = width + 10
        if (particle.x > width + 10) particle.x = -10

        if (particle.k >= 0) {
          if (progress > 0.3) {
            const alpha =
              (0.35 + 0.5 * Math.sin(time * 1.6 + particle.t)) *
              clamp((progress - 0.3) * 3, 0, 1)
            context.fillStyle = PLANKTON[particle.k]
            context.globalAlpha = alpha
            context.beginPath()
            context.arc(particle.x, particle.y, particle.r * 2.2, 0, 7)
            context.fill()
            context.globalAlpha = alpha * 0.25
            context.beginPath()
            context.arc(particle.x, particle.y, particle.r * 7, 0, 7)
            context.fill()
          }
        } else {
          context.globalAlpha = 0.22 + particle.z * 0.4
          context.fillStyle = '#dff6ff'
          context.beginPath()
          context.arc(
            particle.x,
            particle.y,
            particle.r * (0.6 + particle.z),
            0,
            7,
          )
          context.fill()
        }
      }

      context.restore()
      context.globalAlpha = 1

      if (progress < 0.55 && !reducedMotion) {
        context.save()
        context.strokeStyle = `rgba(220,250,255,${0.4 * (1 - progress / 0.55)})`
        context.lineWidth = 1.2

        for (let bubble = 0; bubble < 14; bubble += 1) {
          const x = (bubble * 97.3 + time * (4 + (bubble % 3))) % width
          const y =
            height -
            ((time * (18 + bubble * 3) + bubble * 137) % (height + 40)) +
            20
          context.beginPath()
          context.arc(
            x + Math.sin(time + bubble) * 6,
            y,
            3 + (bubble % 4) * 1.6,
            0,
            7,
          )
          context.stroke()
        }

        context.restore()
      }

      // Seabed kelp rises into view near the end of the page (the footer)
      const kelpRise = clamp((progress - 0.78) * 4.5, 0, 1)
      if (kelpRise > 0) {
        const strands = width < 700 ? 9 : 16
        context.save()
        context.lineCap = 'round'
        for (let strand = 0; strand < strands; strand += 1) {
          const baseX =
            ((strand + 0.5) / strands) * width + Math.sin(strand * 12.9) * 30
          const kelpHeight =
            height * (0.16 + ((strand * 37) % 10) / 45) * kelpRise
          const segments = 8
          context.beginPath()
          context.moveTo(baseX, height + 4)
          for (let segment = 1; segment <= segments; segment += 1) {
            const ratio = segment / segments
            const swayX =
              Math.sin(time * 0.9 * motion + strand + ratio * 2.4) * 22 * ratio
            context.lineTo(baseX + swayX, height - kelpHeight * ratio)
          }
          context.strokeStyle = `rgba(16, 92, 84, ${0.55 * kelpRise})`
          context.lineWidth = 7 - (strand % 3)
          context.stroke()
          context.strokeStyle = `rgba(77, 255, 210, ${0.12 * kelpRise})`
          context.lineWidth = 1.5
          context.stroke()
        }
        context.restore()
      }

      if (beam && hasFinePointer) {
        mouseX += (targetMouseX - mouseX) * 0.18
        mouseY += (targetMouseY - mouseY) * 0.18
        const darkness = clamp(progress * 0.75, 0, 0.6)
        const spotlight = context.createRadialGradient(
          mouseX,
          mouseY,
          0,
          mouseX,
          mouseY,
          320,
        )
        spotlight.addColorStop(0, 'rgba(2,6,16,0)')
        spotlight.addColorStop(0.55, `rgba(2,6,16,${darkness * 0.25})`)
        spotlight.addColorStop(1, `rgba(2,6,16,${darkness})`)
        context.fillStyle = spotlight
        context.fillRect(0, 0, width, height)
      }
    }

    resize()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(document.body)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      motionPreference.removeEventListener('change', updateReducedMotion)
    }
  }, [beam])

  return (
    <>
      <canvas
        aria-hidden="true"
        className="deep-sea-background"
        ref={canvasRef}
      />
      <AmbientFish
        baseDepth={baseDepth}
        onReady={onFish3dReady}
        paused={paused}
      />
    </>
  )
}
