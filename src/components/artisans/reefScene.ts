// "Pasar Bawah Laut": the artisans' stalls stand in a ring around a sandy
// plaza on the seabed. The camera stands inside the ring and turns from stall
// to stall, so only the stall in front and its neighbours are ever in view.
//
// Everything is built from a handful of low-poly shapes and canvas textures
// (no model files), lit with cheap Lambert materials, no shadows, a capped
// pixel ratio and frustum culling, so it stays smooth on ordinary phones.
// This module is only imported on the Pengrajin page.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three'
import type { ShopTheme } from './shopThemes'
import { drawFish, SPECIES, type Species } from '../sea/seaLife'
import { buildEmblem, type EmblemContext } from './props/emblems'
import { buildDecorations } from './props/decorations'

export type ReefStall = {
  id: string
  logo: string
  tint: string
  closed: boolean
  theme?: ShopTheme
}

export type ReefQuality = 'high' | 'low'
export type ReefViewMode = 'focus' | 'overview'

export type ReefOptions = {
  stalls: ReefStall[]
  quality: ReefQuality
  reducedMotion: boolean
  initialIndex: number
  initialViewMode: ReefViewMode
  // floating name tag that follows the stall in front
  label: HTMLElement | null
  onFocusChange: (index: number) => void
  onOpen: (id: string) => void
  onViewModeChange: (mode: ReefViewMode) => void
  onReady: () => void
}

export type ReefController = {
  focus: (index: number) => void
  setVisible: (visibleIds: Set<string> | null) => void
  setViewMode: (mode: ReefViewMode) => void
  // Stop drawing while something covers the whole scene (a store is open)
  setPaused: (paused: boolean) => void
  dispose: () => void
}

const TAU = Math.PI * 2
const FOG_COLOR = 0x0b4f86

