// Sea creatures shared by the page background and the loading screen
export type RGB = [number, number, number]

// The sea gets its fish by depth, as a real one does: small schooling fish
// near the surface, bigger hunters lower down, the largest in the deep
export type Tail = 'fork' | 'lunate' | 'round'

export type Species = {
  back: RGB
  belly: RGB
  stripe: RGB | null
  tail: RGB
  tailShape: Tail
  // Body thickness from head (first) to the tail stalk (last)
  body: number[]
  slender: number
  spots: boolean
  shiny: boolean
  // Glowing dots along the belly (lanternfish)
  photophores?: boolean
  // Drawn by its own routine instead of the general fish body
  kind?: 'angler'
}

export const SLIM = [0.34, 0.72, 0.93, 1, 0.97, 0.86, 0.68, 0.48, 0.3, 0.16]
export const DEEP_BODIED = [0.4, 0.82, 1, 1, 0.95, 0.82, 0.62, 0.4, 0.22, 0.13]
export const TORPEDO = [0.3, 0.68, 0.92, 1, 1, 0.9, 0.7, 0.44, 0.22, 0.1]
export const STOCKY = [0.5, 0.86, 1, 1, 0.98, 0.92, 0.8, 0.64, 0.46, 0.32]

export const SPECIES = {
  // Ikan sarden
  sardine: {
    back: [38, 78, 104],
    belly: [232, 246, 250],
    stripe: [176, 222, 245],
    tail: [120, 160, 180],
    tailShape: 'fork',
    body: SLIM,
    slender: 0.82,
    spots: false,
    shiny: true,
  },
  // Ikan ekor kuning (yellowtail fusilier)
  fusilier: {
    back: [40, 96, 170],
    belly: [222, 234, 244],
    stripe: [255, 210, 70],
    tail: [255, 200, 60],
    tailShape: 'fork',
    body: SLIM,
    slender: 0.95,
    spots: false,
    shiny: true,
  },
  // Ikan kuwe (trevally): deep silver body, dark forked tail
  trevally: {
    back: [70, 96, 118],
    belly: [214, 226, 234],
    stripe: null,
    tail: [44, 62, 82],
    tailShape: 'fork',
    body: DEEP_BODIED,
    slender: 1.25,
    spots: false,
    shiny: true,
  },
  // Ikan tuna: dark blue torpedo with a sickle tail
  tuna: {
    back: [64, 98, 156],
    belly: [226, 234, 242],
    stripe: [160, 190, 232],
    tail: [70, 104, 160],
    tailShape: 'lunate',
    body: TORPEDO,
    slender: 0.95,
    spots: false,
    shiny: true,
  },
  // Ikan kerapu (grouper): heavy, brown, spotted, rounded tail
  grouper: {
    back: [92, 62, 44],
    belly: [176, 140, 108],
    stripe: null,
    tail: [96, 66, 46],
    tailShape: 'round',
    body: STOCKY,
    slender: 1.15,
    spots: true,
    shiny: false,
  },
  // Ikan lentera (lanternfish): small and dark, rows of blue lights
  lanternfish: {
    back: [22, 30, 46],
    belly: [44, 58, 78],
    stripe: null,
    tail: [26, 36, 54],
    tailShape: 'fork',
    body: SLIM,
    slender: 0.9,
    spots: false,
    shiny: false,
    photophores: true,
  },
  // Ikan sungut ganda (anglerfish): a dark mouth with its own lamp
  angler: {
    back: [30, 24, 22],
    belly: [52, 40, 34],
    stripe: null,
    tail: [36, 28, 24],
    tailShape: 'round',
    body: STOCKY,
    slender: 1,
    spots: false,
    shiny: false,
    kind: 'angler',
  },
} satisfies Record<string, Species>

export const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]

// Spots on a grouper, as fractions along the body and across it
export const SPOTS = [
  [0.22, -0.3], [0.3, 0.25], [0.4, -0.05], [0.48, -0.45], [0.52, 0.4],
  [0.6, 0.05], [0.66, -0.35], [0.72, 0.3], [0.8, -0.1], [0.36, -0.6],
]

// Lights of the deep (lures, photophores) are drawn after the darkness
// layer, so they shine instead of being dimmed with everything else
export type Glow = { x: number; y: number; r: number; color: RGB; a: number }
export const glows: Glow[] = []

// Fish-local point to screen point, for the glow queue
export function toScreen(
  x: number,
  y: number,
  dir: number,
  pitch: number,
  lx: number,
  ly: number,
): [number, number] {
  const c = Math.cos(pitch)
  const s = Math.sin(pitch)
  return [x + dir * (lx * c - ly * s), y + (lx * s + ly * c)]
}

