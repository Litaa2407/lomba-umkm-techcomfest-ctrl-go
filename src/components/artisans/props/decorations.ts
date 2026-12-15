import {
  BufferAttribute,
  BufferGeometry,
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Material,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Mesh,
  Object3D,
  Points,
  PlaneGeometry,
  PointsMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import type { EmblemContext } from './emblems'

type Pose = {
  x: number
  y: number
  z: number
  scale?: number | [number, number, number]
  rotation?: number
}

function mat(
  context: EmblemContext,
  key: string,
  create: () => Material,
): Material {
  if (context.closed) {
    return context.material(
      'closed-prop',
      () => new MeshLambertMaterial({ color: 0x999da1, flatShading: true }),
    )
  }
  return context.material(key, create)
}

function geo<T extends BufferGeometry>(
  context: EmblemContext,
  key: string,
  create: () => T,
) {
  return context.geometry(key, create)
}

function instances(
  parent: Group,
  geometry: BufferGeometry,
  material: Material,
  poses: Pose[],
) {
  if (poses.length === 0) return null
  const mesh = new InstancedMesh(geometry, material, poses.length)
  mesh.userData.clickTarget = true
  const dummy = new Object3D()
  poses.forEach((pose, index) => {
    dummy.position.set(pose.x, pose.y, pose.z)
    if (pose.rotation !== undefined) dummy.rotation.z = pose.rotation
    if (Array.isArray(pose.scale)) dummy.scale.set(...pose.scale)
    else dummy.scale.setScalar(pose.scale ?? 1)
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  })
  parent.add(mesh)
  return mesh
}

function addMesh(
  parent: Group,
  geometry: BufferGeometry,
  material: Material,
  x: number,
  y: number,
  z: number,
  scale?: [number, number, number],
  rotation = 0,
) {
  const mesh = new Mesh(geometry, material)
  mesh.userData.clickTarget = true
  mesh.position.set(x, y, z)
  if (scale) mesh.scale.set(...scale)
  mesh.rotation.z = rotation
  parent.add(mesh)
  return mesh
}

function pearlDecor(context: EmblemContext, group: Group) {
  const pearlGeometry = geo(
    context,
    'pearl-decor-sphere',
    () => new SphereGeometry(1, context.lowQuality ? 6 : 9, 6),
  )
  const pearlMaterial = mat(context, 'pearl-decor-material', () =>
    new MeshLambertMaterial({
      color: 0xfff4e9,
      emissive: 0x2a2119,
      flatShading: true,
    }),
  )
  const pinkMaterial = mat(context, 'pearl-decor-pink-material', () =>
    new MeshLambertMaterial({
      color: 0xf2c5d2,
      emissive: 0x26171b,
      flatShading: true,
    }),
  )
  const poses: Pose[] = []
  for (let index = 0; index < 19; index += 1) {
    const x = -1.65 + (index / 18) * 3.3
    poses.push({
      x,
      y: 2.24 - Math.sin((index / 18) * Math.PI) * 0.16,
      z: 2.18,
      scale: index % 4 === 0 ? 0.11 : 0.075,
    })
  }
  for (const x of [-1.75, 1.75]) {
    for (let bead = 0; bead < 8; bead += 1) {
      poses.push({
        x,
        y: 2.42 - bead * 0.19,
        z: 2.17,
        scale: bead % 4 === 3 ? 0.12 : 0.07,
      })
    }
  }
  for (const shelfX of [-1.2, -0.65, 0, 0.65, 1.2]) {
    for (let bead = 0; bead < 4; bead += 1) {
      poses.push({
        x: shelfX,
        y: 1.92 - bead * 0.16,
        z: -0.62,
        scale: bead === 3 ? 0.105 : 0.065,
      })
    }
  }
  if (!context.lowQuality) {
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2
      poses.push({
        x: Math.cos(angle) * 2.15,
        y: 0.48 + (index % 2) * 0.12,
        z: 1.2 + Math.sin(angle) * 1.35,
        scale: 0.09,
      })
    }
  }
  const cream: Pose[] = []
  const pink: Pose[] = []
  poses.forEach((pose, index) => {
    ;(index % 6 === 0 ? pink : cream).push(pose)
  })
  const creamMesh = instances(group, pearlGeometry, pearlMaterial, cream)
  instances(group, pearlGeometry, pinkMaterial, pink)

  const pulse = context.closed
    ? undefined
    : (elapsed: number) => {
        const material = pearlMaterial as MeshLambertMaterial
        material.emissiveIntensity = 0.12 + Math.sin(elapsed * 1.4) * 0.06
      }
  if (creamMesh) creamMesh.userData.clickTarget = true
  return pulse
}

