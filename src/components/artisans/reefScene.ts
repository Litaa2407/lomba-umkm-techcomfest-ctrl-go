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
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three'

export type ReefStall = {
  id: string
  logo: string
  tint: string
  closed: boolean
}

export type ReefQuality = 'high' | 'low'

export type ReefOptions = {
  stalls: ReefStall[]
  quality: ReefQuality
  reducedMotion: boolean
  initialIndex: number
  // floating name tag that follows the stall in front
  label: HTMLElement | null
  onFocusChange: (index: number) => void
  onReady: () => void
}

export type ReefController = {
  focus: (index: number) => void
  setVisible: (visibleIds: Set<string> | null) => void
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
  let pixelRatio = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1)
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
  }
  const craftGeometries = [geometry.jar, geometry.ball, geometry.box]

  type StallState = {
    group: Group
    glows: SpriteMaterial[]
    scale: number
    lift: number
    phase: number
    visible: boolean
  }

  const stallStates: StallState[] = stalls.map((stall, index) => {
    const tint = new Color(stall.tint)
    const wall = track(
      new MeshLambertMaterial({
        color: stall.closed
          ? 0x4a5560
          : tint.clone().lerp(new Color(0xfff3e6), 0.55),
        flatShading: true,
      }),
    )
    const accent = track(
      new MeshLambertMaterial({
        color: stall.closed
          ? 0x39434d
          : tint.clone().offsetHSL(0, 0.25, -0.12),
        flatShading: true,
      }),
    )
    const awning = track(
      new MeshLambertMaterial({
        map: track(awningTexture(tint, stall.closed)),
        side: DoubleSide,
        alphaTest: 0.5,
        transparent: true,
      }),
    )

    const group = new Group()
    group.userData.index = index
    const add = <T extends Object3D>(object: T, x: number, y: number, z: number) => {
      object.position.set(x, y, z)
      group.add(object)
      return object
    }

    add(new Mesh(geometry.platform, shared.rock), 0, 0.05, 0)
    add(new Mesh(geometry.floor, shared.wood), 0, 0.37, 0)
    add(new Mesh(geometry.back, wall), 0, 1.55, -1.1)
    add(new Mesh(geometry.side, wall), -1.62, 1.55, 0)
    add(new Mesh(geometry.side, wall), 1.62, 1.55, 0)
    add(new Mesh(geometry.shelf, shared.darkWood), 0, 1.25, -0.85)
    add(new Mesh(geometry.shelf, shared.darkWood), 0, 1.95, -0.85)
    add(new Mesh(geometry.counter, accent), 0, 0.76, 0.95)
    add(new Mesh(geometry.roof, accent), 0, 2.78, -0.05)
    add(new Mesh(geometry.awning, awning), 0, 2.45, 1.75).rotation.x = -0.75
    add(new Mesh(geometry.post, shared.darkWood), -1.75, 1.6, 2.15)
    add(new Mesh(geometry.post, shared.darkWood), 1.75, 1.6, 2.15)

    // crafts on the two shelves and the counter
    const crafts = high ? 13 : 7
    for (let item = 0; item < crafts; item += 1) {
      const row = item < 5 ? 0 : item < 10 ? 1 : 2
      const slot = row === 2 ? item - 10 : item % 5
      const perRow = row === 2 ? 3 : 5
      const spread = row === 2 ? 2 : 2.6
      const material = track(
        new MeshLambertMaterial({
          color: stall.closed
            ? 0x56636e
            : tint
                .clone()
                .offsetHSL(
                  (hash(index * 20 + item) - 0.5) * 0.25,
                  0.15,
                  (hash(item + index) - 0.5) * 0.3,
                ),
          flatShading: true,
        }),
      )
      add(
        new Mesh(craftGeometries[(item + index) % 3], material),
        -spread / 2 + (slot / Math.max(1, perRow - 1)) * spread,
        row === 0 ? 1.45 : row === 1 ? 2.15 : 1.27,
        row === 2 ? 0.95 : -0.85,
      )
    }

    // shop sign with the artisan's logo, standing on the roof
    add(new Mesh(geometry.board, shared.board), 0, 3.55, 0.35)
    const logoMaterial = track(new MeshBasicMaterial({ color: 0xffffff }))
    const logo = add(new Mesh(geometry.logo, logoMaterial), 0, 3.55, 0.42)
    textureLoader.load(stall.logo, (texture: Texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      track(texture)
      texture.colorSpace = SRGBColorSpace
      const image = texture.image as { width: number; height: number }
      const aspect = image.width / image.height
      // fit inside the board face (about 2.1 x 0.95)
      const widthScale = Math.min(2.1 / 0.95, aspect)
      logo.scale.set(widthScale, widthScale / aspect, 1)
      logoMaterial.map = texture
      if (stall.closed) logoMaterial.color.setScalar(0.5)
      logoMaterial.needsUpdate = true
    })

    // two lanterns hanging from the awning
    const glows: SpriteMaterial[] = []
    for (const side of [-1, 1]) {
      add(
        new Mesh(geometry.bulb, stall.closed ? shared.bulbOff : shared.bulbOn),
        side * 1.75,
        2.85,
        2.2,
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
      add(new Sprite(glowMaterial), side * 1.75, 2.85, 2.2).scale.setScalar(1.1)
      glows.push(glowMaterial)
    }

    // stand on the ring, facing the middle of the plaza
    const angle = index * step
    group.position.set(-Math.sin(angle) * radius, 0, -Math.cos(angle) * radius)
    group.rotation.y = angle
    world.add(group)

    return {
      group,
      glows,
      scale: 1,
      lift: 0,
      phase: hash(index + 80) * TAU,
      visible: true,
    }
  })

  // ---- Life in the water --------------------------------------------------
  const fishCount = high ? 48 : 18
  const fishGeometry = track(new ConeGeometry(0.09, 0.36, 5))
  fishGeometry.rotateX(Math.PI / 2)
  const fish = new InstancedMesh(
    fishGeometry,
    track(new MeshLambertMaterial({ color: 0xd8f8ff, emissive: 0x1a4c66 })),
    fishCount,
  )
  // four loose schools, each on its own loop around the plaza
  const fishPaths = Array.from({ length: fishCount }, (_, index) => {
    const school = index % 4
    return {
      radius: radius - 5 + school * 2.2 + hash(index + 100) * 1.5,
      height: 3 + school * 0.9 + hash(index + 101) * 0.8,
      speed: (0.06 + school * 0.015) * (school % 2 ? -1 : 1),
      offset: school * 1.7 + hash(index + 103) * 0.5,
      wobble: hash(index + 104) * TAU,
    }
  })
  world.add(fish)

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
  let rotation = -options.initialIndex * step
  let targetRotation = rotation
  let focusedIndex = options.initialIndex
  let visibleIds: Set<string> | null = null
  let dragging = false
  let dragStartX = 0
  let dragStartRotation = 0
  let dragMoved = 0
  let lastPointerX = 0
  let lastPointerTime = 0
  let flick = 0
  const pointer = new Vector2()
  const parallax = new Vector2()
  const raycaster = new Raycaster()
  const labelPoint = new Vector3()

  const isVisibleStall = (index: number) =>
    !visibleIds || visibleIds.has(stalls[index].id)
  const nearestRotationFor = (index: number) => {
    const base = -index * step
    return base + Math.round((rotation - base) / TAU) * TAU
  }
  const indexForRotation = (value: number) =>
    ((Math.round(-value / step) % count) + count) % count

  const setFocused = (index: number, notify: boolean) => {
    focusedIndex = index
    targetRotation = nearestRotationFor(index)
    if (notify) options.onFocusChange(index)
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
    const hits = raycaster.intersectObjects(
      stallStates.map((state) => state.group),
      true,
    )
    for (const hit of hits) {
      let node: Object3D | null = hit.object
      while (node && node.userData.index === undefined) node = node.parent
      if (node && isVisibleStall(node.userData.index as number)) {
        return node.userData.index as number
      }
    }
    return -1
  }

  const onPointerDown = (event: PointerEvent) => {
    dragging = true
    dragStartX = lastPointerX = event.clientX
    dragStartRotation = targetRotation
    dragMoved = 0
    flick = 0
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
        canvas.style.cursor =
          pick(event.clientX, event.clientY) >= 0 ? 'pointer' : 'grab'
      }
      return
    }
    const now = performance.now()
    const delta = event.clientX - dragStartX
    dragMoved = Math.max(dragMoved, Math.abs(delta))
    // drag right and the market turns right with your hand
    targetRotation =
      dragStartRotation - (delta / Math.max(rect.width, 1)) * 1.8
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
    if (dragMoved < 6) {
      const index = pick(event.clientX, event.clientY)
      if (index >= 0) setFocused(index, true)
      return
    }
    // a quick swipe carries on for a stall or two
    snap(targetRotation - Math.max(-1.6, Math.min(1.6, flick)) * step)
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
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
      // wide: the panel sits on the left, so the stall is framed right of centre
      Object.assign(framing, { distance: 11.5, height: 3.4, lookX: -2.4, lookY: 1.8 })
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
  let readyFired = false

  const render = (now: number) => {
    if (!inView || document.hidden) {
      running = false
      return
    }
    frameId = requestAnimationFrame(render)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += reducedMotion ? 0 : dt

    // Adaptive quality: if the first second runs slow, render fewer pixels
    if (frameTimes.length < 60) {
      frameTimes.push(dt)
      if (frameTimes.length === 60) {
        const median = [...frameTimes].sort((a, b) => a - b)[30]
        if (median > 1 / 40 && pixelRatio > 1) {
          pixelRatio = 1
          renderer.setPixelRatio(1)
          renderer.setSize(width, height, false)
        }
        if (median > 1 / 28) {
          particles.visible = false
          if (caustics) caustics.visible = false
        }
      }
    }

    const ease = (rate: number) =>
      reducedMotion ? 1 : 1 - Math.exp(-dt * rate)
    rotation += (targetRotation - rotation) * ease(dragging ? 12 : 4)
    world.rotation.y = rotation

    // swim in on load, then drift a little with the pointer
    intro += (1 - intro) * ease(1.4)
    camera.position.set(
      parallax.x * 0.6,
      framing.height +
        (1 - intro) * 3 -
        parallax.y * 0.3 +
        Math.sin(elapsed * 0.35) * 0.15,
      -radius + framing.distance + (1 - intro) * 8,
    )
    camera.lookAt(framing.lookX + parallax.x * 0.25, framing.lookY, -radius)

    stallStates.forEach((state, index) => {
      const focused = index === focusedIndex
      const targetScale = state.visible ? (focused ? 1.06 : 0.96) : 0.6
      const targetLift = state.visible ? 0 : -1.4
      state.scale += (targetScale - state.scale) * ease(6)
      state.lift += (targetLift - state.lift) * ease(5)
      state.group.scale.setScalar(state.scale)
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
      labelPoint.set(0, 4.35, 0.35)
      stallStates[focusedIndex].group.localToWorld(labelPoint)
      labelPoint.project(camera)
      const x = (labelPoint.x * 0.5 + 0.5) * width
      const y = (-labelPoint.y * 0.5 + 0.5) * height
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      label.style.opacity = labelPoint.z < 1 && intro > 0.85 ? '1' : '0'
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

    fishPaths.forEach((path, index) => {
      const t = elapsed * path.speed + path.offset
      const y = path.height + Math.sin(elapsed * 0.9 + path.wobble) * 0.3
      dummy.position.set(Math.sin(t) * path.radius, y, Math.cos(t) * path.radius)
      const ahead = t + 0.05 * Math.sign(path.speed)
      dummy.lookAt(
        Math.sin(ahead) * path.radius,
        y,
        Math.cos(ahead) * path.radius,
      )
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      fish.setMatrixAt(index, dummy.matrix)
    })
    fish.instanceMatrix.needsUpdate = true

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
      canvas.removeEventListener('pointercancel', onPointerUp)
      boulders.dispose()
      corals.dispose()
      kelp.dispose()
      fish.dispose()
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