// The anglerfish: a round dark body, a huge jaw full of needle teeth, and a
// stalk on its head ending in a glowing lure
export function drawAngler(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dir: number,
  pitch: number,
  time: number,
  t: number,
  alpha: number,
) {
  const S = size
  const pulse = 0.75 + Math.sin(time * 2.1 + t) * 0.25
  const sway = Math.sin(time * 1.3 + t) * S * 0.12
  const lure: [number, number] = [S * 1.25, -S * 0.95 + sway]
  const finBeat = Math.sin(time * 5 + t)

  context.save()
  context.translate(x, y)
  context.scale(dir, 1)
  context.rotate(pitch)
  context.globalAlpha = alpha

  // Tail fan
  const wag = Math.sin(time * 3.2 + t) * 0.35
  context.fillStyle = 'rgba(40, 30, 26, 0.85)'
  context.beginPath()
  context.moveTo(-S * 0.78, 0)
  context.quadraticCurveTo(
    -S * 1.25,
    -S * 0.55 + wag * S,
    -S * 1.35,
    -S * 0.1 + wag * S * 0.6,
  )
  context.quadraticCurveTo(-S * 1.4, S * 0.3 + wag * S, -S * 0.78, 0)
  context.fill()

  // Body: a heavy round head into a short tail stalk, lit from the lure side
  const lit = context.createRadialGradient(
    lure[0],
    lure[1],
    0,
    lure[0],
    lure[1],
    S * 2.4,
  )
  lit.addColorStop(0, 'rgb(70, 96, 92)')
  lit.addColorStop(0.45, 'rgb(42, 34, 30)')
  lit.addColorStop(1, 'rgb(20, 16, 15)')
  context.fillStyle = lit
  context.beginPath()
  context.moveTo(S * 0.72, -S * 0.12)
  context.quadraticCurveTo(S * 0.55, -S * 0.78, -S * 0.1, -S * 0.72)
  context.quadraticCurveTo(-S * 0.65, -S * 0.6, -S * 0.82, -S * 0.08)
  context.lineTo(-S * 0.82, S * 0.08)
  context.quadraticCurveTo(-S * 0.55, S * 0.66, S * 0.1, S * 0.7)
  // Lower jaw juts out past the upper one
  context.quadraticCurveTo(S * 0.75, S * 0.62, S * 0.95, S * 0.18)
  context.lineTo(S * 0.38, S * 0.08)
  context.closePath()
  context.fill()

  // Inside of the mouth
  context.fillStyle = 'rgba(8, 4, 6, 0.95)'
  context.beginPath()
  context.moveTo(S * 0.72, -S * 0.12)
  context.quadraticCurveTo(S * 0.5, -S * 0.02, S * 0.38, S * 0.08)
  context.lineTo(S * 0.95, S * 0.18)
  context.quadraticCurveTo(S * 0.85, S * 0.02, S * 0.72, -S * 0.12)
  context.fill()

  // Needle teeth, faintly lit
  context.fillStyle = 'rgba(225, 240, 236, 0.85)'
  for (let i = 0; i < 6; i += 1) {
    const u = i / 5
    const ux = S * (0.72 - u * 0.3)
    const uy = -S * 0.12 + u * S * 0.17
    context.beginPath()
    context.moveTo(ux - S * 0.025, uy)
    context.lineTo(ux + S * 0.025, uy)
    context.lineTo(ux + S * 0.01, uy + S * (0.12 + (i % 2) * 0.05))
    context.fill()
    const lx = S * (0.92 - u * 0.5)
    const ly = S * (0.17 - u * 0.08)
    context.beginPath()
    context.moveTo(lx - S * 0.025, ly)
    context.lineTo(lx + S * 0.025, ly)
    context.lineTo(lx - S * 0.01, ly - S * (0.13 + (i % 2) * 0.05))
    context.fill()
  }

  // Pectoral fin, fanning slowly
  context.fillStyle = 'rgba(54, 42, 36, 0.8)'
  context.beginPath()
  context.moveTo(-S * 0.1, S * 0.2)
  context.quadraticCurveTo(
    -S * 0.45,
    S * (0.35 + finBeat * 0.12),
    -S * 0.35,
    S * (0.6 + finBeat * 0.1),
  )
  context.quadraticCurveTo(-S * 0.15, S * 0.45, -S * 0.1, S * 0.2)
  context.fill()

  // Small pale eye
  context.fillStyle = 'rgba(190, 215, 210, 0.75)'
  context.beginPath()
  context.arc(S * 0.35, -S * 0.36, S * 0.07, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = 'rgba(10, 10, 12, 0.9)'
  context.beginPath()
  context.arc(S * 0.36, -S * 0.36, S * 0.035, 0, Math.PI * 2)
  context.fill()

  // The stalk (illicium) arching forward from the forehead
  context.strokeStyle = 'rgba(120, 110, 100, 0.8)'
  context.lineWidth = Math.max(1, S * 0.04)
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(S * 0.15, -S * 0.68)
  context.quadraticCurveTo(S * 0.5, -S * 1.45, lure[0], lure[1])
  context.stroke()

  context.restore()

  const [gx, gy] = toScreen(x, y, dir, pitch, lure[0], lure[1])
  glows.push({
    x: gx,
    y: gy,
    r: S * 2.3,
    color: [120, 255, 225],
    a: 0.55 * pulse * alpha,
  })
  glows.push({ x: gx, y: gy, r: S * 0.16, color: [220, 255, 245], a: 0.95 * alpha })
}

// A fish that swims with its whole body: a wave runs from head to tail,
// growing towards the tail, and the tail beats faster the faster it swims
export function drawFish(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dir: number,
  pitch: number,
  phase: number,
  glint: number,
  species: Species,
  water: RGB,
  haze: number,
  alpha: number,
  rim: number,
) {
  const body = species.body
  const length = size * 2.6
  const half = size * 0.42 * species.slender
  // Stocky fish bend less
  const amp = size * (species.tailShape === 'round' ? 0.14 : 0.22)
  const n = body.length
  const spine: [number, number][] = []
  const top: [number, number][] = []
  const bottom: [number, number][] = []

  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1)
    const sx = length * (0.5 - u * 0.86)
    const sy = amp * u * u * Math.sin(phase - u * 4.2)
    const h = half * body[i]
    spine.push([sx, sy])
    top.push([sx, sy - h])
    bottom.push([sx, sy + h * 0.92])
  }

  // Through water, far fish lose colour and contrast
  const back = mix(species.back, water, haze)
  const belly = mix(species.belly, water, haze * 0.85)
  const tailColor = mix(species.tail, water, haze)
  const detailed = size > 6 && haze < 0.6

  context.save()
  context.translate(x, y)
  context.scale(dir, 1)
  context.rotate(pitch)
  context.globalAlpha = alpha

  // Tail, set at the angle the body ends with
  const [tx, ty] = spine[n - 1]
  const [px, py] = spine[n - 2]
  const angle = Math.atan2(ty - py, tx - px)
  const at = (turn: number, reach: number): [number, number] => [
    tx + Math.cos(angle + turn) * reach,
    ty + Math.sin(angle + turn) * reach,
  ]
  // Fins are thin: a little see-through, fading to the tips
  const tailLength = size * (species.tailShape === 'lunate' ? 0.95 : 0.8)
  const tailShade = context.createLinearGradient(tx, 0, tx - tailLength, 0)
  tailShade.addColorStop(0, rgba(tailColor, 0.88))
  tailShade.addColorStop(1, rgba(tailColor, 0.5))
  context.fillStyle = tailShade
  context.beginPath()
  context.moveTo(tx, ty)
  if (species.tailShape === 'round') {
    const [ax, ay] = at(-0.7, tailLength * 0.75)
    const [bx, by] = at(0.7, tailLength * 0.75)
    const [cx, cy] = at(0, tailLength * 1.05)
    context.lineTo(ax, ay)
    context.quadraticCurveTo(cx, cy - (by - ay) * 0.1, bx, by)
  } else if (species.tailShape === 'lunate') {
    // A thin crescent, like a sickle
    const [ax, ay] = at(-0.95, tailLength)
    const [bx, by] = at(0.95, tailLength)
    const [mx, my] = at(0, tailLength * 0.32)
    context.quadraticCurveTo(...at(-0.35, tailLength * 0.55), ax, ay)
    context.quadraticCurveTo(...at(-0.2, tailLength * 0.5), mx, my)
    context.quadraticCurveTo(...at(0.2, tailLength * 0.5), bx, by)
    context.quadraticCurveTo(...at(0.35, tailLength * 0.55), tx, ty)
  } else {
    context.lineTo(...at(-0.55, tailLength))
    context.lineTo(...at(0, tailLength * 0.45))
    context.lineTo(...at(0.55, tailLength))
  }
  context.closePath()
  context.fill()

  if (detailed) {
    // Dorsal and pelvic fins, riding the body's wave
    const [dx, dy] = top[4]
    context.fillStyle = rgba(back, 0.85)
    context.beginPath()
    context.moveTo(top[3][0], top[3][1])
    context.lineTo(dx - size * 0.35, dy - half * 0.75)
    context.lineTo(top[6][0], top[6][1])
    context.closePath()
    context.fill()
    context.fillStyle = rgba(belly, 0.6)
    context.beginPath()
    context.moveTo(bottom[5][0], bottom[5][1])
    context.lineTo(bottom[6][0] - size * 0.25, bottom[6][1] + half * 0.45)
    context.lineTo(bottom[7][0], bottom[7][1])
    context.closePath()
    context.fill()
  }

  // Body: rounded nose, smooth curves along the back and the belly
  const shade = context.createLinearGradient(0, -half, 0, half)
  shade.addColorStop(0, rgba(back))
  shade.addColorStop(0.45, rgba(mix(back, belly, 0.55)))
  shade.addColorStop(0.62, rgba(belly))
  shade.addColorStop(1, rgba(mix(belly, back, 0.25)))
  context.fillStyle = shade
  context.beginPath()
  const [nx, ny] = spine[0]
  context.moveTo(nx + size * 0.12, ny)
  context.quadraticCurveTo(nx + size * 0.08, top[0][1], top[1][0], top[1][1])
  for (let i = 1; i < n - 1; i += 1) {
    const mx = (top[i][0] + top[i + 1][0]) / 2
    const my = (top[i][1] + top[i + 1][1]) / 2
    context.quadraticCurveTo(top[i][0], top[i][1], mx, my)
  }
  context.lineTo(top[n - 1][0], top[n - 1][1])
  context.lineTo(bottom[n - 1][0], bottom[n - 1][1])
  for (let i = n - 2; i > 0; i -= 1) {
    const mx = (bottom[i][0] + bottom[i + 1][0]) / 2
    const my = (bottom[i][1] + bottom[i + 1][1]) / 2
    context.quadraticCurveTo(bottom[i + 1][0], bottom[i + 1][1], mx, my)
  }
  context.quadraticCurveTo(nx + size * 0.08, bottom[0][1], nx + size * 0.12, ny)
  context.closePath()
  context.fill()

  if (species.photophores) {
    // Two rows of lights along the belly; they flicker in turn
    for (let i = 2; i < n - 1; i += 1) {
      const [sx, sy] = spine[i]
      const by = bottom[i][1]
      for (const f of [0.55, 0.85]) {
        const [gx, gy] = toScreen(x, y, dir, pitch, sx, sy + (by - sy) * f)
        const flicker = 0.6 + Math.sin(phase * 0.3 + i * 1.7 + f * 5) * 0.4
        glows.push({
          x: gx,
          y: gy,
          r: Math.max(1.2, size * 0.12),
          color: [110, 210, 255],
          a: 0.9 * flicker * alpha,
        })
      }
    }
  }

  if (detailed && species.spots) {
    context.save()
    context.clip()
    context.fillStyle = rgba(mix([40, 24, 16], water, haze), 0.55)
    for (const [u, v] of SPOTS) {
      const index = Math.min(n - 1, Math.round(u * (n - 1)))
      const [sx, sy] = spine[index]
      context.beginPath()
      context.arc(sx, sy + v * half, Math.max(0.8, size * 0.07), 0, Math.PI * 2)
      context.fill()
    }
    context.restore()
  }

  // Light from above along the back keeps deep fish readable on dark water
  if (rim > 0.02) {
    context.strokeStyle = `rgba(170, 225, 255, ${rim})`
    context.lineWidth = Math.max(0.8, size * 0.05)
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(top[1][0], top[1][1] + 0.5)
    for (let i = 2; i < n - 1; i += 1) context.lineTo(top[i][0], top[i][1] + 0.5)
    context.stroke()
  }

  if (detailed) {
    if (species.stripe) {
      // Lateral stripe along the flank
      context.strokeStyle = rgba(mix(species.stripe, water, haze), 0.75)
      context.lineWidth = Math.max(0.8, half * 0.2)
      context.lineCap = 'round'
      context.beginPath()
      context.moveTo(spine[1][0], spine[1][1] - half * 0.12)
      for (let i = 2; i < n - 1; i += 1) {
        context.lineTo(spine[i][0], spine[i][1] - half * 0.12)
      }
      context.stroke()
    }

    // Gill line and eye
    context.strokeStyle = rgba(back, 0.5)
    context.lineWidth = Math.max(0.7, size * 0.03)
    context.beginPath()
    context.moveTo(top[1][0] - size * 0.05, top[1][1] + half * 0.3)
    context.quadraticCurveTo(
      spine[1][0] - size * 0.18,
      spine[1][1],
      bottom[1][0] - size * 0.05,
      bottom[1][1] - half * 0.3,
    )
    context.stroke()
    const eyeR = Math.max(0.9, size * 0.1)
    const ex = nx - size * 0.2
    const ey = ny - half * 0.18
    context.fillStyle = 'rgba(8, 16, 28, 0.9)'
    context.beginPath()
    context.arc(ex, ey, eyeR, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = 'rgba(255, 255, 255, 0.85)'
    context.beginPath()
    context.arc(ex + eyeR * 0.35, ey - eyeR * 0.35, eyeR * 0.35, 0, Math.PI * 2)
    context.fill()
  }

  // Scales catching the light as the fish turns: a thin sheen on the flank
  if (species.shiny && glint > 0.02) {
    const [gx, gy] = spine[3]
    const sheen = context.createRadialGradient(gx, gy, 0, gx, gy, length * 0.3)
    sheen.addColorStop(0, `rgba(235, 250, 255, ${glint * 0.35 * (1 - haze)})`)
    sheen.addColorStop(1, 'rgba(235, 250, 255, 0)')
    context.globalCompositeOperation = 'lighter'
    context.fillStyle = sheen
    context.beginPath()
    context.ellipse(gx, gy - half * 0.1, length * 0.3, half * 0.32, 0, 0, Math.PI * 2)
    context.fill()
  }

  context.restore()
}