function addSupplementalDecorations(
  kinds: string[],
  context: EmblemContext,
  group: Group,
  updates: ((elapsed: number) => void)[],
) {
  const wood = mat(context, 'supplemental-wood', () =>
    new MeshLambertMaterial({ color: 0x795037, flatShading: true }),
  )
  const gold = mat(context, 'supplemental-gold', () =>
    new MeshLambertMaterial({ color: 0xc98d36, flatShading: true }),
  )
  const cream = mat(context, 'supplemental-cream', () =>
    new MeshLambertMaterial({ color: 0xf3e7d2, flatShading: true }),
  )
  const green = mat(context, 'supplemental-green', () =>
    new MeshLambertMaterial({ color: 0x4d8752, flatShading: true }),
  )

  if (kinds.includes('canting-pots')) {
    const pot = geo(context, 'supp-canting-pot', () =>
      new CylinderGeometry(0.11, 0.16, 0.24, context.lowQuality ? 5 : 8),
    )
    const spout = geo(context, 'supp-canting-spout', () =>
      new CylinderGeometry(0.025, 0.045, 0.2, 5),
    )
    instances(
      group,
      pot,
      gold,
      [-0.75, 0, 0.75].map((x, index) => ({
        x,
        y: 1.28,
        z: 0.92,
        scale: [1, 1 + (index % 2) * 0.15, 1],
      })),
    )
    instances(
      group,
      spout,
      wood,
      [-0.75, 0, 0.75].map((x) => ({
        x: x + 0.15,
        y: 1.34,
        z: 0.92,
        rotation: -0.65,
      })),
    )
  }

  if (kinds.includes('cloth-line')) {
    const rail = geo(context, 'supp-cloth-rail', () =>
      new CylinderGeometry(0.025, 0.025, 2.3, 5),
    )
    const panel = geo(context, 'supp-cloth-panel', () => new PlaneGeometry(0.48, 0.76))
    const batik = mat(context, 'supp-cloth-pattern', () =>
      new MeshLambertMaterial({
        map: context.texture('supp-cloth-texture', 64, 64, (canvas) => {
          canvas.fillStyle = '#7a2e2a'
          canvas.fillRect(0, 0, 64, 64)
          canvas.strokeStyle = '#e5b84b'
          canvas.lineWidth = 2
          for (let y = -32; y < 96; y += 16) {
            canvas.beginPath()
            canvas.moveTo(0, y)
            canvas.lineTo(64, y + 32)
            canvas.stroke()
          }
        }),
        side: DoubleSide,
        flatShading: true,
      }),
    )
    addMesh(group, rail, wood, 0, 2.2, -0.79, undefined, Math.PI / 2)
    for (let index = 0; index < 3; index += 1) {
      const cloth = addMesh(group, panel, batik, -0.65 + index * 0.65, 1.72, -0.75)
      if (!context.lowQuality && !context.closed) {
        const phase = index
        updates.push((elapsed) => {
          cloth.rotation.z = Math.sin(elapsed * 1.1 + phase) * 0.025
        })
      }
    }
  }

  if (kinds.includes('carved-arch')) {
    const post = geo(context, 'supp-arch-post', () =>
      new CylinderGeometry(0.075, 0.09, 1.9, 6),
    )
    const arch = geo(context, 'supp-arch-top', () =>
      new TorusGeometry(0.65, 0.075, 5, 16, Math.PI),
    )
    instances(group, post, wood, [-1.12, 1.12].map((x) => ({ x, y: 1.45, z: -0.98 })))
    addMesh(group, arch, gold, 0, 2.38, -0.98, [1.75, 1.25, 1])
  }

  if (kinds.includes('old-lantern')) {
    const body = geo(context, 'supp-old-lantern', () => new BoxGeometry(0.22, 0.3, 0.2))
    const cap = geo(context, 'supp-lantern-cap', () => new ConeGeometry(0.18, 0.16, 4))
    const positions = [-0.9, 0.9].map((x) => ({ x, y: 2.05, z: 2.04 }))
    instances(group, body, gold, positions)
    instances(
      group,
      cap,
      wood,
      positions.map(({ x }) => ({ x, y: 2.28, z: 2.04 })),
    )
  }

  if (kinds.includes('apron-hook')) {
    const hook = geo(context, 'supp-apron-hook', () =>
      new TorusGeometry(0.1, 0.025, 4, 10, Math.PI),
    )
    const apron = geo(context, 'supp-apron', () => new ConeGeometry(0.3, 0.65, 4))
    const strap = geo(context, 'supp-apron-strap', () =>
      new CylinderGeometry(0.025, 0.025, 0.28, 4),
    )
    addMesh(group, hook, gold, -1.05, 2.12, -0.92)
    addMesh(group, apron, green, -1.05, 1.63, -0.92, [1.1, 1, 0.22])
    instances(
      group,
      strap,
      wood,
      [-1.22, -0.88].map((x) => ({ x, y: 1.96, z: -0.9, rotation: Math.PI / 2 })),
    )
  }

  if (kinds.includes('class-table')) {
    const top = geo(context, 'supp-class-tabletop', () => new BoxGeometry(1.45, 0.12, 0.65))
    const leg = geo(context, 'supp-class-table-leg', () => new BoxGeometry(0.09, 0.58, 0.09))
    const stool = geo(context, 'supp-class-stool', () => new BoxGeometry(0.34, 0.08, 0.34))
    addMesh(group, top, wood, 0, 0.96, 0.55)
    instances(
      group,
      leg,
      wood,
      [-0.58, 0.58].flatMap((x) =>
        [-0.22, 0.22].map((z) => ({ x, y: 0.63, z: 0.55 + z })),
      ),
    )
    instances(
      group,
      stool,
      gold,
      [-0.72, 0.72].map((x) => ({ x, y: 0.57, z: 1.22 })),
    )
    instances(
      group,
      leg,
      wood,
      [-0.82, -0.62, 0.62, 0.82].map((x) => ({ x, y: 0.31, z: 1.22 })),
    )
  }

  if (kinds.includes('drying-pots')) {
    const pot = geo(context, 'supp-drying-pot', () =>
      new CylinderGeometry(0.13, 0.17, 0.25, context.lowQuality ? 5 : 8),
    )
    instances(
      group,
      pot,
      gold,
      Array.from({ length: context.lowQuality ? 3 : 5 }, (_, index) => ({
        x: -1.15 + (index % 3) * 0.85,
        y: 2.14 - Math.floor(index / 3) * 0.23,
        z: -0.86,
        scale: [1, 1 + (index % 2) * 0.3, 1],
      })),
    )
  }

  if (kinds.includes('lotus-awning')) {
    const petal = geo(context, 'supp-lotus-awning-petal', () =>
      new SphereGeometry(1, context.lowQuality ? 5 : 7, 5),
    )
    const pink = mat(context, 'supp-lotus-petal', () =>
      new MeshLambertMaterial({ color: 0xf08aa8, flatShading: true }),
    )
    instances(
      group,
      petal,
      pink,
      Array.from({ length: 8 }, (_, index) => ({
        x: -1.7 + (index / 7) * 3.4,
        y: 2.35 - Math.sin((index / 7) * Math.PI) * 0.08,
        z: 2.2,
        scale: [0.2, 0.09, 0.08],
      })),
    )
  }

  if (kinds.includes('mini-frames')) {
    const frame = geo(context, 'supp-mini-frame', () => new BoxGeometry(0.38, 0.34, 0.06))
    const photo = geo(context, 'supp-mini-photo', () => new BoxGeometry(0.27, 0.23, 0.025))
    const positions = [-1.18, 1.18].map((x) => ({ x, y: 1.78, z: -0.98, scale: 1.2 }))
    instances(group, frame, wood, positions)
    instances(
      group,
      photo,
      cream,
      positions.map(({ x }) => ({ x, y: 1.78, z: -0.93, scale: 1.2 })),
    )
  }

  if (kinds.includes('keychain-mobile')) {
    const ring = geo(context, 'supp-keychain-ring', () => new TorusGeometry(0.12, 0.025, 4, 10))
    const charm = geo(context, 'supp-keychain-charm', () => new SphereGeometry(0.09, 6, 5))
    const cord = geo(context, 'supp-keychain-cord', () =>
      new CylinderGeometry(0.012, 0.012, 0.48, 4),
    )
    const rail = geo(
      context,
      'supp-keychain-display-rail',
      () => new BoxGeometry(1.35, 0.06, 0.06),
    )
    addMesh(group, rail, wood, 0, 2.22, -0.96)
    const xPositions = [-0.45, 0, 0.45]
    instances(group, cord, wood, xPositions.map((x) => ({ x, y: 1.98, z: -0.91 })))
    instances(group, ring, gold, xPositions.map((x) => ({ x, y: 1.72, z: -0.89 })))
    instances(
      group,
      charm,
      green,
      xPositions.map((x, index) => ({
        x,
        y: 1.5,
        z: -0.87,
        scale: 0.7 + (index % 2) * 0.2,
      })),
    )
  }

  if (kinds.includes('small-tree')) {
    const trunk = geo(context, 'supp-tree-trunk', () => new CylinderGeometry(0.07, 0.09, 0.42, 5))
    const tier = geo(context, 'supp-tree-tier', () => new ConeGeometry(0.42, 0.62, 6))
    addMesh(group, trunk, wood, -1.22, 1.12, 0.72)
    for (let index = 0; index < 3; index += 1) {
      addMesh(
        group,
        tier,
        green,
        -1.22,
        1.48 + index * 0.28,
        0.72,
        [1 - index * 0.18, 1, 0.72],
      )
    }
  }

  if (kinds.includes('shell-strings')) {
    const shell = geo(context, 'supp-shell', () => new SphereGeometry(1, 6, 4))
    const cord = geo(context, 'supp-shell-cord', () =>
      new CylinderGeometry(0.012, 0.012, 0.68, 4),
    )
    const xPositions = [-1.25, -0.42, 0.42, 1.25]
    instances(group, cord, wood, xPositions.map((x) => ({ x, y: 1.92, z: 2.14 })))
    instances(
      group,
      shell,
      cream,
      Array.from({ length: 12 }, (_, index) => ({
        x: xPositions[index % xPositions.length],
        y: 1.62 - Math.floor(index / xPositions.length) * 0.22,
        z: 2.17,
        scale: [0.13, 0.08, 0.04],
      })),
    )
  }

  if (kinds.includes('pendant-mobile')) {
    const loop = geo(context, 'supp-pendant-loop', () => new TorusGeometry(0.12, 0.025, 4, 10))
    const drop = geo(context, 'supp-pendant-drop', () => new ConeGeometry(0.09, 0.3, 5))
    const xPositions = [-0.9, 0, 0.9]
    instances(group, loop, gold, xPositions.map((x) => ({ x, y: 2.46, z: 2.16 })))
    instances(
      group,
      drop,
      wood,
      xPositions.map((x, index) => ({
        x,
        y: 2.16 - index * 0.12,
        z: 2.16,
        rotation: Math.PI,
      })),
    )
  }

  if (kinds.includes('tenun-awning')) {
    const awning = geo(context, 'supp-tenun-awning', () => new PlaneGeometry(3.75, 1.45))
    const stripes = mat(context, 'supp-tenun-awning-material', () =>
      new MeshLambertMaterial({
        map: context.texture('supp-tenun-awning-texture', 64, 64, (canvas) => {
          const colors = ['#2a6a7a', '#5aa8b0', '#9b754a', '#dcecef']
          colors.forEach((color, index) => {
            canvas.fillStyle = color
            canvas.fillRect(index * 16, 0, 9, 64)
          })
          canvas.strokeStyle = '#f2e5cf'
          canvas.lineWidth = 2
          for (let y = 0; y < 64; y += 8) {
            canvas.beginPath()
            canvas.moveTo(0, y)
            canvas.lineTo(64, y)
            canvas.stroke()
          }
        }),
        side: DoubleSide,
      }),
    )
    addMesh(group, awning, stripes, 0, 2.45, 2.17)
  }

  if (kinds.includes('sewing-machine')) {
    const base = geo(context, 'supp-sewing-machine-base', () => new BoxGeometry(0.56, 0.15, 0.3))
    const arm = geo(context, 'supp-sewing-machine-arm', () => new BoxGeometry(0.38, 0.12, 0.16))
    const wheel = geo(context, 'supp-sewing-machine-wheel', () => new TorusGeometry(0.12, 0.025, 4, 10))
    const dark = mat(context, 'supp-sewing-machine-dark', () =>
      new MeshLambertMaterial({ color: 0x343b3c, flatShading: true }),
    )
    addMesh(group, base, dark, -1.08, 1.34, -0.62)
    addMesh(group, arm, dark, -1.01, 1.52, -0.62)
    addMesh(group, wheel, gold, -0.72, 1.47, -0.59)
  }

  if (kinds.includes('wood-shavings')) {
    const curl = geo(context, 'supp-wood-shaving', () =>
      new TorusGeometry(0.075, 0.018, 4, 8, Math.PI * 1.55),
    )
    instances(
      group,
      curl,
      gold,
      Array.from({ length: context.lowQuality ? 4 : 6 }, (_, index) => ({
        x: index % 2 === 0 ? -1.48 + Math.floor(index / 2) * 0.12 : 1.48 - Math.floor(index / 2) * 0.12,
        y: 1.16,
        z: 0.78,
        scale: [0.65 + (index % 2) * 0.2, 0.7, 0.7],
        rotation: index * 0.7,
      })),
    )
  }

  if (kinds.includes('ceramic-flowers')) {
    const pot = geo(context, 'supp-ceramic-flower-pot', () =>
      new CylinderGeometry(0.11, 0.15, 0.22, 6),
    )
    const stem = geo(context, 'supp-ceramic-flower-stem', () =>
      new CylinderGeometry(0.018, 0.018, 0.42, 4),
    )
    instances(group, pot, cream, [-0.92, 0, 0.92].map((x) => ({ x, y: 1.24, z: 1.04 })))
    instances(
      group,
      stem,
      green,
      [-0.92, 0, 0.92].map((x, index) => ({
        x,
        y: 1.56,
        z: 1.04,
        rotation: (index - 1) * 0.12,
      })),
    )
  }
}