// Small deterministic noise, so the scenery is the same on every visit
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function canvasTexture(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

// The same fish as the page background (seaLife.ts), drawn once into a
// strip of swim frames: the tail wave at evenly spaced points of its beat.
const FISH_FRAMES = 8
const FISH_FRAME_W = 160
const FISH_FRAME_H = 80

function fishSheet(species: Species) {
  return canvasTexture(FISH_FRAME_W * FISH_FRAMES, FISH_FRAME_H, (context) => {
    const size = 44
    for (let frame = 0; frame < FISH_FRAMES; frame += 1) {
      drawFish(
        context,
        FISH_FRAME_W * frame + FISH_FRAME_W * 0.58,
        FISH_FRAME_H / 2,
        size,
        1,
        0,
        (frame / FISH_FRAMES) * Math.PI * 2,
        0.5,
        species,
        [12, 70, 120],
        0,
        1,
        0.18,
      )
    }
  })
}

function glowTexture() {
  return canvasTexture(64, 64, (context) => {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.25, 'rgba(255,236,170,0.6)')
    gradient.addColorStop(1, 'rgba(255,236,170,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 64, 64)
  })
}

function rayTexture() {
  return canvasTexture(32, 256, (context) => {
    const vertical = context.createLinearGradient(0, 0, 0, 256)
    vertical.addColorStop(0, 'rgba(210,255,255,0.95)')
    vertical.addColorStop(1, 'rgba(210,255,255,0)')
    context.fillStyle = vertical
    context.fillRect(0, 0, 32, 256)
    context.globalCompositeOperation = 'destination-in'
    const horizontal = context.createLinearGradient(0, 0, 32, 0)
    horizontal.addColorStop(0, 'rgba(0,0,0,0)')
    horizontal.addColorStop(0.5, 'rgba(0,0,0,1)')
    horizontal.addColorStop(1, 'rgba(0,0,0,0)')
    context.fillStyle = horizontal
    context.fillRect(0, 0, 32, 256)
  })
}

// Dappled sunlight on the sand
function causticTexture() {
  const texture = canvasTexture(256, 256, (context) => {
    context.strokeStyle = 'rgba(200,255,255,0.55)'
    context.lineWidth = 3
    for (let index = 0; index < 34; index += 1) {
      const x = hash(index) * 256
      const y = hash(index + 50) * 256
      const r = 10 + hash(index + 90) * 26
      context.beginPath()
      context.ellipse(
        x,
        y,
        r,
        r * (0.6 + hash(index + 7) * 0.5),
        hash(index + 3) * 3,
        0,
        TAU,
      )
      context.stroke()
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(9, 9)
  return texture
}

// Striped market awning with a scalloped edge, in the category colour
function awningTexture(tint: Color, closed: boolean) {
  return canvasTexture(256, 128, (context) => {
    const main = closed ? '#55626d' : `#${tint.getHexString()}`
    const stripes = 8
    for (let index = 0; index < stripes; index += 1) {
      context.fillStyle = index % 2 ? '#fff7ee' : main
      context.fillRect((index * 256) / stripes, 0, 256 / stripes + 1, 104)
      context.beginPath()
      context.arc(
        ((index + 0.5) * 256) / stripes,
        102,
        256 / stripes / 2,
        0,
        Math.PI,
      )
      context.fill()
    }
  })
}

// Sura, the shark of the Suro-Boyo legend: a far-off silhouette, nose left
function sharkTexture() {
  return canvasTexture(512, 200, (context) => {
    context.fillStyle = 'rgba(4,20,44,1)'
    context.beginPath()
    context.moveTo(20, 104)
    context.quadraticCurveTo(110, 60, 250, 70)
    context.lineTo(290, 8)
    context.lineTo(320, 76)
    context.quadraticCurveTo(400, 84, 430, 96)
    context.lineTo(500, 40)
    context.lineTo(480, 104)
    context.lineTo(500, 168)
    context.lineTo(430, 112)
    context.quadraticCurveTo(380, 130, 300, 132)
    context.lineTo(270, 180)
    context.lineTo(240, 134)
    context.quadraticCurveTo(110, 138, 20, 104)
    context.fill()
  })
}

export function createReefScene(
  container: HTMLElement,
  options: ReefOptions,
): ReefController {
  const { stalls, quality, reducedMotion, label } = options
  const high = quality === 'high'
  const count = stalls.length
  const step = TAU / count
  const radius = Math.max(10, (count * 6) / TAU)

  const renderer = new WebGLRenderer({
    antialias: high,
    alpha: true,
    powerPreference: high ? 'high-performance' : 'low-power',
  })
  // Phones have 2-3x screens: drawing at 1x there looks blurry, so the light
  // scene also starts sharp (up to 2x) and steps down only if it runs slow
  let pixelRatio = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 2)
  renderer.setPixelRatio(pixelRatio)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.className = 'reef__canvas'
  canvas.setAttribute('aria-hidden', 'true')
  container.appendChild(canvas)

  const scene = new Scene()
  scene.fog = new FogExp2(FOG_COLOR, high ? 0.03 : 0.036)

  const camera = new PerspectiveCamera(42, 1, 0.1, 120)
  const framing = { distance: 11.5, height: 3.4, lookX: -2.4, lookY: 1.8 }

  scene.add(new HemisphereLight(0xa8ecff, 0x0b2a4a, 1.7))
  const sun = new DirectionalLight(0xfff4e0, 1.6)
  sun.position.set(-6, 16, 4)
  scene.add(sun)

  let disposed = false
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }
  const propGeometries = new Map<string, BufferGeometry>()
  const propMaterials = new Map<string, Material>()
  const propTextures = new Map<string, CanvasTexture>()
  const makeEmblemContext = (lowQuality: boolean, closed: boolean): EmblemContext => ({
    lowQuality,
    closed,
    geometry: <T extends BufferGeometry>(key: string, create: () => T) => {
      const cacheKey = `${lowQuality ? 'low' : 'high'}:${key}`
      let geometry = propGeometries.get(cacheKey)
      if (!geometry) {
        geometry = track(create())
        propGeometries.set(cacheKey, geometry)
      }
      return geometry as T
    },
    material: <T extends Material>(key: string, create: () => T) => {
      let material = propMaterials.get(key)
      if (!material) {
        material = track(create())
        propMaterials.set(key, material)
      }
      return material as T
    },
    texture: (key, width, height, paint) => {
      let texture = propTextures.get(key)
      if (!texture) {
        texture = canvasTexture(width, height, paint)
        propTextures.set(key, track(texture))
      }
      return texture
    },
  })

  // Everything that turns with the visitor lives in the world group
  const world = new Group()
  scene.add(world)
  const dummy = new Object3D()

  // ---- Seabed -------------------------------------------------------------
  const seabedSize = radius * 6
  const seabedGeometry = track(
    new PlaneGeometry(seabedSize, seabedSize, 56, 56),
  )
  seabedGeometry.rotateX(-Math.PI / 2)
  const seabedPositions = seabedGeometry.attributes.position as BufferAttribute
  const seabedColors = new Float32Array(seabedPositions.count * 3)
  const sand = new Color(0x6fb3b0)
  const deep = new Color(0x245f80)
  const mixed = new Color()
  for (let index = 0; index < seabedPositions.count; index += 1) {
    const x = seabedPositions.getX(index)
    const z = seabedPositions.getZ(index)
    const distance = Math.hypot(x, z)
    const dunes =
      Math.sin(x * 0.3) * 0.3 +
      Math.cos(z * 0.24) * 0.35 +
      (hash(index) - 0.5) * 0.3
    // flat plaza in the middle, the floor rising into hills beyond the stalls
    const rise = Math.max(0, distance - radius - 4) ** 1.25 * 0.16
    seabedPositions.setY(
      index,
      (distance < radius + 2 ? dunes * 0.25 : dunes) + rise - 0.1,
    )
    mixed
      .copy(sand)
      .lerp(
        deep,
        Math.min(1, Math.max(0, (distance - radius * 0.6) / (radius * 1.6))),
      )
    mixed.offsetHSL(0, 0, (hash(index + 5) - 0.5) * 0.05)
    seabedColors.set([mixed.r, mixed.g, mixed.b], index * 3)
  }
  seabedGeometry.setAttribute('color', new BufferAttribute(seabedColors, 3))
  seabedGeometry.computeVertexNormals()
  world.add(
    new Mesh(
      seabedGeometry,
      track(new MeshLambertMaterial({ vertexColors: true, flatShading: true })),
    ),
  )

  // Sunlight dancing on the sand
  let caustics: Mesh | null = null
  let causticMap: Texture | null = null
  if (high) {
    causticMap = track(causticTexture())
    caustics = new Mesh(
      track(new PlaneGeometry(radius * 2.6, radius * 2.6)),
      track(
        new MeshBasicMaterial({
          map: causticMap,
          transparent: true,
          opacity: 0.22,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    caustics.rotation.x = -Math.PI / 2
    caustics.position.y = 0.12
    world.add(caustics)
  }

  // Big rocks in the distance, framing the market (one draw call)
  const boulderCount = high ? 26 : 14
  const boulders = new InstancedMesh(
    track(new DodecahedronGeometry(1, 0)),
    track(new MeshLambertMaterial({ color: 0x2c5873, flatShading: true })),
    boulderCount,
  )
  for (let index = 0; index < boulderCount; index += 1) {
    const angle = (index / boulderCount) * TAU + hash(index) * 0.2
    const ring = radius + 9 + hash(index + 1) * 10
    const size = 2 + hash(index + 2) * 4
    dummy.position.set(
      Math.sin(angle) * ring,
      size * 0.3,
      Math.cos(angle) * ring,
    )
    dummy.scale.set(size * 1.3, size * (0.8 + hash(index + 3)), size)
    dummy.rotation.set(hash(index + 4), hash(index + 5) * 3, 0)
    dummy.updateMatrix()
    boulders.setMatrixAt(index, dummy.matrix)
  }
  world.add(boulders)

  // Coral heads between the stalls and around the plaza (one draw call)
  const coralCount = high ? 60 : 30
  const corals = new InstancedMesh(
    track(new IcosahedronGeometry(0.5, 0)),
    track(new MeshLambertMaterial({ flatShading: true })),
    coralCount,
  )
  const coralPalette = [
    '#ff8f7a',
    '#ffb38a',
    '#ffd88a',
    '#d58bff',
    '#5fd6c4',
    '#ff7aa8',
  ]
  const coralColor = new Color()
  for (let index = 0; index < coralCount; index += 1) {
    const between = index % 3 !== 0
    const angle = between
      ? (Math.floor(hash(index + 11) * count) + 0.5) * step +
        (hash(index + 12) - 0.5) * 0.12
      : hash(index + 13) * TAU
    const ring = between
      ? radius + (hash(index + 14) - 0.3) * 3
      : radius - 4 - hash(index + 15) * 2
    const size = 0.35 + hash(index + 16) * 0.75
    dummy.position.set(-Math.sin(angle) * ring, 0.1, -Math.cos(angle) * ring)
    dummy.scale.set(size, size * (0.7 + hash(index + 17) * 1.2), size)
    dummy.rotation.set(hash(index) * 3, hash(index + 2) * 3, 0)
    dummy.updateMatrix()
    corals.setMatrixAt(index, dummy.matrix)
    corals.setColorAt(
      index,
      coralColor.set(coralPalette[index % coralPalette.length]),
    )
  }
  world.add(corals)

  // Kelp forest behind and between the stalls (one draw call, swaying)
  const kelpCount = high ? 70 : 28
  const kelpGeometry = track(new CylinderGeometry(0.05, 0.13, 3.6, 5, 1))
  kelpGeometry.translate(0, 1.8, 0)
  const kelp = new InstancedMesh(
    kelpGeometry,
    track(new MeshLambertMaterial({ color: 0x2a9a7c, flatShading: true })),
    kelpCount,
  )
  const kelpSpots = Array.from({ length: kelpCount }, (_, index) => {
    const between = index % 2 === 0
    const angle = between
      ? (Math.floor(hash(index + 41) * count) + 0.5) * step +
        (hash(index + 42) - 0.5) * 0.1
      : hash(index + 43) * TAU
    const ring = between
      ? radius + 1 + hash(index + 44) * 2.5
      : radius + 4 + hash(index + 45) * 7
    return {
      x: -Math.sin(angle) * ring,
      z: -Math.cos(angle) * ring,
      height: 0.8 + hash(index + 46) * 1.1,
      phase: hash(index + 47) * TAU,
    }
  })
  world.add(kelp)

  // ---- Stalls -------------------------------------------------------------
  const textureLoader = new TextureLoader()
  const glow = track(glowTexture())
  const geometry = {
    platform: track(new CylinderGeometry(2.5, 2.8, 0.5, 8)),
    floor: track(new BoxGeometry(3.4, 0.14, 2.4)),
    back: track(new BoxGeometry(3.4, 2.3, 0.16)),
    side: track(new BoxGeometry(0.16, 2.3, 2.2)),
    shelf: track(new BoxGeometry(3, 0.08, 0.42)),
    counter: track(new BoxGeometry(3.2, 0.7, 0.55)),
    roof: track(new BoxGeometry(3.7, 0.16, 2.6)),
    awning: track(new PlaneGeometry(3.8, 1.5)),
    post: track(new CylinderGeometry(0.06, 0.06, 2.6, 6)),
    board: track(new BoxGeometry(2.3, 1.15, 0.12)),
    logo: track(new PlaneGeometry(0.95, 0.95)),
    jar: track(new CylinderGeometry(0.13, 0.16, 0.34, 7)),
    ball: track(new SphereGeometry(0.17, 8, 6)),
    box: track(new BoxGeometry(0.3, 0.26, 0.24)),
    bulb: track(new SphereGeometry(0.1, 8, 6)),
    pot: track(
      new LatheGeometry(
        [
          new Vector2(0, 0),
          new Vector2(0.12, 0.04),
          new Vector2(0.19, 0.22),
          new Vector2(0.17, 0.34),
          new Vector2(0.13, 0.4),
          new Vector2(0.12, 0.43),
        ],
        12,
      ),
    ),
    bowl: track(
      new LatheGeometry(
        [
          new Vector2(0, 0),
          new Vector2(0.2, 0.02),
          new Vector2(0.32, 0.14),
          new Vector2(0.3, 0.2),
          new Vector2(0.27, 0.2),
        ],
        14,
      ),
    ),
    ring: track(new TorusGeometry(1, 0.1, 6, 16)),
    bag: track(new BoxGeometry(0.5, 0.38, 0.16)),
    cloth: track(new PlaneGeometry(0.56, 0.82)),
    garment: track(new BoxGeometry(0.4, 0.5, 0.1)),
    sleeve: track(new BoxGeometry(0.16, 0.3, 0.1)),
    dress: track(new CylinderGeometry(0.12, 0.25, 0.85, 8)),
    mannequinPost: track(new CylinderGeometry(0.035, 0.045, 0.72, 6)),
    mannequinTorso: track(new CylinderGeometry(0.22, 0.27, 0.74, 8)),
    mannequinArm: track(new CylinderGeometry(0.055, 0.07, 0.62, 6)),
    figureHead: track(new SphereGeometry(0.1, 8, 6)),
    pillow: track(new BoxGeometry(0.52, 0.42, 0.16)),
    clockFace: track(new CylinderGeometry(0.3, 0.3, 0.06, 16)),
    hatBrim: track(new CylinderGeometry(0.38, 0.38, 0.05, 14)),
    hatTop: track(new CylinderGeometry(0.22, 0.25, 0.28, 12)),
    basket: track(new CylinderGeometry(0.18, 0.24, 0.26, 10, 1, true)),
    mannequinBase: track(new CylinderGeometry(0.18, 0.2, 0.06, 8)),
    cone: track(new ConeGeometry(0.1, 0.22, 6)),
  }
  const shared = {
    rock: track(
      new MeshLambertMaterial({ color: 0x3d6683, flatShading: true }),
    ),
    wood: track(
      new MeshLambertMaterial({ color: 0x9a6a44, flatShading: true }),
    ),
    darkWood: track(
      new MeshLambertMaterial({ color: 0x6b4630, flatShading: true }),
    ),
    board: track(new MeshLambertMaterial({ color: 0xfff7ee })),
    bulbOn: track(new MeshBasicMaterial({ color: 0xffe9a8 })),
    bulbOff: track(new MeshBasicMaterial({ color: 0x3a4a55 })),
    gold: track(new MeshLambertMaterial({ color: 0xc98d36, flatShading: true })),
    pearl: track(new MeshLambertMaterial({ color: 0xfff5e8, flatShading: true })),
    dark: track(new MeshLambertMaterial({ color: 0x253241, flatShading: true })),
    leaf: track(new MeshLambertMaterial({ color: 0x4d8752, flatShading: true })),
    red: track(new MeshLambertMaterial({ color: 0xc94a42, flatShading: true })),
    teal: track(new MeshLambertMaterial({ color: 0x2f8f88, flatShading: true })),
    white: track(new MeshLambertMaterial({ color: 0xf5f2e9, flatShading: true })),
  }
  const patchworkTexture = track(
    canvasTexture(96, 96, (context) => {
      const patches = ['#d87b48', '#357c7a', '#d2a44c', '#9c5e87', '#557b50', '#ead8ad']
      for (let y = 0; y < 3; y += 1) {
        for (let x = 0; x < 3; x += 1) {
          context.fillStyle = patches[(x + y * 2) % patches.length]
          context.fillRect(x * 32, y * 32, 32, 32)
          context.strokeStyle = 'rgba(255,245,225,0.8)'
          context.setLineDash([2, 3])
          context.strokeRect(x * 32 + 2, y * 32 + 2, 28, 28)
        }
      }
    }),
  )
  const batikTexture = track(
    canvasTexture(96, 96, (context) => {
      context.fillStyle = '#172d3a'
      context.fillRect(0, 0, 96, 96)
      context.strokeStyle = '#d7a45c'
      context.lineWidth = 2
      for (let y = 12; y < 96; y += 24) {
        for (let x = 12; x < 96; x += 24) {
          context.beginPath()
          context.moveTo(x, y - 8)
          context.quadraticCurveTo(x + 10, y, x, y + 8)
          context.quadraticCurveTo(x - 10, y, x, y - 8)
          context.stroke()
          context.fillStyle = '#58a69a'
          context.beginPath()
          context.arc(x + 5, y - 4, 2, 0, TAU)
          context.fill()
        }
      }
    }),
  )
  const blouseTexture = track(
    canvasTexture(96, 96, (context) => {
      context.fillStyle = '#171a20'
      context.fillRect(0, 0, 96, 96)
      context.fillStyle = '#f2eee7'
      for (let y = 8; y < 96; y += 14) {
        for (let x = 8; x < 96; x += 14) {
          context.beginPath()
          context.arc(x + ((y / 14) % 2) * 5, y, 1.5, 0, TAU)
          context.fill()
        }
      }
    }),
  )
  const bananaLeafTexture = track(
    canvasTexture(96, 128, (context) => {
      context.fillStyle = '#11191b'
      context.fillRect(0, 0, 96, 128)
      for (const x of [23, 72]) {
        context.strokeStyle = '#359e95'
        context.lineWidth = 3
        context.beginPath()
        context.moveTo(x, 6)
        context.bezierCurveTo(x - 20, 32, x + 20, 55, x, 86)
        context.stroke()
        for (let leaf = 0; leaf < 5; leaf += 1) {
          const y = 18 + leaf * 12
          for (const side of [-1, 1]) {
            context.fillStyle = leaf % 2 ? '#286d7a' : '#3caa91'
            context.beginPath()
            context.ellipse(
              x + side * (7 + (leaf % 2) * 3),
              y,
              3,
              9,
              side * 0.55,
              0,
              TAU,
            )
            context.fill()
          }
        }
      }
      for (const x of [15, 47, 80]) {
        context.fillStyle = '#e6b849'
        context.beginPath()
        context.arc(x, 110, 4, 0, TAU)
        context.fill()
        context.fillStyle = '#cf7180'
        context.beginPath()
        context.arc(x, 110, 1.5, 0, TAU)
        context.fill()
      }
    }),
  )
  const penelehTexture = track(
    canvasTexture(128, 128, (context) => {
      context.fillStyle = '#159bd0'
      context.fillRect(0, 0, 128, 128)
      context.strokeStyle = '#e8763d'
      context.lineWidth = 7
      for (let offset = -128; offset <= 128; offset += 32) {
        context.beginPath()
        context.moveTo(offset, 0)
        context.lineTo(offset + 128, 128)
        context.moveTo(offset + 128, 0)
        context.lineTo(offset, 128)
        context.stroke()
      }
      for (let y = 0; y < 128; y += 64) {
        for (let x = 0; x < 128; x += 64) {
          for (let petal = 0; petal < 6; petal += 1) {
            const angle = (petal / 6) * TAU
            context.fillStyle = '#f5cf3f'
            context.beginPath()
            context.ellipse(
              x + 32 + Math.cos(angle) * 9,
              y + 32 + Math.sin(angle) * 9,
              5,
              8,
              angle,
              0,
              TAU,
            )
            context.fill()
          }
          context.fillStyle = '#c95b2f'
          context.beginPath()
          context.arc(x + 32, y + 32, 3.5, 0, TAU)
          context.fill()
        }
      }
    }),
  )
  const weaveTexture = track(
    canvasTexture(64, 64, (context) => {
      context.fillStyle = '#c99b51'
      context.fillRect(0, 0, 64, 64)
      context.strokeStyle = '#9b713a'
      context.lineWidth = 3
      for (let offset = -64; offset <= 64; offset += 10) {
        context.beginPath()
        context.moveTo(offset, 0)
        context.lineTo(offset + 64, 64)
        context.moveTo(offset + 64, 0)
        context.lineTo(offset, 64)
        context.stroke()
      }
    }),
  )
  const batikMaterial = track(
    new MeshLambertMaterial({ map: batikTexture, side: DoubleSide }),
  )
  const blouseMaterial = track(
    new MeshLambertMaterial({ map: blouseTexture, side: DoubleSide }),
  )
  const bananaLeafMaterial = track(
    new MeshLambertMaterial({ map: bananaLeafTexture, side: DoubleSide }),
  )
  const penelehMaterial = track(
    new MeshLambertMaterial({ map: penelehTexture, side: DoubleSide }),
  )
  const patchworkMaterial = track(
    new MeshLambertMaterial({ map: patchworkTexture, side: DoubleSide }),
  )
  const weaveMaterial = track(
    new MeshLambertMaterial({ map: weaveTexture, side: DoubleSide }),
  )
  type StallState = {
    group: Group
    glows: SpriteMaterial[]
    overviewHidden: Object3D[]
    ensureDetails: (
      level: ReefQuality,
      overview: boolean,
      focused: boolean,
    ) => void
    detailAnimations: ((elapsed: number) => void)[]
    scale: number
    hoverScale: number
    hovered: boolean
    lift: number
    phase: number
    visible: boolean
  }

  const stallStates: StallState[] = stalls.map((stall, index) => {
    const tint = new Color(stall.theme?.palette.primary ?? stall.tint)
    const wall = track(
      new MeshLambertMaterial({
        color: stall.closed
          ? 0x4a5560
          : stall.theme?.palette.wall ??
            tint.clone().lerp(new Color(0xfff3e6), 0.55),
        flatShading: true,
      }),
    )
    const accent = track(
      new MeshLambertMaterial({
        color: stall.closed
          ? 0x39434d
          : stall.theme?.palette.primary ??
            tint.clone().offsetHSL(0, 0.25, -0.12),
        flatShading: true,
      }),
    )
    const awningMap =
      !stall.closed && stall.id === 'decak-handmade'
        ? patchworkTexture
        : !stall.closed && stall.id === 'witrove-surabaya'
          ? weaveTexture
          : track(awningTexture(tint, stall.closed))
    const awningGeometry =
      stall.id === 'decak-handmade' ||
      stall.id === 'witrove-surabaya' ||
      stall.id === 'clayhouse-surabaya'
        ? track(new PlaneGeometry(3.45, 1.08))
        : stall.id === 'kawo-kerajinan-kayu-jati'
          ? track(new PlaneGeometry(3.35, 0.96))
          : geometry.awning
    const counterMaterial =
      !stall.closed && stall.id === 'witrove-surabaya'
        ? weaveMaterial
        : !stall.closed && stall.id === 'clayhouse-surabaya'
          ? track(
              new MeshLambertMaterial({
                color: stall.theme?.palette.secondary ?? 0xe8b99a,
                flatShading: true,
              }),
            )
          : accent
    const awning = track(
      new MeshLambertMaterial({
        map: awningMap,
        side: DoubleSide,
        alphaTest: 0.5,
        transparent: true,
      }),
    )

    const group = new Group()
    group.userData.index = index
    let detailsRoot: Group | null = null
    let detailKey: string | null = null
    let lowDetail = !high
    let detailDisplayCount = 0
    let focusedDetails = false
    const detailAnimations: ((elapsed: number) => void)[] = []
    const overviewHidden: Object3D[] = []
    const add = <T extends Object3D>(
      object: T,
      x: number,
      y: number,
      z: number,
      clickTarget = true,
    ) => {
      object.userData.clickTarget = clickTarget
      object.position.set(x, y, z)
      group.add(object)
      return object
    }
    const piece = (
      parent: Group,
      shape: BufferGeometry,
      material: MeshLambertMaterial | MeshBasicMaterial,
      x = 0,
      y = 0,
      z = 0,
    ) => {
      const object = new Mesh(shape, material)
      object.userData.clickTarget = true
      object.position.set(x, y, z)
      parent.add(object)
      return object
    }
    const display = (
      x: number,
      y: number,
      z: number,
      build: (parent: Group) => void,
      scale = 0.72,
    ): Group | null => {
      const focusedProductShowcase =
        focusedDetails &&
        (stall.id === 'witrove-surabaya' ||
          stall.id === 'clayhouse-surabaya' ||
          stall.id === 'decak-handmade' ||
          stall.id === 'kawo-kerajinan-kayu-jati')
      if (
        lowDetail &&
        detailDisplayCount >= (focusedProductShowcase ? 4 : 2)
      ) {
        return null
      }
      detailDisplayCount += 1
      const root = new Group()
      root.userData.clickTarget = true
      root.position.set(x, y, z)
      root.scale.setScalar(scale)
      detailsRoot?.add(root)
      build(root)
      return root
    }
    const addHeroMannequin = (
      parent: Group,
      garment: 'blouse' | 'banana-dress',
    ) => {
      piece(parent, geometry.mannequinBase, shared.darkWood, 0, 0.04, 0)
      const pole = piece(parent, geometry.mannequinPost, shared.darkWood, 0, 0.62, 0)
      pole.scale.y = 1.65
      piece(
        parent,
        geometry.figureHead,
        weaveMaterial,
        0,
        2.03,
        0,
      ).scale.set(1.45, 1.65, 1.15)
      piece(parent, geometry.mannequinTorso, shared.darkWood, 0, 1.37, 0)
      if (garment === 'blouse') {
        const jacket = piece(
          parent,
          geometry.garment,
          blouseMaterial,
          0,
          1.39,
          0.025,
        )
        jacket.scale.set(1.65, 1.6, 1)
        const innerPanel = piece(
          parent,
          geometry.cloth,
          shared.teal,
          0,
          1.37,
          0.09,
        )
        innerPanel.scale.set(0.45, 0.78, 0.16)
        for (const side of [-1, 1]) {
          const sleeve = piece(
            parent,
            geometry.mannequinArm,
            blouseMaterial,
            side * 0.36,
            1.38,
            0.015,
          )
          sleeve.rotation.z = -side * 0.2
          const cuff = piece(
            parent,
            geometry.box,
            shared.teal,
            side * 0.42,
            1.05,
            0.02,
          )
          cuff.scale.set(0.46, 0.25, 0.8)
          for (let dot = 0; dot < 5; dot += 1) {
            const trim = piece(
              parent,
              geometry.ball,
              shared.white,
              side * 0.2,
              1.08 + dot * 0.13,
              0.105,
            )
            trim.scale.set(0.18, 0.12, 0.1)
          }
        }
      } else {
        const dress = piece(
          parent,
          geometry.dress,
          bananaLeafMaterial,
          0,
          0.91,
          0.02,
        )
        dress.scale.set(1.18, 1.8, 0.95)
        const bodice = piece(
          parent,
          geometry.garment,
          bananaLeafMaterial,
          0,
          1.52,
          0.06,
        )
        bodice.scale.set(1.35, 1.22, 1)
        for (const side of [-1, 1]) {
          const sleeve = piece(
            parent,
            geometry.mannequinArm,
            bananaLeafMaterial,
            side * 0.36,
            1.44,
            0.015,
          )
          sleeve.rotation.z = -side * 0.2
          const cuff = piece(
            parent,
            geometry.box,
            shared.teal,
            side * 0.42,
            1.11,
            0.03,
          )
          cuff.scale.set(0.45, 0.24, 0.8)
        }
        const placket = piece(
          parent,
          geometry.box,
          shared.teal,
          0,
          1.51,
          0.15,
        )
        placket.scale.set(0.12, 1.28, 0.12)
        for (let button = 0; button < 5; button += 1) {
          piece(
            parent,
            geometry.ball,
            shared.gold,
            0,
            1.15 + button * 0.16,
            0.17,
          ).scale.setScalar(0.06)
        }
      }
    }
    const addPot = (parent: Group, x: number, y: number, z: number, material = accent) =>
      piece(parent, geometry.pot, material, x, y, z)
    const addHat = (parent: Group) => {
      piece(parent, geometry.hatBrim, weaveMaterial, 0, 0.03, 0)
      piece(parent, geometry.hatTop, weaveMaterial, 0, 0.19, 0)
      const band = piece(parent, geometry.ring, shared.gold, 0, 0.13, 0)
      band.scale.set(0.23, 0.23, 0.045)
    }
    const addBag = (parent: Group, material = weaveMaterial) => {
      piece(parent, geometry.bag, material, 0, 0.23, 0)
      const handle = piece(parent, geometry.ring, shared.darkWood, 0, 0.48, 0)
      handle.scale.set(0.16, 0.14, 0.06)
    }
    const addBasket = (parent: Group) => {
      piece(parent, geometry.basket, weaveMaterial, 0, 0.14, 0)
      for (const y of [0.05, 0.14, 0.23]) {
        const rim = piece(parent, geometry.ring, shared.darkWood, 0, y, 0)
        rim.scale.set(0.2, 0.2, 0.03)
      }
    }
    const addClock = (parent: Group) => {
      const rays = 12
      for (let ray = 0; ray < rays; ray += 1) {
        const angle = (ray / rays) * TAU
        const spike = piece(
          parent,
          geometry.post,
          shared.darkWood,
          Math.cos(angle) * 0.42,
          0.36 + Math.sin(angle) * 0.42,
          -0.02,
        )
        spike.scale.set(0.65, 0.18, 0.65)
        spike.rotation.z = -angle
      }
      const face = piece(parent, geometry.clockFace, shared.darkWood, 0, 0.36, 0)
      face.rotation.x = Math.PI / 2
      const dial = piece(parent, geometry.clockFace, shared.white, 0, 0.36, 0.045)
      dial.rotation.x = Math.PI / 2
      const trim = piece(parent, geometry.ring, shared.gold, 0, 0.36, 0.08)
      trim.scale.set(0.26, 0.26, 0.025)
      const hand = piece(parent, geometry.post, shared.dark, 0, 0.42, 0.095)
      hand.scale.set(0.22, 0.04, 0.2)
      hand.rotation.z = -0.35
    }
    const addJewelleryStand = (parent: Group, pearl = false) => {
      const upright = piece(parent, geometry.post, shared.darkWood, 0, 0.43, 0)
      upright.scale.set(0.55, 0.3, 0.55)
      const loop = piece(
        parent,
        geometry.ring,
        pearl ? shared.pearl : shared.gold,
        0,
        0.58,
        0,
      )
      loop.scale.set(0.28, 0.34, 0.06)
      for (let bead = 0; bead < 7; bead += 1) {
        const angle = Math.PI * (0.1 + (0.8 * bead) / 6)
        piece(
          parent,
          geometry.ball,
          pearl ? shared.pearl : shared.gold,
          Math.cos(angle) * 0.28,
          0.58 - Math.sin(angle) * 0.34,
          0.055,
        ).scale.setScalar(0.34)
      }
      const pendant = piece(
        parent,
        geometry.ball,
        pearl ? shared.gold : shared.red,
        0,
        0.2,
        0.08,
      )
      pendant.scale.set(0.7, 1.1, 0.7)
    }

    add(new Mesh(geometry.platform, shared.rock), 0, 0.05, 0, false)
    add(new Mesh(geometry.floor, shared.wood), 0, 0.37, 0, false)
    add(new Mesh(geometry.back, wall), 0, 1.55, -1.1)
    add(new Mesh(geometry.side, wall), -1.62, 1.55, 0)
    add(new Mesh(geometry.side, wall), 1.62, 1.55, 0)
    overviewHidden.push(
      add(new Mesh(geometry.shelf, shared.darkWood), 0, 1.25, -0.85),
      add(new Mesh(geometry.shelf, shared.darkWood), 0, 1.95, -0.85),
    )
    add(new Mesh(geometry.counter, counterMaterial), 0, 0.76, 0.95)
    add(new Mesh(geometry.roof, accent), 0, 2.78, -0.05)
    add(new Mesh(awningGeometry, awning), 0, 2.45, 1.75).rotation.x = -0.75
    add(new Mesh(geometry.post, shared.darkWood), -1.75, 1.6, 2.15)
    add(new Mesh(geometry.post, shared.darkWood), 1.75, 1.6, 2.15)

    const ensureDetails = (
      level: ReefQuality,
      overview: boolean,
      focused: boolean,
    ) => {
      const nextDetailKey = `${level}:${overview}:${focused}`
      if (detailsRoot && detailKey === nextDetailKey) return
      if (detailsRoot) group.remove(detailsRoot)
      detailsRoot = new Group()
      detailsRoot.userData.clickTarget = true
      group.add(detailsRoot)
      detailKey = nextDetailKey
      lowDetail = !high || level === 'low'
      focusedDetails = focused
      detailDisplayCount = 0
      detailAnimations.length = 0
      if (!overview) {
        switch (stall.theme?.products[0]?.kind ?? stall.id) {
      case 'batik-blouse':
        display(2.55, 0.36, 1.25, (parent) =>
          addHeroMannequin(parent, 'blouse'),
        )
        for (const x of [-0.75, 0, 0.75]) {
          display(x, 1.13, 0.9, (parent) => {
            piece(parent, geometry.jar, shared.gold, 0, 0.13, 0)
            const handle = piece(parent, geometry.post, shared.darkWood, 0.2, 0.34, 0)
            handle.scale.set(0.25, 0.3, 0.25)
            handle.rotation.z = -0.5
          }, 0.64)
        }
        break
      case 'banana-leaf-dress':
        display(2.55, 0.36, 1.25, (parent) =>
          addHeroMannequin(parent, 'banana-dress'),
        )
        break
      case 'peneleh-cloth':
        display(2.65, 0.36, 1.15, (parent) => {
          for (const side of [-1, 1]) {
            piece(parent, geometry.post, shared.darkWood, side * 0.72, 1.1, 0)
              .scale.set(0.42, 0.9, 0.42)
            piece(parent, geometry.ball, shared.gold, side * 0.72, 2.22, 0)
              .scale.setScalar(0.16)
          }
          piece(parent, geometry.shelf, shared.darkWood, 0, 2.08, 0)
            .scale.set(0.55, 0.5, 0.5)
          piece(parent, geometry.shelf, shared.darkWood, 0, 0.05, 0)
            .scale.set(0.5, 0.5, 0.72)
          for (const side of [-1, 1]) {
            const panel = piece(
              parent,
              geometry.cloth,
              penelehMaterial,
              side * 0.35,
              1.18,
              0.08,
            )
            panel.scale.set(1.35, 1.75, 1)
            detailAnimations.push((elapsed) => {
              panel.rotation.z = Math.sin(elapsed * 1.1 + side) * 0.025
            })
          }
          for (let carving = 0; carving < 5; carving += 1) {
            piece(
              parent,
              geometry.ball,
              shared.gold,
              -0.58 + carving * 0.29,
              2.15,
              0.1,
            ).scale.set(0.22, 0.13, 0.16)
          }
        })
        display(-0.9, 1.1, 0.9, (parent) => {
          piece(parent, geometry.cloth, shared.white, 0, 0.3, 0)
          const trim = piece(parent, geometry.cloth, penelehMaterial, 0, 0.32, 0.02)
          trim.scale.set(0.72, 0.7, 0.16)
        }, 0.75)
        display(0.05, 1.11, 0.9, (parent) => {
          piece(parent, geometry.garment, batikMaterial, 0, 0.3, 0)
          piece(parent, geometry.sleeve, batikMaterial, -0.24, 0.37, 0)
            .rotation.z = 0.25
          piece(parent, geometry.sleeve, batikMaterial, 0.24, 0.37, 0)
            .rotation.z = -0.25
        }, 0.7)
        display(0.9, 1.1, 0.9, (parent) => addBag(parent, penelehMaterial), 0.7)
        break
      case 'beach-hat':
        display(1.12, 1.16, 0.35, (parent) => {
          piece(parent, geometry.mannequinBase, shared.darkWood, 0, 0.04, 0)
          const pole = piece(parent, geometry.post, shared.darkWood, 0, 0.5, 0)
          pole.scale.y = 0.36
          const topHat = new Group()
          topHat.position.y = 1.02
          parent.add(topHat)
          addHat(topHat)
          for (const side of [-1, 1]) {
            const peg = piece(
              parent,
              geometry.post,
              shared.darkWood,
              side * 0.22,
              0.58,
              0,
            )
            peg.scale.set(0.3, 0.08, 0.3)
            const hangingHat = new Group()
            hangingHat.position.set(side * 0.38, 0.62, 0)
            hangingHat.rotation.z = -side * 0.12
            parent.add(hangingHat)
            addHat(hangingHat)
          }
        }, 1)
        display(-1.12, 1.16, 0.35, (parent) => addBag(parent), 1.05)
        display(-0.36, 1.16, 0.35, addBasket, 1.05)
        display(0.4, 1.16, 0.35, (parent) => addBag(parent, weaveMaterial), 1.05)
        break
      case 'pottery-wheel':
        display(-0.95, 1.12, 0.9, (parent) => addPot(parent, 0, 0, 0, accent), 0.88)
        display(0, 1.12, 0.9, (parent) => {
          const wheel = piece(parent, geometry.clockFace, shared.darkWood, 0, 0.06, 0)
          wheel.rotation.x = Math.PI / 2
          const clay = addPot(parent, 0, 0.1, 0, shared.red)
          clay.scale.set(0.72, 0.58, 0.72)
        }, 0.8)
        display(0.95, 1.12, 0.9, (parent) => addPot(parent, 0, 0, 0, shared.white), 0.76)
        break
      case 'frangipani-pot':
        display(-0.95, 1.12, 0.9, (parent) => addPot(parent, 0, 0, 0, shared.white), 0.82)
        display(0, 1.12, 0.9, (parent) => {
          const bowl = piece(parent, geometry.bowl, shared.white, 0, 0, 0)
          bowl.scale.set(0.85, 0.9, 0.85)
          for (let petal = 0; petal < 7; petal += 1) {
            const angle = (petal / 7) * TAU
            const flowerPetal = piece(
              parent,
              geometry.ball,
              petal % 2 ? shared.gold : shared.red,
              Math.cos(angle) * 0.13,
              0.29 + Math.sin(angle) * 0.13,
              0.04,
            )
            flowerPetal.scale.set(0.42, 0.62, 0.25)
          }
          piece(parent, geometry.ball, shared.gold, 0, 0.3, 0.08).scale.setScalar(0.3)
        }, 0.8)
        display(0.95, 1.12, 0.9, (parent) => addPot(parent, 0, 0, 0, accent), 0.85)
        break
      case 'custom-frame':
        display(-1.12, 1.16, 0.35, (parent) => {
          piece(parent, geometry.box, shared.darkWood, 0, 0.4, 0)
            .scale.set(2.4, 2.4, 0.7)
          piece(parent, geometry.cloth, shared.white, 0, 0.4, 0.12)
            .scale.set(0.9, 0.66, 1)
          for (const x of [-0.12, 0.12]) {
            const body = piece(parent, geometry.figureHead, accent, x, 0.4, 0.18)
            body.scale.set(0.52, 0.78, 0.42)
            piece(parent, geometry.figureHead, shared.gold, x, 0.58, 0.18)
              .scale.setScalar(0.42)
          }
        }, 1.02)
        display(-0.36, 1.16, 0.35, (parent) => {
          piece(parent, geometry.ring, shared.gold, 0, 0.48, 0)
            .scale.set(0.2, 0.2, 0.05)
          piece(parent, geometry.ball, accent, 0, 0.2, 0.08)
            .scale.set(0.7, 0.9, 0.6)
          piece(parent, geometry.ball, shared.gold, 0, 0.2, 0.16)
            .scale.set(0.24, 0.28, 0.1)
        }, 0.9)
        display(0.4, 1.16, 0.35, (parent) => {
          piece(parent, geometry.box, shared.darkWood, 0, 0.08, 0)
            .scale.set(1.6, 0.18, 1)
          for (const x of [-0.15, 0.15]) {
            piece(parent, geometry.figureHead, accent, x, 0.35, 0)
              .scale.set(0.65, 1, 0.55)
            piece(parent, geometry.figureHead, shared.gold, x, 0.56, 0)
              .scale.setScalar(0.42)
          }
        }, 0.95)
        display(1.12, 1.16, 0.35, (parent) => {
          piece(parent, geometry.mannequinBase, shared.darkWood, 0, 0.05, 0)
          piece(parent, geometry.jar, accent, 0, 0.3, 0)
            .scale.set(0.8, 1.1, 0.7)
          piece(parent, geometry.figureHead, shared.gold, 0, 0.58, 0)
            .scale.setScalar(0.62)
        }, 0.95)
        break
      case 'christmas-coaster':
        display(-0.9, 1.12, 0.9, (parent) => {
          piece(parent, geometry.clockFace, shared.white, 0, 0.04, 0).rotation.x = Math.PI / 2
          const body = piece(parent, geometry.figureHead, shared.dark, 0, 0.34, 0)
          body.scale.set(1, 1.25, 0.85)
          const belly = piece(parent, geometry.figureHead, shared.white, 0, 0.3, 0.09)
          belly.scale.set(0.72, 0.9, 0.35)
          piece(parent, geometry.figureHead, shared.white, 0, 0.63, 0).scale.setScalar(0.72)
          piece(parent, geometry.cone, shared.red, 0, 0.82, 0)
          piece(parent, geometry.ball, shared.gold, 0.1, 0.68, 0.12).scale.setScalar(0.18)
          piece(parent, geometry.ball, shared.red, 0, 0.91, 0).scale.setScalar(0.16)
        }, 0.82)
        display(0.95, 1.12, 0.9, (parent) => {
          piece(parent, geometry.bag, shared.leaf, 0, 0.08, 0)
          const colors = [shared.red, shared.gold, accent, shared.white]
          for (let cell = 0; cell < 9; cell += 1) {
            piece(
              parent,
              geometry.box,
              colors[cell % colors.length],
              (cell % 3 - 1) * 0.12,
              0.2,
              (Math.floor(cell / 3) - 1) * 0.04,
            ).scale.set(0.32, 0.3, 0.3)
          }
        }, 0.74)
        break
      case 'table-lamp':
        display(-1.12, 1.3, 0.38, (parent) => {
          piece(parent, geometry.mannequinBase, shared.darkWood, 0, 0.04, 0)
          piece(parent, geometry.post, shared.darkWood, 0, 0.31, 0).scale.set(0.45, 0.22, 0.45)
          piece(parent, geometry.bulb, shared.gold, 0, 0.52, 0).scale.set(1.1, 0.55, 1.1)
          piece(parent, geometry.hatTop, shared.darkWood, 0, 0.74, 0).scale.set(1.2, 0.55, 1.2)
        }, 0.92)
        display(-0.36, 1.3, 0.38, (parent) => addClock(parent), 0.92)
        display(0.4, 1.3, 0.38, (parent) => {
          for (const y of [0.16, 0.47]) {
            piece(parent, geometry.shelf, shared.darkWood, 0, y, 0)
              .scale.set(0.2, 0.8, 0.5)
          }
          for (const x of [-0.25, 0.25]) {
            piece(parent, geometry.post, shared.darkWood, x, 0.31, 0)
              .scale.set(0.3, 0.12, 0.3)
          }
          for (const x of [-0.15, 0, 0.15]) {
            piece(parent, geometry.jar, accent, x, 0.64, 0)
              .scale.set(0.5, 0.8, 0.5)
          }
        }, 0.9)
        display(1.12, 1.3, 0.38, (parent) => {
          piece(parent, geometry.box, shared.darkWood, 0, 0.14, 0)
            .scale.set(2.2, 0.2, 1.3)
          for (const z of [-0.11, 0.11]) {
            piece(parent, geometry.box, accent, 0, 0.23, z)
              .scale.set(2.2, 0.12, 0.15)
          }
          for (const x of [-0.29, 0.29]) {
            piece(parent, geometry.box, accent, x, 0.23, 0)
              .scale.set(0.16, 0.12, 1.3)
          }
        }, 0.9)
        break
      case 'wood-pendant':
        display(-0.95, 1.12, 0.9, (parent) => addJewelleryStand(parent), 0.82)
        display(0, 1.12, 0.9, (parent) => addJewelleryStand(parent, true), 0.78)
        display(0.95, 1.12, 0.9, (parent) => {
          piece(parent, geometry.bag, shared.darkWood, 0, 0.22, 0).scale.set(1, 0.1, 0.3)
          for (let tooth = 0; tooth < 7; tooth += 1) {
            piece(parent, geometry.post, shared.gold, -0.22 + tooth * 0.07, 0.08, 0)
              .scale.set(0.16, 0.38, 0.16)
          }
        }, 0.72)
        break
      case 'pearl-flower-brooch':
        display(-0.95, 1.12, 0.9, (parent) => addJewelleryStand(parent, true), 0.82)
        display(0, 1.12, 0.9, (parent) => {
          const flower = piece(parent, geometry.ring, shared.gold, 0, 0.34, 0)
          flower.scale.set(0.2, 0.2, 0.035)
          for (let petal = 0; petal < 6; petal += 1) {
            const angle = (petal / 6) * TAU
            piece(
              parent,
              geometry.ball,
              shared.pearl,
              Math.cos(angle) * 0.17,
              0.34 + Math.sin(angle) * 0.17,
              0.04,
            ).scale.set(0.42, 0.62, 0.3)
          }
          piece(parent, geometry.ball, shared.gold, 0, 0.34, 0.08).scale.setScalar(0.28)
          for (const x of [-0.08, 0.08]) {
            const drop = piece(parent, geometry.ball, shared.pearl, x, 0.1, 0.04)
            drop.scale.set(0.4, 1.2, 0.4)
          }
        }, 0.8)
        display(0.95, 1.12, 0.9, (parent) => addJewelleryStand(parent), 0.76)
        break
      case 'patchwork-pillow':
        display(-1.12, 1.3, 0.38, (parent) => {
          const pillow = piece(parent, geometry.pillow, patchworkMaterial, 0, 0.26, 0)
          pillow.rotation.z = -0.08
          pillow.scale.set(1.25, 1.2, 1)
          for (const x of [-0.18, 0.18]) {
            const stitch = piece(parent, geometry.post, shared.white, x, 0.26, 0.09)
            stitch.scale.set(0.08, 0.85, 0.08)
            stitch.rotation.z = Math.PI / 2
          }
        }, 1.1)
        display(-0.36, 1.3, 0.38, (parent) => {
          const pillow = piece(parent, geometry.ring, patchworkMaterial, 0, 0.26, 0)
          pillow.scale.set(0.25, 0.23, 0.12)
          const inner = piece(parent, geometry.ring, shared.dark, 0, 0.26, 0.04)
          inner.scale.set(0.13, 0.12, 0.1)
        }, 1.1)
        display(0.4, 1.3, 0.38, (parent) => {
          addBag(parent, patchworkMaterial)
          const charm = piece(parent, geometry.ball, shared.red, 0.23, 0.05, 0.08)
          charm.scale.setScalar(0.5)
          piece(parent, geometry.ring, shared.gold, 0.23, 0.2, 0.08)
            .scale.set(0.08, 0.08, 0.03)
        }, 1.05)
        display(1.12, 1.3, 0.38, (parent) => {
          addBag(parent, patchworkMaterial)
          for (const [x, material] of [
            [-0.12, accent],
            [0.12, shared.gold],
          ] as const) {
            piece(parent, geometry.box, material, x, 0.23, 0.09)
              .scale.set(0.28, 0.32, 0.2)
          }
        }, 1.05)
        break
      default:
        if (!stall.theme) {
          for (let item = 0; item < (lowDetail ? 2 : 3); item += 1) {
            display(-0.75 + item * 0.75, 1.12, 0.9, (parent) => {
              piece(parent, geometry.jar, accent, 0, 0.12, 0)
              piece(parent, geometry.ball, shared.gold, 0, 0.34, 0)
                .scale.setScalar(0.7)
            }, 0.72)
          }
        }
        break
        }
      }

      if (stall.theme) {
        const context = makeEmblemContext(lowDetail, stall.closed)
        const emblem = buildEmblem(stall.theme.emblem, context)
        detailsRoot.add(emblem.group)
        if (emblem.update && !stall.closed && !reducedMotion) {
          detailAnimations.push(emblem.update)
        }
        if (!overview) {
          const decorations = buildDecorations(stall.theme.decor, context)
          detailsRoot.add(decorations.group)
          if (decorations.update && !stall.closed && !reducedMotion) {
            detailAnimations.push(decorations.update)
          }
        }
        if (stall.closed) {
          const grayscale = context.material(
            'closed-prop',
            () =>
              new MeshLambertMaterial({
                color: 0x999da1,
                flatShading: true,
              }),
          )
          detailsRoot.traverse((object) => {
            if (object instanceof Mesh || object instanceof InstancedMesh) {
              object.material = grayscale
            }
          })
        }
      }
    }

    // shop sign with the artisan's logo, standing on the roof
    add(new Mesh(geometry.board, shared.board), 0, 3.55, 0.35)
    const logoMaterial = track(new MeshBasicMaterial({ color: 0xffffff }))
    const logo = add(new Mesh(geometry.logo, logoMaterial), 0.42, 3.55, 0.42)
    textureLoader.load(stall.logo, (texture: Texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      track(texture)
      texture.colorSpace = SRGBColorSpace
      // stays crisp when the sign is seen at an angle
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      const image = texture.image as { width: number; height: number }
      const aspect = image.width / image.height
      // Leave space on the left of the board for the shop emblem.
      const widthScale = Math.min(1.3 / 0.95, aspect)
      logo.scale.set(widthScale, widthScale / aspect, 1)
      logoMaterial.map = texture
      if (stall.closed) logoMaterial.color.setScalar(0.5)
      logoMaterial.needsUpdate = true
    })

    // two lanterns hanging from the awning
    const glows: SpriteMaterial[] = []
    for (const side of [-1, 1]) {
      overviewHidden.push(
        add(
          new Mesh(geometry.bulb, stall.closed ? shared.bulbOff : shared.bulbOn),
          side * 1.75,
          2.85,
          2.2,
        ),
      )
      if (stall.closed) continue
      const glowMaterial = track(
        new SpriteMaterial({
          map: glow,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      )
      const glowSprite = add(new Sprite(glowMaterial), side * 1.75, 2.85, 2.2)
      glowSprite.scale.setScalar(1.1)
      overviewHidden.push(glowSprite)
      glows.push(glowMaterial)
    }

    // stand on the ring, facing the middle of the plaza. Stalls go round
    // the ring so that the next one (index + 1) stands to the RIGHT of the
    // one in front, the same order as the logo strip and the → button.
    const angle = -index * step
    group.position.set(-Math.sin(angle) * radius, 0, -Math.cos(angle) * radius)
    group.rotation.y = angle
    world.add(group)

    return {
      group,
      glows,
      overviewHidden,
      ensureDetails,
      detailAnimations,
      scale: 1,
      hoverScale: 1,
      hovered: false,
      lift: 0,
      phase: hash(index + 80) * TAU,
      visible: true,
    }
  })

  // ---- Life in the water --------------------------------------------------
  const fishCount = high ? 48 : 18
  // Sardines, yellowtail fusiliers and trevally, as on the other pages
  const schoolKinds = [
    { species: SPECIES.sardine as Species, length: 0.55, beat: 7 },
    { species: SPECIES.sardine as Species, length: 0.5, beat: 7.5 },
    { species: SPECIES.fusilier as Species, length: 0.62, beat: 6.5 },
    { species: SPECIES.trevally as Species, length: 1.1, beat: 4.5 },
  ]
  const fishSheets = schoolKinds.map((kind) => {
    const sheet = track(fishSheet(kind.species))
    sheet.anisotropy = 4
    return sheet
  })
  // four loose schools, each on its own loop around the plaza. The loops run
  // behind the ring of stalls: inside the ring the fish crossed right in
  // front of the camera and hid the shop logos.
  const fishPaths = Array.from({ length: fishCount }, (_, index) => {
    const school = index % 4
    return {
      radius: radius + 3 + school * 1.6 + hash(index + 100) * 1.5,
      height: 3.4 + school * 0.75 + hash(index + 101) * 0.8,
      speed: (0.06 + school * 0.015) * (school % 2 ? -1 : 1),
      offset: school * 1.7 + hash(index + 103) * 0.5,
      wobble: hash(index + 104) * TAU,
    }
  })
  const fish = fishPaths.map((_, index) => {
    const school = index % 4
    // own copy of the strip, so each fish can show its own frame
    const map = track(fishSheets[school].clone())
    map.repeat.set(1 / FISH_FRAMES, 1)
    const sprite = new Sprite(
      track(new SpriteMaterial({ map, alphaTest: 0.3, fog: true })),
    )
    const length = schoolKinds[school].length * (0.9 + hash(index + 105) * 0.25)
    sprite.scale.set(length * 1.55, length * 0.775, 1)
    world.add(sprite)
    return { sprite, map, beat: schoolKinds[school].beat }
  })

  const shark = new Mesh(
    track(new PlaneGeometry(9, 3.5)),
    track(
      new MeshBasicMaterial({
        map: track(sharkTexture()),
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        side: DoubleSide,
      }),
    ),
  )
  world.add(shark)

  const particleCount = high ? 500 : 180
  const particlePositions = new Float32Array(particleCount * 3)
  for (let index = 0; index < particleCount; index += 1) {
    const angle = hash(index + 200) * TAU
    const ring = hash(index + 201) * (radius + 6)
    particlePositions.set(
      [Math.sin(angle) * ring, hash(index + 202) * 10, Math.cos(angle) * ring],
      index * 3,
    )
  }
  const particleGeometry = track(new BufferGeometry())
  particleGeometry.setAttribute(
    'position',
    new BufferAttribute(particlePositions, 3),
  )
  const particles = new Points(
    particleGeometry,
    track(
      new PointsMaterial({
        color: 0xe6fbff,
        size: 0.06,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    ),
  )
  world.add(particles)

  // Light rays from the surface, fixed to the view
  const rayMaterial = track(
    new MeshBasicMaterial({
      map: track(rayTexture()),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      fog: false,
    }),
  )
  const rayGeometry = track(new PlaneGeometry(3, 20))
  const rays = Array.from({ length: high ? 5 : 3 }, (_, index) => {
    const ray = new Mesh(rayGeometry, rayMaterial)
    ray.position.set(-9 + index * 4.5, 8, -radius + 2 + (index % 2) * 3)
    scene.add(ray)
    return ray
  })

  // ---- Turning and picking ------------------------------------------------
  let rotation = options.initialIndex * step
  let targetRotation = rotation
  let focusedIndex = options.initialIndex
  let visibleIds: Set<string> | null = null
  let overview = options.initialViewMode === 'overview'
  let dragging = false
  let dragStartX = 0
  let dragStartY = 0
  let dragStartRotation = 0
  let dragMoved = 0
  let pointerDownTime = 0
  let lastPointerX = 0
  let lastPointerTime = 0
  let flick = 0
  // "Lihat semua" turns like a lazy Susan: a drag spins the plaza freely,
  // a flick keeps it turning for a moment (spin, radians a second), and
  // left alone it drifts round slowly by itself after a short pause
  let spin = 0
  let idleTime = 0
  const pointer = new Vector2()
  const parallax = new Vector2()
  const raycaster = new Raycaster()
  const labelPoint = new Vector3()
  const fishHere = new Vector3()
  const fishAhead = new Vector3()

  const isVisibleStall = (index: number) =>
    !visibleIds || visibleIds.has(stalls[index].id)
  const nearestRotationFor = (index: number) => {
    const base = index * step
    return base + Math.round((rotation - base) / TAU) * TAU
  }
  const indexForRotation = (value: number) =>
    ((Math.round(value / step) % count) + count) % count

  const setFocused = (index: number, notify: boolean) => {
    focusedIndex = index
    // choosing a stall (arrows, logo strip) stops any coasting spin and
    // turns the plaza to it, in either view
    spin = 0
    idleTime = 0
    targetRotation = nearestRotationFor(index)
    if (notify) options.onFocusChange(index)
  }

  const applyViewMode = (mode: ReefViewMode) => {
    overview = mode === 'overview'
    spin = 0
    idleTime = 0
    // both views start from the selected stall facing the camera; leaving
    // the overview turns the short way back round to it
    targetRotation = nearestRotationFor(focusedIndex)
  }

  // settle on the nearest stall that passes the filter
  const snap = (value: number) => {
    const start = indexForRotation(value)
    for (let offset = 0; offset < count; offset += 1) {
      for (const direction of [1, -1]) {
        const index = (((start + offset * direction) % count) + count) % count
        if (isVisibleStall(index)) {
          setFocused(index, true)
          return
        }
      }
    }
  }

  const pick = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.setFromCamera(pointer, camera)
    const focusCandidates = [
      (focusedIndex - 1 + count) % count,
      focusedIndex,
      (focusedIndex + 1) % count,
    ]
    const hits = raycaster.intersectObjects(
      overview
        ? stallStates.map((state) => state.group)
        : focusCandidates
            .filter(isVisibleStall)
            .map((index) => stallStates[index].group),
      true,
    )
    for (const hit of hits) {
      if (!hit.object.userData.clickTarget) continue
      let node: Object3D | null = hit.object
      while (node && node.userData.index === undefined) node = node.parent
      if (node && isVisibleStall(node.userData.index as number)) {
        return node.userData.index as number
      }
    }
    return -1
  }

  const setHovered = (index: number) => {
    stallStates.forEach((state, stateIndex) => {
      state.hovered = stateIndex === index
    })
  }

  const onPointerDown = (event: PointerEvent) => {
    dragging = true
    dragStartX = lastPointerX = event.clientX
    dragStartY = event.clientY
    dragStartRotation = targetRotation
    dragMoved = 0
    pointerDownTime = performance.now()
    flick = 0
    spin = 0
    idleTime = 0
    lastPointerTime = performance.now()
    canvas.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    parallax.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    )
    if (!dragging) {
      if (event.pointerType === 'mouse') {
        const index = pick(event.clientX, event.clientY)
        setHovered(index)
        canvas.style.cursor = index >= 0 ? 'pointer' : 'grab'
      }
      return
    }
    const now = performance.now()
    const deltaX = event.clientX - dragStartX
    const deltaY = event.clientY - dragStartY
    dragMoved = Math.max(dragMoved, Math.hypot(deltaX, deltaY))
    // drag right and the market turns right with your hand
    targetRotation =
      dragStartRotation - (deltaX / Math.max(rect.width, 1)) * 1.8
    flick =
      ((event.clientX - lastPointerX) / Math.max(1, now - lastPointerTime)) *
      0.9
    lastPointerX = event.clientX
    lastPointerTime = now
    canvas.style.cursor = 'grabbing'
  }
  const onPointerUp = (event: PointerEvent) => {
    if (!dragging) return
    dragging = false
    canvas.releasePointerCapture?.(event.pointerId)
    canvas.style.cursor = 'grab'
    const duration = performance.now() - pointerDownTime
    if (dragMoved < 6 && duration < 400) {
      const index = pick(event.clientX, event.clientY)
      if (index >= 0) {
        if (overview) {
          if (index === focusedIndex) {
            options.onOpen(stalls[index].id)
          } else {
            setFocused(index, true)
            applyViewMode('focus')
            options.onViewModeChange('focus')
          }
        } else if (index === focusedIndex) {
          options.onOpen(stalls[index].id)
        } else {
          setFocused(index, true)
        }
      }
      return
    }
    if (overview) {
      // no stall to settle on: let the plaza coast on and slow down.
      // flick is pointer speed (px/ms * 0.9); a drag turns 1.8 rad per width
      const width = Math.max(canvas.getBoundingClientRect().width, 1)
      spin = Math.max(-6, Math.min(6, -(flick / 0.9) * (1.8 / width) * 1000))
      idleTime = 0
      return
    }
    // a quick swipe carries on for a stall or two
    snap(targetRotation - Math.max(-1.6, Math.min(1.6, flick)) * step)
  }
  const onPointerCancel = (event: PointerEvent) => {
    if (!dragging) return
    dragging = false
    canvas.releasePointerCapture?.(event.pointerId)
    canvas.style.cursor = 'grab'
  }
  const onPointerLeave = () => {
    if (dragging) return
    setHovered(-1)
    canvas.style.cursor = 'grab'
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerCancel)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.style.cursor = 'grab'

  // ---- Size, visibility, loop ---------------------------------------------
  let width = 1
  let height = 1
  const resize = () => {
    width = Math.max(1, container.clientWidth)
    height = Math.max(1, container.clientHeight)
    const aspect = width / height
    camera.aspect = aspect
    camera.fov = aspect < 1 ? 50 : 42
    if (aspect >= 1.2) {
      const desiredWidth = 12.5
      const distance = Math.max(
        9,
        Math.min(
          11.5,
          desiredWidth /
            (2 * Math.tan((camera.fov * Math.PI) / 360) * aspect),
        ),
      )
      Object.assign(framing, {
        distance,
        height: 3.4,
        lookX: width >= 1200 ? -2.4 : 0,
        lookY: 1.8,
      })
    } else {
      Object.assign(framing, {
        distance: 11.5 + Math.max(0, 1 - aspect) * 5,
        height: 3.6,
        lookX: 0,
        lookY: 1.7,
      })
    }
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  let inView = true
  let paused = false
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) start()
  })
  intersectionObserver.observe(container)
  const onVisibility = () => {
    if (!document.hidden) start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  let frameId = 0
  let running = false
  let last = performance.now()
  let elapsed = 0
  let intro = reducedMotion ? 1 : 0
  const frameTimes: number[] = []
  const loggedRenderStats = new Set<string>()
  let readyFired = false

  const render = (now: number) => {
    if (!inView || document.hidden || paused) {
      running = false
      return
    }
    frameId = requestAnimationFrame(render)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += reducedMotion ? 0 : dt

    // Adaptive quality: while a second of frames runs slow, render fewer
    // pixels, half a step at a time (2 → 1.5 → 1), then stop measuring
    if (frameTimes.length < 60) {
      frameTimes.push(dt)
      if (frameTimes.length === 60) {
        const median = [...frameTimes].sort((a, b) => a - b)[30]
        if (median > 1 / 40 && pixelRatio > 1) {
          pixelRatio = Math.max(1, pixelRatio - 0.5)
          renderer.setPixelRatio(pixelRatio)
          renderer.setSize(width, height, false)
          if (pixelRatio > 1) frameTimes.length = 0
        }
        if (median > 1 / 28 && pixelRatio === 1) {
          particles.visible = false
          if (caustics) caustics.visible = false
        }
      }
    }

    const ease = (rate: number) =>
      reducedMotion ? 1 : 1 - Math.exp(-dt * rate)
    if (overview && !dragging && !reducedMotion) {
      if (Math.abs(spin) > 0.02) {
        targetRotation += spin * dt
        spin *= Math.exp(-dt * 1.6)
        idleTime = 0
      } else {
        spin = 0
        idleTime += dt
        // after a few quiet seconds, drift round slowly
        if (idleTime > 2.5) targetRotation -= 0.12 * dt
      }
    }
    rotation +=
      (targetRotation - rotation) *
      ease(dragging || (overview && spin !== 0) ? 12 : 4)
    world.rotation.y = rotation

    // swim in on load, then drift a little with the pointer
    intro += (1 - intro) * ease(1.4)
    if (overview) {
      const overviewDistance = width / height < 1 ? 48 : 28
      camera.position.set(0, 13, -radius + overviewDistance)
      camera.lookAt(0, 1.4, 0)
    } else {
      camera.position.set(
        parallax.x * 0.6,
        framing.height +
          (1 - intro) * 3 -
          parallax.y * 0.3 +
          Math.sin(elapsed * 0.35) * 0.15,
        -radius + framing.distance + (1 - intro) * Math.min(8, framing.distance * 0.5),
      )
      camera.lookAt(framing.lookX + parallax.x * 0.25, framing.lookY, -radius)
    }

    const activeNeighbors = new Set([
      (focusedIndex - 1 + count) % count,
      focusedIndex,
      (focusedIndex + 1) % count,
    ])
    stallStates.forEach((state, index) => {
      state.overviewHidden.forEach((object) => {
        object.visible = !overview
      })
      if (state.visible && (overview || activeNeighbors.has(index))) {
        state.ensureDetails(
          high && index === focusedIndex && !overview ? 'high' : 'low',
          overview,
          index === focusedIndex,
        )
      }
      const focused = index === focusedIndex
      const animate =
        !reducedMotion &&
        high &&
        !stalls[index].closed &&
        (focused || (!overview && activeNeighbors.has(index)))
      if (animate) {
        state.detailAnimations.forEach((update) => update(elapsed))
      }
      const targetScale = state.visible
        ? overview
          ? 0.76
          : focused
            ? 1.06
            : 0.72
        : 0.6
      const targetLift = state.visible ? 0 : -1.4
      state.scale += (targetScale - state.scale) * ease(6)
      state.hoverScale +=
        ((state.hovered ? 1.02 : 1) - state.hoverScale) * ease(10)
      state.lift += (targetLift - state.lift) * ease(5)
      state.group.scale.setScalar(state.scale * state.hoverScale)
      state.group.position.y =
        state.lift +
        Math.sin(elapsed * 1.1 + state.phase) * (focused ? 0.08 : 0.04)
      state.glows.forEach((material, glowIndex) => {
        material.opacity =
          (state.visible ? (focused ? 0.85 : 0.5) : 0.05) +
          Math.sin(elapsed * 2.6 + state.phase + glowIndex) * 0.08
      })
    })

    // the name tag floats above the sign of the stall in front
    if (label) {
      labelPoint.set(0, 6.7, 0.35)
      stallStates[focusedIndex].group.localToWorld(labelPoint)
      labelPoint.project(camera)
      const x = (labelPoint.x * 0.5 + 0.5) * width
      const y = (-labelPoint.y * 0.5 + 0.5) * height
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      label.style.opacity =
        !overview && labelPoint.z < 1 && intro > 0.85 ? '1' : '0'
    }

    kelpSpots.forEach((spot, index) => {
      dummy.position.set(spot.x, -0.1, spot.z)
      dummy.rotation.set(
        Math.sin(elapsed * 0.8 + spot.phase) * 0.16,
        0,
        Math.cos(elapsed * 0.65 + spot.phase) * 0.2,
      )
      dummy.scale.set(1, spot.height, 1)
      dummy.updateMatrix()
      kelp.setMatrixAt(index, dummy.matrix)
    })
    kelp.instanceMatrix.needsUpdate = true

    world.updateMatrixWorld()
    fishPaths.forEach((path, index) => {
      const t = elapsed * path.speed + path.offset
      const y = path.height + Math.sin(elapsed * 0.9 + path.wobble) * 0.3
      const { sprite, map, beat } = fish[index]
      sprite.position.set(Math.sin(t) * path.radius, y, Math.cos(t) * path.radius)
      // face the way it swims across the screen (the strip faces right)
      const ahead = t + 0.05 * Math.sign(path.speed)
      fishHere.copy(sprite.position).applyMatrix4(world.matrixWorld).project(camera)
      fishAhead
        .set(Math.sin(ahead) * path.radius, y, Math.cos(ahead) * path.radius)
        .applyMatrix4(world.matrixWorld)
        .project(camera)
      const frame =
        Math.floor(
          ((elapsed * beat + path.wobble) / TAU) * FISH_FRAMES,
        ) % FISH_FRAMES
      if (fishAhead.x >= fishHere.x) {
        map.repeat.x = 1 / FISH_FRAMES
        map.offset.x = frame / FISH_FRAMES
      } else {
        map.repeat.x = -1 / FISH_FRAMES
        map.offset.x = (frame + 1) / FISH_FRAMES
      }
    })

    // Sura circles far beyond the stalls, its profile always to the viewer
    const sharkAngle = elapsed * 0.035 + 2
    const sharkRing = radius + 13
    shark.position.set(
      Math.sin(sharkAngle) * sharkRing,
      6.5 + Math.sin(elapsed * 0.4) * 0.6,
      Math.cos(sharkAngle) * sharkRing,
    )
    shark.lookAt(0, shark.position.y, 0)

    if (particles.visible) {
      for (let index = 0; index < particleCount; index += 1) {
        const y =
          particlePositions[index * 3 + 1] + dt * (0.1 + (index % 5) * 0.03)
        particlePositions[index * 3 + 1] = y > 10 ? 0 : y
      }
      particleGeometry.attributes.position.needsUpdate = true
    }

    causticMap?.offset.set(elapsed * 0.012, Math.sin(elapsed * 0.2) * 0.03)

    rays.forEach((ray, index) => {
      ray.rotation.z = 0.3 + Math.sin(elapsed * 0.3 + index) * 0.05
    })
    rayMaterial.opacity = 0.13 + Math.sin(elapsed * 0.5) * 0.04

    renderer.render(scene, camera)

    if (import.meta.env.DEV) {
      const mode = `${quality}:${overview ? 'overview' : 'focus'}`
      if (!loggedRenderStats.has(mode)) {
        loggedRenderStats.add(mode)
        console.info('[reef] render stats', {
          mode,
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
        })
      }
    }

    if (!readyFired) {
      readyFired = true
      options.onReady()
    }
  }

  function start() {
    if (running) return
    running = true
    last = performance.now()
    frameId = requestAnimationFrame(render)
  }
  start()

  return {
    focus(index) {
      if (index === focusedIndex && targetRotation === nearestRotationFor(index)) {
        return
      }
      setFocused(index, false)
    },
    setVisible(ids) {
      visibleIds = ids
      stallStates.forEach((state, index) => {
        state.visible = isVisibleStall(index)
      })
    },
    setViewMode(mode) {
      applyViewMode(mode)
    },
    setPaused(next) {
      paused = next
      if (!paused) start()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frameId)
      running = false
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      boulders.dispose()
      corals.dispose()
      kelp.dispose()
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