export type Shark = {
  x: number
  y: number
  baseY: number
  dir: 1 | -1
  speed: number
  size: number
  t: number
  // Seconds before Sura swims in again: a rare guest, not a fixture
  wait: number
  pitch: number
}

export const PLANKTON = ['#4dffd2', '#ff8fc0', '#a98bff', '#ffb347', '#7ad3ff']

export function makeShark(width: number, height: number, wait = 0): Shark {
  const dir = Math.random() < 0.5 ? 1 : -1
  const size = Math.max(130, Math.min(300, width * 0.19))
  const y = height * (0.28 + Math.random() * 0.4)

  return {
    x: dir === 1 ? -size : width + size,
    y,
    baseY: y,
    dir,
    speed: 38 + Math.random() * 14,
    size,
    t: Math.random() * 6,
    wait,
    pitch: 0,
  }
}

// Draws a path given in body units: two numbers are a line, four a curve
export function trace(
  context: CanvasRenderingContext2D,
  points: number[][],
  s: number,
  bend: (x: number, y: number) => [number, number],
) {
  context.beginPath()
  points.forEach((point, index) => {
    const [x, y] = bend(point[point.length - 2] * s, point[point.length - 1] * s)
    if (point.length === 4) {
      const [cx, cy] = bend(point[0] * s, point[1] * s)
      context.quadraticCurveTo(cx, cy, x, y)
    } else if (index === 0) {
      context.moveTo(x, y)
    } else {
      context.lineTo(x, y)
    }
  })
  context.closePath()
}

