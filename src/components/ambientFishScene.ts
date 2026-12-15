import {
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  InstancedMesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { makeFishGeometry, makeFishPaths } from './artisans/fishGeometry'

type AmbientFishOptions = {
  baseDepth: number
  paused: boolean
  reducedMotion: boolean
}

export type AmbientFishController = {
  setBaseDepth: (depth: number) => void
  setPaused: (paused: boolean) => void
  setReducedMotion: (reducedMotion: boolean) => void
  dispose: () => void
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

export function createAmbientFishScene(
  canvas: HTMLCanvasElement,
  options: AmbientFishOptions,
): AmbientFishController {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  scene.add(new HemisphereLight(0xa8ecff, 0x0b2a4a, 1.7))
  const keyLight = new DirectionalLight(0xfff4e0, 1.6)
  keyLight.position.set(-6, 16, 4)
  scene.add(keyLight)

  const camera = new PerspectiveCamera(42, 1, 0.1, 120)
  camera.position.set(0, 4.5, 24)
  camera.lookAt(0, 3, 0)

  const fishCount = window.innerWidth < 700 ? 18 : 48
  const radius = Math.max(10, (12 * 6) / (Math.PI * 2))
  const fishPaths = makeFishPaths(fishCount, radius)
  const fishMaterial = new MeshLambertMaterial({
    color: 0xbfeaf5,
    emissive: 0x153b4d,
    side: DoubleSide,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  })
  const fish = new InstancedMesh(makeFishGeometry(), fishMaterial, fishCount)
  const eyeMaterial = new MeshBasicMaterial({
    color: 0x17313e,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })
  const fishEyes = new InstancedMesh(
    new SphereGeometry(0.018, 6, 4),
    eyeMaterial,
    fishCount * 2,
  )
  scene.add(fish, fishEyes)

  let width = 0
  let height = 0
  let maxScroll = 1
  let baseDepth = options.baseDepth
  let paused = options.paused
  let lastTime = performance.now()
  let depth = -1
  let frameId = 0
  let hasRendered = false
  let elapsed = 0
  let reducedMotion = options.reducedMotion
  const dummy = new Object3D()
  const eyeDummy = new Object3D()
  const eyePoint = new Vector3()

  const measure = () => {
    maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    )
  }

  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / Math.max(height, 1)
    camera.updateProjectionMatrix()
    measure()
  }

  const render = (now: number) => {
    frameId = requestAnimationFrame(render)
    if (paused && hasRendered) {
      lastTime = now
      return
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    if (!reducedMotion) elapsed += dt
    const scrollProgress =
      baseDepth +
      (window.scrollY / Math.max(maxScroll, 2600)) * (1 - baseDepth)
    depth =
      depth < 0
        ? scrollProgress
        : depth +
          (scrollProgress - depth) *
            (reducedMotion ? 1 : 1 - Math.exp(-dt * 2.2))
    const fishAlpha = 0.55 * clamp(1 - depth * 0.9, 0.12, 1)
    fishMaterial.opacity = fishAlpha
    eyeMaterial.opacity = fishAlpha * 0.9

    fishPaths.forEach((path, index) => {
      const t = elapsed * path.speed + path.offset
      const y =
        path.height +
        (reducedMotion
          ? 0
          : Math.sin(elapsed * 0.9 + path.wobble) * 0.3)
      dummy.position.set(
        Math.sin(t) * path.radius,
        y,
        Math.cos(t) * path.radius,
      )
      const ahead = t + 0.05 * Math.sign(path.speed)
      dummy.lookAt(
        Math.sin(ahead) * path.radius,
        y,
        Math.cos(ahead) * path.radius,
      )
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      fish.setMatrixAt(index, dummy.matrix)

      for (const side of [-1, 1]) {
        eyePoint
          .set(side * 0.065, 0.028, 0.12)
          .applyQuaternion(dummy.quaternion)
          .add(dummy.position)
        eyeDummy.position.copy(eyePoint)
        eyeDummy.updateMatrix()
        fishEyes.setMatrixAt(index * 2 + (side === -1 ? 0 : 1), eyeDummy.matrix)
      }
    })
    fish.instanceMatrix.needsUpdate = true
    fishEyes.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
    hasRendered = true
  }

  resize()
  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(document.body)
  window.addEventListener('resize', resize)
  frameId = requestAnimationFrame(render)

  return {
    setBaseDepth: (depth) => {
      baseDepth = depth
    },
    setPaused: (value) => {
      paused = value
    },
    setReducedMotion: (value) => {
      reducedMotion = value
    },
    dispose: () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', resize)
      fish.geometry.dispose()
      fishEyes.geometry.dispose()
      fishMaterial.dispose()
      eyeMaterial.dispose()
      renderer.dispose()
    },
  }
}