export function buildDecorations(
  kinds: string[],
  context: EmblemContext,
): { group: Group; update?: (elapsed: number) => void } {
  const group = new Group()
  group.userData.clickTarget = true
  const updates: ((elapsed: number) => void)[] = []

  if (kinds.some((kind) => kind.startsWith('pearl-'))) {
    const update = pearlDecor(context, group)
    if (update) updates.push(update)
    return { group, update: (elapsed) => updates.forEach((tick) => tick(elapsed)) }
  }

  const leafGeometry = geo(
    context,
    'theme-decor-leaf',
    () => new SphereGeometry(1, context.lowQuality ? 5 : 8, 5),
  )
  const greenMaterial = mat(context, 'theme-decor-green', () =>
    new MeshLambertMaterial({
      color: 0x4d8752,
      emissive: 0x0b1a0d,
      emissiveIntensity: 0.02,
      flatShading: true,
    }),
  )
  const brownMaterial = mat(context, 'theme-decor-brown', () =>
    new MeshLambertMaterial({ color: 0x795037, flatShading: true }),
  )
  addSupplementalDecorations(kinds, context, group, updates)

  if (kinds.includes('mangrove-roots')) {
    const roots = geo(
      context,
      'theme-decor-root',
      () => new CylinderGeometry(0.035, 0.08, 1.2, 5),
    )
    instances(
      group,
      roots,
      brownMaterial,
      [-1.55, -1.1, 1.1, 1.55].map((x, index) => ({
        x,
        y: 0.84,
        z: 2.16,
        scale: [1, 1 + (index % 2) * 0.25, 1],
        rotation: (index % 2 ? 1 : -1) * 0.22,
      })),
    )
    instances(
      group,
      leafGeometry,
      greenMaterial,
      Array.from({ length: 10 }, (_, index) => ({
        x: -1.55 + (index % 5) * 0.77,
        y: 2.15 + Math.floor(index / 5) * 0.22,
        z: 2.17,
        scale: [0.2, 0.08, 0.12],
        rotation: (index % 2 ? 1 : -1) * 0.35,
      })),
    )
  }

  if (kinds.includes('floating-hyacinth')) {
    instances(
      group,
      leafGeometry,
      greenMaterial,
      Array.from({ length: context.lowQuality ? 6 : 12 }, (_, index) => {
        const angle = (index / (context.lowQuality ? 6 : 12)) * Math.PI * 2
        return {
          x: Math.cos(angle) * 2.1,
          y: 0.24,
          z: 1.1 + Math.sin(angle) * 1.45,
          scale: [0.22, 0.08, 0.18],
          rotation: angle,
        }
      }),
    )
    const flower = geo(
      context,
      'theme-decor-hyacinth-flower',
      () => new SphereGeometry(0.07, context.lowQuality ? 5 : 7, 5),
    )
    const purple = mat(context, 'theme-decor-purple', () =>
      new MeshLambertMaterial({ color: 0x9b6fd0, flatShading: true }),
    )
    instances(
      group,
      flower,
      purple,
      context.lowQuality
        ? []
        : Array.from({ length: 8 }, (_, index) => ({
            x: Math.cos(index * 0.8) * 2.1,
            y: 0.38 + index * 0.045,
            z: 1.1 + Math.sin(index * 0.8) * 1.45,
          })),
    )
  }

  if (kinds.includes('fairy-lights') && !context.lowQuality) {
    const lightGeometry = geo(
      context,
      'theme-decor-light',
      () => new SphereGeometry(0.08, 6, 5),
    )
    const lightMaterial = mat(context, 'theme-decor-light-material', () =>
      new MeshBasicMaterial({ color: 0xffd34f }),
    )
    instances(
      group,
      lightGeometry,
      lightMaterial,
      Array.from({ length: 12 }, (_, index) => ({
        x: -1.7 + (index / 11) * 3.4,
        y: 2.55 - Math.sin((index / 11) * Math.PI) * 0.2,
        z: 2.2,
      })),
    )
  }

  if (kinds.includes('snow-particles') && !context.lowQuality && !context.closed) {
    const positions = new Float32Array(24 * 3)
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2
      positions.set(
        [Math.sin(angle) * 1.5, 0.6 + (index % 6) * 0.34, 1.3],
        index * 3,
      )
    }
    const snowGeometry = geo(context, 'theme-decor-snow-geometry', () => {
      const buffer = new BufferGeometry()
      buffer.setAttribute('position', new BufferAttribute(positions, 3))
      return buffer
    })
    const snowMaterial = mat(context, 'theme-decor-snow-material', () =>
      new PointsMaterial({ color: 0xffffff, size: 0.045 }),
    )
    const snow = new Points(snowGeometry, snowMaterial)
    snow.userData.clickTarget = true
    group.add(snow)
  }

  if (kinds.includes('carved-panels')) {
    const panel = geo(context, 'theme-decor-carved-panel', () => new BoxGeometry(0.42, 0.62, 0.06))
    const inset = geo(context, 'theme-decor-carved-inset', () => new BoxGeometry(0.28, 0.46, 0.025))
    const carvedAccent = mat(context, 'theme-decor-carved-accent', () =>
      new MeshLambertMaterial({ color: 0xc98d36, flatShading: true }),
    )
    const positions = [-1.05, 0, 1.05]
    instances(
      group,
      panel,
      brownMaterial,
      positions.map((x) => ({ x, y: 2.02, z: -0.96 })),
    )
    instances(
      group,
      inset,
      carvedAccent,
      positions.map((x) => ({ x, y: 2.02, z: -0.92 })),
    )
  }

  if (kinds.includes('flower-garland') || kinds.includes('ceramic-flowers')) {
    const petals = geo(
      context,
      'theme-decor-flower-petal',
      () => new SphereGeometry(1, 6, 4),
    )
    const flowerMaterial = mat(context, 'theme-decor-flower', () =>
      new MeshLambertMaterial({ color: 0xe7bd55, flatShading: true }),
    )
    instances(
      group,
      petals,
      flowerMaterial,
      Array.from({ length: 12 }, (_, index) => {
        const x = index < 6 ? -1.72 : 1.72
        return {
          x,
          y: 1.1 + (index % 6) * 0.25,
          z: 2.18,
          scale: [0.12, 0.06, 0.08],
          rotation: (index % 6) * 0.4,
        }
      }),
    )
  }

  if (kinds.includes('peneleh-bunting') || kinds.includes('leaf-bunting')) {
    const flag = geo(
      context,
      'theme-decor-flag',
      () => new ConeGeometry(0.12, 0.34, 3),
    )
    const buntingMaterial = mat(context, 'theme-decor-bunting', () =>
      new MeshLambertMaterial({ color: kinds.includes('leaf-bunting') ? 0x4d8752 : 0xe8643c, flatShading: true }),
    )
    instances(
      group,
      flag,
      buntingMaterial,
      Array.from({ length: 7 }, (_, index) => ({
        x: -1.4 + (index / 6) * 2.8,
        y: 2.22 - Math.sin((index / 6) * Math.PI) * 0.18,
        z: 2.17,
        rotation: Math.PI,
      })),
    )
  }

  if (kinds.includes('woven-baskets')) {
    const basketBandMaterial = mat(context, 'theme-decor-woven-basket-band-material', () =>
      new MeshLambertMaterial({ color: 0xc28b52, flatShading: true }),
    )
    const basket = geo(
      context,
      'theme-decor-woven-basket',
      () => new CylinderGeometry(0.15, 0.22, 0.3, context.lowQuality ? 6 : 9, 1, true),
    )
    const band = geo(
      context,
      'theme-decor-woven-basket-band',
      () => new TorusGeometry(0.19, 0.025, 4, context.lowQuality ? 8 : 12),
    )
    instances(
      group,
      basket,
      brownMaterial,
      [-1.38, 1.38].map((x) => ({ x, y: 0.53, z: 1.24 })),
    )
    instances(
      group,
      band,
      basketBandMaterial,
      [-1.38, 1.38].flatMap((x) =>
        [0.44, 0.54, 0.64].map((y) => ({ x, y, z: 1.4 })),
      ),
    )
  }

  if (kinds.includes('pearl-post-strings')) {
    const accent = mat(context, 'theme-decor-accent', () =>
      new MeshLambertMaterial({ color: 0xfff4e9, flatShading: true }),
    )
    const bead = geo(
      context,
      'theme-decor-accent-bead',
      () => new SphereGeometry(1, context.lowQuality ? 5 : 7, 5),
    )
    instances(
      group,
      bead,
      accent,
      Array.from({ length: 10 }, (_, index) => ({
        x: -1.6 + (index % 5) * 0.8,
        y: 0.35 + Math.floor(index / 5) * 0.13,
        z: 2.25,
        scale: 0.16,
      })),
    )
  }

  if (kinds.includes('spools')) {
    const spool = geo(
      context,
      'theme-decor-spool',
      () => new CylinderGeometry(0.09, 0.09, 0.16, 6),
    )
    instances(
      group,
      spool,
      brownMaterial,
      [-0.25, 0, 0.25].map((x, index) => ({
        x: 1.04 + x,
        y: 1.36,
        z: -0.62,
        scale: [1, 1 + (index % 2) * 0.2, 1],
      })),
    )
  }

  if (kinds.includes('chisels')) {
    const tool = geo(
      context,
      'theme-decor-tool',
      () => new CylinderGeometry(0.04, 0.04, 0.44, 5),
    )
    const rail = geo(
      context,
      'theme-decor-tool-rail',
      () => new BoxGeometry(0.88, 0.06, 0.06),
    )
    addMesh(group, rail, brownMaterial, 1.18, 2.03, -0.96)
    instances(
      group,
      tool,
      brownMaterial,
      Array.from({ length: 3 }, (_, index) => ({
        x: 0.88 + index * 0.3,
        y: 1.7,
        z: -0.91,
        rotation: (index - 1) * 0.12,
      })),
    )
  }

  const pulse = context.closed
    ? undefined
    : (elapsed: number) => {
        const light = greenMaterial as MeshLambertMaterial
        light.emissiveIntensity = 0.02 + Math.sin(elapsed * 0.8) * 0.015
      }
  return {
    group,
    update: updates.length ? (elapsed) => updates.forEach((tick) => tick(elapsed)) : pulse,
  }
}