export const SHARK_BACK: RGB = [58, 84, 110]
export const SHARK_FLANK: RGB = [104, 132, 154]
export const SHARK_BELLY: RGB = [224, 232, 238]

// Sura, the shark of the Suro-Boyo legend: grey back, white belly,
// tall first dorsal fin and a crescent tail with a longer upper lobe
export function drawShark(
  context: CanvasRenderingContext2D,
  shark: Shark,
  time: number,
  water: RGB,
  alpha: number,
  rim: number,
) {
  const s = shark.size
  const beat = Math.sin(time * 2.3 + shark.t)
  // The swim wave grows toward the tail; the head stays steady
  const bend = (x: number, y: number): [number, number] => {
    const k = clamp((-x / s - 0.05) / 0.75, 0, 1)
    return [x, y + beat * s * 0.12 * k * k]
  }
  const still = (x: number, y: number): [number, number] => [x, y]
  const haze = 0.2
  const back = mix(SHARK_BACK, water, haze)
  const flank = mix(SHARK_FLANK, water, haze)
  const belly = mix(SHARK_BELLY, water, haze)

  context.save()
  context.translate(shark.x, shark.y + Math.sin(time * 0.6 + shark.t) * 8)
  context.scale(shark.dir, 1)
  context.rotate(shark.pitch)
  context.globalAlpha = alpha
  context.lineJoin = 'round'
  context.lineCap = 'round'

  // Fins behind the body share the back colour
  context.fillStyle = rgba(back)
  trace(context, [[0.14, -0.14], [0.08, -0.3, -0.03, -0.42], [-0.01, -0.26, -0.15, -0.12]], s, bend)
  context.fill()
  trace(context, [[-0.41, -0.07], [-0.47, -0.14], [-0.5, -0.05]], s, bend)
  context.fill()
  context.fillStyle = rgba(flank)
  trace(context, [[-0.39, 0.07], [-0.46, 0.13], [-0.5, 0.05]], s, bend)
  context.fill()
  trace(context, [[-0.14, 0.1], [-0.24, 0.18], [-0.27, 0.09]], s, bend)
  context.fill()

  // Body and crescent tail in one outline, shaded dark above, pale below
  const shade = context.createLinearGradient(0, -s * 0.16, 0, s * 0.13)
  shade.addColorStop(0, rgba(back))
  shade.addColorStop(0.42, rgba(flank))
  shade.addColorStop(0.6, rgba(mix(flank, belly, 0.55)))
  shade.addColorStop(0.72, rgba(belly))
  shade.addColorStop(1, rgba(belly))
  context.fillStyle = shade
  const outline = [
    [0.66, 0.02],
    [0.6, -0.1, 0.42, -0.13],
    [0.2, -0.16, 0.06, -0.155],
    [-0.25, -0.12, -0.5, -0.045],
    [-0.6, -0.03],
    [-0.84, -0.32],
    [-0.75, -0.09, -0.68, 0],
    [-0.79, 0.17],
    [-0.66, 0.06, -0.58, 0.035],
    [-0.4, 0.07, -0.1, 0.11],
    [0.3, 0.13, 0.52, 0.08],
    [0.64, 0.06, 0.66, 0.02],
  ]
  trace(context, outline, s, bend)
  context.fill()

  // Light from above catches the back in the dark water
  if (rim > 0.02) {
    context.strokeStyle = `rgba(170, 220, 255, ${rim * 0.8})`
    context.lineWidth = s * 0.008
    context.beginPath()
    const [ax, ay] = bend(0.6 * s, -0.1 * s)
    context.moveTo(ax, ay)
    const [bx, by] = bend(0.42 * s, -0.13 * s)
    context.lineTo(bx, by)
    const [cx, cy] = bend(0.2 * s, -0.16 * s)
    const [dx, dy] = bend(0.06 * s, -0.155 * s)
    context.quadraticCurveTo(cx, cy, dx, dy)
    const [ex, ey] = bend(-0.25 * s, -0.12 * s)
    const [fx, fy] = bend(-0.5 * s, -0.045 * s)
    context.quadraticCurveTo(ex, ey, fx, fy)
    context.stroke()
  }

  // Gill slits, mouth and eye
  context.strokeStyle = 'rgba(16, 28, 40, 0.35)'
  context.lineWidth = Math.max(1, s * 0.006)
  for (let slit = 0; slit < 5; slit += 1) {
    const gx = (0.31 - slit * 0.028) * s
    context.beginPath()
    context.moveTo(gx, -0.065 * s)
    context.quadraticCurveTo(gx - 0.012 * s, 0, gx, 0.055 * s)
    context.stroke()
  }
  context.beginPath()
  context.moveTo(0.58 * s, 0.052 * s)
  context.quadraticCurveTo(0.5 * s, 0.078 * s, 0.43 * s, 0.07 * s)
  context.stroke()
  context.fillStyle = 'rgb(8, 12, 18)'
  context.beginPath()
  context.arc(0.5 * s, -0.045 * s, s * 0.017, 0, 7)
  context.fill()
  context.fillStyle = 'rgba(255, 255, 255, 0.7)'
  context.beginPath()
  context.arc(0.505 * s, -0.05 * s, s * 0.005, 0, 7)
  context.fill()

  // Pectoral fin on the near side, gently sculling
  const flap = Math.sin(time * 1.1 + shark.t) * 0.03
  context.fillStyle = rgba(mix(back, flank, 0.4))
  trace(context, [[0.25, 0.06], [0.12, 0.2, 0.0, 0.31 + flap], [0.1, 0.16, 0.08, 0.09]], s, still)
  context.fill()

  context.restore()
}

