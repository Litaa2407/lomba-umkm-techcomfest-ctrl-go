import { useEffect, useRef } from 'react'
import {
  type Crab,
  type Octopus,
  type RGB,
  type Shark,
  type Species,
  PLANKTON,
  SPECIES,
  clamp,
  drawAngler,
  drawCrab,
  drawFish,
  drawOctopus,
  drawShark,
  glows,
  makeCrab,
  makeOctopus,
  makeShark,
  mix,
  rgba,
} from './sea/seaLife'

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

type Zone = {
  // Depth range (0 = surface, 1 = seabed) where these fish live
  from: number
  to: number
  pick: () => Species
  size: [number, number]
  count: [number, number]
  speed: [number, number]
}

const ZONES: Zone[] = [
  {
    from: 0,
    to: 0.36,
    pick: () => (Math.random() < 0.6 ? SPECIES.sardine : SPECIES.fusilier),
    size: [9, 14],
    count: [9, 15],
    speed: [22, 46],
  },
  {
    from: 0.26,
    to: 0.64,
    pick: () => SPECIES.trevally,
    size: [20, 28],
    count: [4, 7],
    speed: [30, 48],
  },
  {
    from: 0.54,
    to: 0.9,
    pick: () => (Math.random() < 0.6 ? SPECIES.tuna : SPECIES.grouper),
    size: [38, 52],
    count: [2, 4],
    speed: [14, 42],
  },
  {
    from: 0.8,
    to: 1.2,
    pick: () => SPECIES.lanternfish,
    size: [7, 10],
    count: [6, 11],
    speed: [14, 24],
  },
  {
    from: 0.82,
    to: 1.2,
    pick: () => SPECIES.angler,
    size: [40, 54],
    count: [1, 1],
    speed: [6, 11],
  },
]

// Which zones get how many schools (phones get fewer). The surface keeps
// only a few small schools: more crowded the open water behind the text
const ZONE_PLAN = { wide: [3, 4, 3, 2, 2], narrow: [2, 2, 2, 1, 1] }
const ZONE_FADE = 0.08

const between = ([min, max]: [number, number]) => min + Math.random() * (max - min)

type FishSchool = {
  x: number
  y: number
  dir: 1 | -1
  speed: number
  size: number
  // 0 = close to the glass, 1 = far off in the blue
  depth: number
  zone: number
  species: Species
  members: { dx: number; dy: number; t: number; pace: number }[]
}

function makeSchool(
  width: number,
  height: number,
  offscreen: boolean,
  zoneIndex: number,
): FishSchool {
  const zone = ZONES[zoneIndex]
  const species = zone.pick()
  const dir = Math.random() < 0.5 ? 1 : -1
  // Big fish keep closer, so they read as big rather than far away
  const depth = Math.random() * (zoneIndex >= 2 ? 0.45 : 0.75)
  const size = between(zone.size) * (1.2 - depth * 0.55)
  const count =
    species === SPECIES.grouper ? 1 : Math.round(between(zone.count))
  const spread = 50 + size * 5
  // Groupers hang about; tuna and trevally cruise
  const speed =
    species === SPECIES.grouper ? between([10, 16]) : between(zone.speed)

  return {
    x: offscreen
      ? dir === 1
        ? -size * 4 - 120 - Math.random() * width * 0.5
        : width + size * 4 + 120 + Math.random() * width * 0.5
      : Math.random() * width,
    y: height * (0.15 + Math.random() * 0.7),
    dir,
    speed: speed * (1.1 - depth * 0.4),
    size,
    depth,
    zone: zoneIndex,
    species,
    members: Array.from({ length: count }, () => ({
      dx: count === 1 ? 0 : (Math.random() - 0.5) * spread * 1.6,
      dy: count === 1 ? 0 : (Math.random() - 0.5) * spread * 0.55,
      t: Math.random() * 100,
      pace: 0.85 + Math.random() * 0.3,
    })),
  }
}

// How much of a zone's fish show at this depth (soft at its edges)
function zoneShare(zone: Zone, progress: number) {
  const rise = clamp((progress - zone.from + ZONE_FADE) / (ZONE_FADE * 2), 0, 1)
  const fall = clamp((zone.to - progress + ZONE_FADE) / (ZONE_FADE * 2), 0, 1)
  return Math.min(rise, fall)
}