// The seabed: crabs scuttle sideways and an octopus lounges, then jets up
export type Crab = {
  x: number
  dir: 1 | -1
  size: number
  walk: number
  timer: number
  moving: boolean
  t: number
}

export type Octopus = {
  x: number
  size: number
  t: number
  // -1 while resting, 0..1 through a jet up and the slow sink back
  jet: number
  nextJet: number
  drift: 1 | -1
  tint: number
}

export function makeCrab(width: number): Crab {
  return {
    x: width * (0.08 + Math.random() * 0.84),
    dir: Math.random() < 0.5 ? 1 : -1,
    size: width < 700 ? 20 : 32,
    walk: Math.random() * 6,
    timer: 1 + Math.random() * 3,
    moving: Math.random() < 0.5,
    t: Math.random() * 6,
  }
}

export function makeOctopus(width: number): Octopus {
  return {
    x: width * (width < 700 ? 0.5 : 0.6),
    size: width < 700 ? 30 : 44,
    t: Math.random() * 6,
    jet: -1,
    nextJet: 6 + Math.random() * 6,
    drift: -1,
    tint: 0,
  }
}

export function drawCrab(
  context: CanvasRenderingContext2D,
  x: number,
  floor: number,
  crab: Crab,
  time: number,
  alpha: number,
) {
  const S = crab.size
  const shell: RGB = [200, 86, 52]
  const dark: RGB = [118, 42, 28]

  context.save()
  context.translate(x, floor - S * 0.55)
  context.globalAlpha = alpha
  context.lineCap = 'round'
  context.lineJoin = 'round'

  // Four walking legs a side, lifted in turn
  context.strokeStyle = rgba(dark)
  context.lineWidth = S * 0.09
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 4; leg += 1) {
      const phase = crab.walk + leg * 1.6 + (side > 0 ? Math.PI : 0)
      const lift = crab.moving ? Math.max(0, Math.sin(phase)) * S * 0.14 : 0
      context.beginPath()
      context.moveTo(side * S * (0.42 - leg * 0.05), S * (0.02 + leg * 0.07))
      context.lineTo(
        side * S * (0.76 + leg * 0.05),
        -S * (0.14 - leg * 0.06) - lift,
      )
      context.lineTo(side * S * (0.9 + leg * 0.1), S * 0.55 - lift)
      context.stroke()
    }
  }

  // Claws raised in front, snipping now and then
  const snip = crab.moving
    ? 0.18
    : 0.22 + Math.max(0, Math.sin(time * 4 + crab.t)) * 0.35
  for (const side of [-1, 1]) {
    context.strokeStyle = rgba(dark)
    context.lineWidth = S * 0.12
    context.beginPath()
    context.moveTo(side * S * 0.3, -S * 0.1)
    context.lineTo(side * S * 0.64, -S * 0.4)
    context.lineTo(side * S * 0.5, -S * 0.64)
    context.stroke()
    context.save()
    context.translate(side * S * 0.5, -S * 0.66)
    context.rotate(side > 0 ? -2.3 : -0.84)
    context.fillStyle = rgba(shell)
    context.beginPath()
    context.ellipse(0, 0, S * 0.19, S * 0.12, 0, 0, 7)
    context.fill()
    context.strokeStyle = rgba(mix(shell, dark, 0.3))
    context.lineWidth = S * 0.08
    for (const finger of [-snip, snip * 0.35]) {
      context.beginPath()
      context.moveTo(S * 0.12, 0)
      context.lineTo(
        S * 0.12 + Math.cos(finger) * S * 0.22,
        Math.sin(finger) * S * 0.22,
      )
      context.stroke()
    }
    context.restore()
  }

  // Eyes on stalks
  context.strokeStyle = rgba(dark)
  context.lineWidth = S * 0.06
  for (const side of [-1, 1]) {
    context.beginPath()
    context.moveTo(side * S * 0.12, -S * 0.28)
    context.lineTo(side * S * 0.17, -S * 0.47)
    context.stroke()
    context.fillStyle = 'rgb(10, 10, 12)'
    context.beginPath()
    context.arc(side * S * 0.17, -S * 0.5, S * 0.065, 0, 7)
    context.fill()
  }

  // Wide shell, lit from above
  const lit = context.createRadialGradient(
    -S * 0.15,
    -S * 0.18,
    0,
    0,
    0,
    S * 0.62,
  )
  lit.addColorStop(0, 'rgb(240, 140, 92)')
  lit.addColorStop(0.55, rgba(shell))
  lit.addColorStop(1, rgba(dark))
  context.fillStyle = lit
  context.beginPath()
  context.moveTo(-S * 0.56, -S * 0.02)
  context.quadraticCurveTo(-S * 0.5, -S * 0.36, 0, -S * 0.38)
  context.quadraticCurveTo(S * 0.5, -S * 0.36, S * 0.56, -S * 0.02)
  context.quadraticCurveTo(S * 0.4, S * 0.3, 0, S * 0.3)
  context.quadraticCurveTo(-S * 0.4, S * 0.3, -S * 0.56, -S * 0.02)
  context.fill()
  context.fillStyle = 'rgba(110, 36, 22, 0.45)'
  for (const [sx, sy] of [[-0.22, -0.12], [0.2, -0.16], [0.02, 0.06], [-0.3, 0.08], [0.32, 0.04]]) {
    context.beginPath()
    context.arc(sx * S, sy * S, S * 0.04, 0, 7)
    context.fill()
  }

  context.restore()
}

export const OCTOPUS_DULL: RGB = [96, 62, 78]
export const OCTOPUS_BRIGHT: RGB = [236, 108, 66]

export function drawOctopus(
  context: CanvasRenderingContext2D,
  octopus: Octopus,
  floor: number,
  time: number,
  alpha: number,
) {
  const S = octopus.size
  const jet = octopus.jet
  const rise = 0.22
  const lift =
    jet < 0
      ? 0
      : jet < rise
        ? S * 1.9 * Math.sin((jet / rise) * Math.PI * 0.5)
        : S * 1.9 * (1 - Math.pow((jet - rise) / (1 - rise), 1.6))
  // Arms trail straight down while swimming, splay out at rest
  const trail = jet < 0 ? 0 : jet < rise ? 1 : 1 - (jet - rise) / (1 - rise)
  const squeeze = jet >= 0 && jet < rise ? Math.sin((jet / rise) * Math.PI) : 0
  const breathe = 1 + Math.sin(time * 1.2 + octopus.t) * 0.04
  const color = mix(OCTOPUS_DULL, OCTOPUS_BRIGHT, octopus.tint)
  const cx = octopus.x
  const headY = floor - S * 0.78 - lift

  context.save()
  context.globalAlpha = alpha
  context.lineCap = 'round'

  // Eight arms, rippling, tips curling up where they rest on the sand
  for (let arm = 0; arm < 8; arm += 1) {
    const spread = Math.PI * (0.94 - (arm / 7) * 0.88)
    const side = Math.cos(spread) < 0 ? -1 : 1
    const base = Math.PI / 2 + (spread - Math.PI / 2) * (1 - trail * 0.78)
    let px = cx + (arm / 7 - 0.5) * S * 0.5
    let py = headY + S * 0.32
    for (let step = 1; step <= 10; step += 1) {
      const u = step / 10
      const angle =
        base +
        Math.sin(time * 1.7 + arm * 1.3 - u * 4) * 0.42 * u -
        side * (1 - trail) * 1.5 * u * u
      const nx = px + Math.cos(angle) * S * 0.14
      const ny = Math.min(floor - 2, py + Math.sin(angle) * S * 0.14)
      context.strokeStyle = rgba(mix(color, [30, 16, 24], arm % 2 ? 0.18 : 0))
      context.lineWidth = Math.max(1, S * 0.17 * (1 - u * 0.85))
      context.beginPath()
      context.moveTo(px, py)
      context.lineTo(nx, ny)
      context.stroke()
      if (step % 2 === 0 && step < 9) {
        context.fillStyle = 'rgba(255, 214, 196, 0.45)'
        context.beginPath()
        context.arc(nx, ny + S * 0.03, S * 0.025 * (1 - u * 0.6), 0, 7)
        context.fill()
      }
      px = nx
      py = ny
    }
  }

  // Head: a soft bulb leaning back, longer while it squeezes to jet
  const rx = S * 0.36 * breathe * (1 - squeeze * 0.18)
  const ry = S * 0.48 * breathe * (1 + squeeze * 0.3)
  const lit = context.createRadialGradient(
    cx - rx * 0.4,
    headY - ry * 0.7,
    0,
    cx,
    headY - ry * 0.2,
    ry * 1.4,
  )
  lit.addColorStop(0, rgba(mix(color, [255, 230, 210], 0.35)))
  lit.addColorStop(0.5, rgba(color))
  lit.addColorStop(1, rgba(mix(color, [20, 10, 18], 0.5)))
  context.fillStyle = lit
  context.beginPath()
  context.ellipse(cx + S * 0.06, headY - ry * 0.35, rx, ry, 0.22, 0, 7)
  context.fill()
  context.beginPath()
  context.ellipse(cx, headY + S * 0.18, S * 0.32, S * 0.2, 0, 0, 7)
  context.fill()
  context.fillStyle = rgba(mix(color, [30, 14, 22], 0.4), 0.6)
  for (const [sx, sy] of [[-0.1, -0.5], [0.14, -0.66], [0.2, -0.3], [-0.04, -0.82]]) {
    context.beginPath()
    context.arc(cx + sx * S, headY + sy * ry, S * 0.04, 0, 7)
    context.fill()
  }

  // Eyes with the octopus's sideways slit pupil
  for (const side of [-1, 1]) {
    const ex = cx + side * S * 0.2
    const ey = headY + S * 0.12
    context.fillStyle = 'rgb(240, 214, 140)'
    context.beginPath()
    context.arc(ex, ey, S * 0.085, 0, 7)
    context.fill()
    context.fillStyle = 'rgb(14, 10, 12)'
    context.fillRect(ex - S * 0.06, ey - S * 0.018, S * 0.12, S * 0.036)
  }

  context.restore()
}
export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))
export const rgba = (color: RGB, alpha = 1) =>
  `rgba(${color[0]},${color[1]},${color[2]},${alpha})`