const SAND: RGB = [150, 138, 104]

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

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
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
    let crabs: Crab[] = []
    let octopus: Octopus | null = null
    let lastTime = performance.now()
    let depth = -1
    let drawnOnce = false
    // 0..1: how far the seabed has risen at the foot of the page
    let seabed = 0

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
      const plan = width < 700 ? ZONE_PLAN.narrow : ZONE_PLAN.wide
      schools = plan.flatMap((count, zone) =>
        Array.from({ length: count }, () =>
          makeSchool(width, height, false, zone),
        ),
      )
      shark = makeShark(width, height, 1.5)
      crabs = Array.from({ length: width < 700 ? 1 : 2 }, () =>
        makeCrab(width),
      )
      octopus = makeOctopus(width)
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

      // Sea life stays under the water. A page whose top is above the
      // surface (the home hero: sky and city, then the waterline) marks it
      // with data-sea-surface; nothing swims or drifts above its bottom edge
      const surface = document
        .querySelector('[data-sea-surface]')
        ?.getBoundingClientRect().bottom
      const underwaterTop = surface && surface > 0 ? Math.min(surface, height) : 0
      context.save()
      if (underwaterTop > 0) {
        context.beginPath()
        context.rect(0, underwaterTop, width, height - underwaterTop)
        context.clip()
      }

      // Fish by depth: each school shows only around its own zone
      const water = colorAt(progress)
      const shares = ZONES.map((zone) => zoneShare(zone, progress))
      // Deeper water is darker: a rim of light keeps the big fish visible
      const rim = clamp((progress - 0.3) * 1.2, 0, 0.6)
      for (let index = 0; index < schools.length; index += 1) {
        const school = schools[index]
        school.x += school.dir * school.speed * dt * motion
        school.y -= velocity * 0.35
        if (school.y < -80) school.y += height + 160
        if (school.y > height + 80) school.y -= height + 160
        const margin = school.size * 4 + 160
        if (
          (school.dir === 1 && school.x > width + margin) ||
          (school.dir === -1 && school.x < -margin)
        ) {
          schools[index] = makeSchool(width, height, true, school.zone)
          continue
        }
        const share = shares[school.zone]
        if (share <= 0.01) continue
        // Deeper zones: the water is already dark, so fade less into it
        const haze = (0.12 + school.depth * 0.55) * (school.zone === 0 ? 0.6 : 0.45)
        const alpha = share * (0.95 - school.depth * 0.4)
        // Big fish beat their tails slower
        const beat =
          (2.4 + school.speed / 14) * Math.PI * 2 * Math.pow(10 / school.size, 0.45)
        const sway = Math.min(2, school.size / 10)
        for (const member of school.members) {
          const t = member.t
          // Each fish keeps its own little rhythm inside the school
          const wander = time * 0.35 * member.pace + t
          const bobSpeed = 1.3 * member.pace / sway
          const bob = Math.sin(time * bobSpeed + t) * 5 * sway * motion
          const climb = Math.cos(time * bobSpeed + t) * 5 * sway * bobSpeed
          const glint = Math.pow(Math.max(0, Math.sin(time * 0.8 + t * 1.7)), 14)
          const fx = school.x + member.dx + Math.sin(wander) * 14 * motion
          const fy =
            school.y + member.dy + bob + Math.cos(wander * 0.8) * 6 * motion
          // Nose up while rising, down while sinking
          const fishPitch = motion
            ? Math.atan2(climb, school.speed + 10) * 0.9
            : 0
          if (school.species.kind === 'angler') {
            drawAngler(
              context,
              fx,
              fy,
              school.size,
              school.dir,
              fishPitch * 0.5,
              time * motion,
              t,
              alpha,
            )
            continue
          }
          drawFish(
            context,
            fx,
            fy,
            school.size * (0.9 + (member.pace - 0.85) * 0.6),
            school.dir,
            fishPitch,
            time * beat * member.pace * motion + t,
            glint * motion,
            school.species,
            water,
            haze,
            alpha,
            rim,
          )
        }
      }

      // Sura swims through every depth now and then, curious about the cursor
      if (shark) {
        if (shark.wait > 0) {
          shark.wait -= dt
        } else {
          shark.x += shark.dir * shark.speed * dt * motion
          shark.baseY -= velocity * 0.15
          const near = hasFinePointer
            ? clamp(1 - Math.abs(targetMouseX - shark.x) / (shark.size * 2.6), 0, 1)
            : 0
          const goalY =
            shark.baseY + (targetMouseY - shark.baseY) * 0.3 * near * motion
          const lastY = shark.y
          shark.y += (goalY - shark.y) * (1 - Math.exp(-dt * 1.1))
          const climb = dt > 0 ? (shark.y - lastY) / dt : 0
          shark.pitch +=
            (clamp(Math.atan2(climb, shark.speed) * 0.8, -0.3, 0.3) -
              shark.pitch) *
            (1 - Math.exp(-dt * 3))
          if (
            (shark.dir === 1 && shark.x > width + shark.size) ||
            (shark.dir === -1 && shark.x < -shark.size)
          ) {
            shark = makeShark(width, height, 6 + Math.random() * 10)
          } else {
            drawShark(context, shark, time * motion, water, 0.95, rim)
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

      // end of the underwater clip
      context.restore()

      // The footer is the seabed: kelp, sand and critters rise into view at
      // the end of every page, and stay up on the deepest stretch of a long one
      const nearBottom = clamp(1 - (maxScroll - scrollY) / (height * 0.55), 0, 1)
      seabed += (nearBottom - seabed) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 3))
      const kelpRise = Math.max(clamp((progress - 0.78) * 4.5, 0, 1), seabed)
      if (kelpRise > 0) {
        const strands = width < 700 ? 9 : 16
        // Sand rises with the kelp; the critters live on it
        const floor = height - 16 + (1 - kelpRise) * 140
        const sand = context.createLinearGradient(0, floor - 14, 0, height)
        // Pale sand in the sunlit shallows, dim grey-brown in the deep
        sand.addColorStop(0, rgba(mix(SAND, water, 0.55), 0.8 * kelpRise))
        sand.addColorStop(1, rgba(mix(SAND, water, 0.85), 0.9 * kelpRise))
        context.fillStyle = sand
        context.beginPath()
        context.moveTo(0, height)
        for (let step = 0; step <= 24; step += 1) {
          const sx = (step / 24) * width
          context.lineTo(sx, floor + Math.sin(step * 1.7) * 5 - 6)
        }
        context.lineTo(width, height)
        context.closePath()
        context.fill()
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

        if (octopus) {
          if (octopus.jet < 0) {
            octopus.nextJet -= dt * motion
            if (octopus.nextJet <= 0) {
              octopus.jet = 0
              octopus.drift = octopus.x > width / 2 ? -1 : 1
            }
          } else {
            octopus.jet += (dt * motion) / 4.5
            octopus.x +=
              octopus.drift *
              octopus.size *
              dt *
              motion *
              (octopus.jet < 0.22 ? 1.6 : 0.4)
            if (octopus.jet >= 1) {
              octopus.jet = -1
              octopus.nextJet = 9 + Math.random() * 9
            }
          }
          octopus.x = clamp(octopus.x, octopus.size * 1.5, width - octopus.size * 1.5)
          // Flushes warm orange when the light comes close, like real skin
          const near = hasFinePointer
            ? clamp(
                1 -
                  Math.hypot(targetMouseX - octopus.x, targetMouseY - floor) /
                    (octopus.size * 5),
                0,
                1,
              )
            : 0.3 + Math.sin(time * 0.4) * 0.3
          octopus.tint += (near - octopus.tint) * (1 - Math.exp(-dt * 3))
          drawOctopus(context, octopus, floor, time * motion, kelpRise)
        }

        for (const crab of crabs) {
          crab.timer -= dt * motion
          if (crab.timer <= 0) {
            crab.moving = !crab.moving
            crab.timer = crab.moving
              ? 1.5 + Math.random() * 3
              : 1 + Math.random() * 2.5
            if (crab.moving && Math.random() < 0.4) crab.dir = crab.dir === 1 ? -1 : 1
          }
          if (crab.moving) {
            crab.x += crab.dir * crab.size * 1.4 * dt * motion
            crab.walk += dt * motion * 9
            if (crab.x < crab.size * 1.5) crab.dir = 1
            if (crab.x > width - crab.size * 1.5) crab.dir = -1
          }
          drawCrab(context, crab.x, floor, crab, time * motion, kelpRise)
        }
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

      // Lights of the deep, on top of the darkness
      if (glows.length) {
        context.save()
        context.globalCompositeOperation = 'lighter'
        for (const glow of glows) {
          const halo = context.createRadialGradient(
            glow.x,
            glow.y,
            0,
            glow.x,
            glow.y,
            glow.r,
          )
          halo.addColorStop(0, rgba(glow.color, glow.a))
          halo.addColorStop(0.35, rgba(glow.color, glow.a * 0.45))
          halo.addColorStop(1, rgba(glow.color, 0))
          context.fillStyle = halo
          context.fillRect(
            glow.x - glow.r,
            glow.y - glow.r,
            glow.r * 2,
            glow.r * 2,
          )
        }
        context.restore()
        glows.length = 0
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
    }
  }, [beam])

  return (
    <canvas
      aria-hidden="true"
      className="deep-sea-background"
      ref={canvasRef}
    />
  )
}
