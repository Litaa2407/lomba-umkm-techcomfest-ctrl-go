import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type ColorRepresentation,
} from 'three'
import type { EmblemKind } from '../shopThemes'

export type EmblemContext = {
  lowQuality: boolean
  closed: boolean
  geometry: <T extends BufferGeometry>(
    key: string,
    create: () => T,
  ) => T
  material: <T extends Material>(
    key: string,
    create: () => T,
  ) => T
  texture: (
    key: string,
    width: number,
    height: number,
    paint: (context: CanvasRenderingContext2D) => void,
  ) => CanvasTexture
}

type InstancePose = {
  x: number
  y: number
  z: number
  scale?: number | [number, number, number]
  rotation?: number
}

function getMaterial(
  context: EmblemContext,
  key: string,
  create: () => Material,
) {
  if (context.closed) {
    return context.material(
      'closed-prop',
      () => new MeshLambertMaterial({ color: 0x999da1, flatShading: true }),
    )
  }
  return context.material(key, create)
}

function getGeometry<T extends BufferGeometry>(
  context: EmblemContext,
  key: string,
  create: () => T,
) {
  return context.geometry(key, create)
}

function addInstances(
  parent: Group,
  geometry: BufferGeometry,
  material: Material,
  poses: InstancePose[],
) {
  const mesh = new InstancedMesh(geometry, material, poses.length)
  mesh.userData.clickTarget = true
  const dummy = new Object3D()
  poses.forEach((pose, index) => {
    dummy.position.set(pose.x, pose.y, pose.z)
    if (pose.rotation !== undefined) dummy.rotation.z = pose.rotation
    if (Array.isArray(pose.scale)) {
      dummy.scale.set(...pose.scale)
    } else {
      dummy.scale.setScalar(pose.scale ?? 1)
    }
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  })
  parent.add(mesh)
  return mesh
}

function flatEmblem(
  context: EmblemContext,
  group: Group,
  colors: number[],
  kind: EmblemKind,
) {
  const sphere = getGeometry(
    context,
    `emblem-${kind}-sphere`,
    () => new SphereGeometry(0.2, context.lowQuality ? 6 : 9, 6),
  )
  const cone = getGeometry(
    context,
    `emblem-${kind}-cone`,
    () => new ConeGeometry(0.14, 0.48, context.lowQuality ? 5 : 7),
  )
  const material = (index: number) =>
    getMaterial(context, `emblem-${kind}-${index}`, () =>
      new MeshLambertMaterial({
        color: colors[index % colors.length] as ColorRepresentation,
        flatShading: true,
      }),
    )

  if (kind === 'batik-flower' || kind === 'peneleh-flower' || kind === 'lotus') {
    const backGeometry = getGeometry(
      context,
      `emblem-${kind}-back`,
      () => new CircleGeometry(0.58, context.lowQuality ? 16 : 24),
    )
    const back = new Mesh(backGeometry, material(kind === 'batik-flower' ? 2 : 1))
    back.scale.set(1.25, 0.82, 1)
    back.position.z = -0.08
    back.userData.clickTarget = true
    group.add(back)
    addInstances(
      group,
      cone,
      material(0),
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return {
          x: Math.cos(angle) * 0.4,
          y: Math.sin(angle) * 0.4,
          z: 0,
          scale: kind === 'lotus' ? 0.9 : 0.78,
          rotation: angle - Math.PI / 2,
        }
      }),
    )
    if (kind !== 'batik-flower') {
      addInstances(
        group,
        cone,
        material(1),
        Array.from({ length: 6 }, (_, index) => {
          const angle = (index / 6) * Math.PI * 2 + Math.PI / 6
          return {
            x: Math.cos(angle) * 0.22,
            y: Math.sin(angle) * 0.22,
            z: 0.08,
            scale: 0.58,
            rotation: angle - Math.PI / 2,
          }
        }),
      )
    }
    const center = new Mesh(sphere, material(2))
    center.position.set(0, 0, 0.16)
    center.scale.setScalar(0.2)
    center.userData.clickTarget = true
    group.add(center)
    return
  }

  if (kind === 'mangrove') {
    const leafGeometry = getGeometry(
      context,
      'emblem-mangrove-leaf',
      () => new SphereGeometry(0.3, context.lowQuality ? 5 : 8, 5),
    )
    addInstances(
      group,
      leafGeometry,
      material(0),
      Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2
        return {
          x: Math.cos(angle) * 0.3,
          y: 0.26 + Math.sin(angle) * 0.28,
          z: (index % 2) * 0.06,
          scale: [0.42, 0.16, 0.13],
          rotation: angle,
        }
      }),
    )
    const podGeometry = getGeometry(
      context,
      'emblem-mangrove-pod',
      () => new CylinderGeometry(0.025, 0.06, 0.58, context.lowQuality ? 4 : 6),
    )
    addInstances(
      group,
      podGeometry,
      material(1),
      [-0.38, 0, 0.38].map((x, index) => ({
        x,
        y: -0.38,
        z: 0.05,
        rotation: (index - 1) * 0.16,
      })),
    )
    return
  }

  if (kind === 'water-hyacinth') {
    const leafGeometry = getGeometry(
      context,
      'emblem-water-hyacinth-leaf',
      () => new SphereGeometry(1, context.lowQuality ? 6 : 9, 6),
    )
    const stemGeometry = getGeometry(
      context,
      'emblem-water-hyacinth-stem',
      () => new CylinderGeometry(0.025, 0.035, 0.56, 5),
    )
    const petalGeometry = getGeometry(
      context,
      'emblem-water-hyacinth-petal',
      () => new SphereGeometry(1, context.lowQuality ? 6 : 9, 6),
    )
    const flowerCenterMaterial = getMaterial(
      context,
      'emblem-water-hyacinth-center',
      () =>
        new MeshLambertMaterial({
          color: 0xf2d66d,
          flatShading: true,
        }),
    )
    addInstances(
      group,
      leafGeometry,
      material(0),
      [
        { x: -0.34, y: -0.26, z: 0, scale: [0.34, 0.13, 0.17], rotation: -0.32 },
        { x: 0, y: -0.39, z: 0.02, scale: [0.37, 0.14, 0.18] },
        { x: 0.34, y: -0.26, z: 0, scale: [0.34, 0.13, 0.17], rotation: 0.32 },
        { x: -0.22, y: -0.02, z: 0.03, scale: [0.3, 0.12, 0.16], rotation: -0.58 },
        { x: 0.22, y: -0.02, z: 0.03, scale: [0.3, 0.12, 0.16], rotation: 0.58 },
      ],
    )
    const stem = new Mesh(stemGeometry, material(0))
    stem.position.set(0, 0.16, 0.05)
    stem.userData.clickTarget = true
    group.add(stem)
    addInstances(
      group,
      petalGeometry,
      material(1),
      [
        { x: -0.13, y: 0.48, z: 0.1, scale: [0.15, 0.1, 0.08] },
        { x: 0, y: 0.56, z: 0.11, scale: [0.14, 0.11, 0.08] },
        { x: 0.13, y: 0.48, z: 0.1, scale: [0.15, 0.1, 0.08] },
        { x: -0.09, y: 0.34, z: 0.1, scale: [0.14, 0.1, 0.08] },
        { x: 0.09, y: 0.34, z: 0.1, scale: [0.14, 0.1, 0.08] },
      ],
    )
    const flowerCenter = new Mesh(sphere, flowerCenterMaterial)
    flowerCenter.position.set(0, 0.43, 0.19)
    flowerCenter.scale.setScalar(0.3)
    flowerCenter.userData.clickTarget = true
    group.add(flowerCenter)
    return
  }

  if (kind === 'pottery') {
    const vaseGeometry = getGeometry(
      context,
      'emblem-pottery-vase',
      () =>
        new LatheGeometry(
          [
            new Vector2(0, 0),
            new Vector2(0.22, 0.04),
            new Vector2(0.34, 0.28),
            new Vector2(0.18, 0.58),
            new Vector2(0.12, 0.72),
            new Vector2(0.19, 0.78),
          ],
          context.lowQuality ? 8 : 14,
        ),
    )
    const vase = new Mesh(vaseGeometry, material(0))
    vase.position.y = -0.34
    vase.userData.clickTarget = true
    group.add(vase)
    return
  }

  if (kind === 'clay-characters') {
    const figure = getGeometry(
      context,
      'emblem-clay-character-sphere',
      () => new SphereGeometry(1, context.lowQuality ? 6 : 10, 7),
    )
    const centers = [-0.34, 0, 0.34]
    addInstances(
      group,
      figure,
      material(0),
      centers.flatMap((x) => [
        { x, y: -0.16, z: 0.06, scale: [0.23, 0.31, 0.16] },
        { x, y: 0.27, z: 0.08, scale: [0.19, 0.19, 0.16] },
      ]),
    )
    addInstances(
      group,
      figure,
      material(1),
      centers.map((x) => ({
        x,
        y: -0.18,
        z: 0.205,
        scale: [0.14, 0.15, 0.035],
      })),
    )
    addInstances(
      group,
      figure,
      material(2),
      centers.flatMap((x) => [
        { x: x - 0.055, y: 0.29, z: 0.225, scale: 0.027 },
        { x: x + 0.055, y: 0.29, z: 0.225, scale: 0.027 },
        { x, y: 0.22, z: 0.23, scale: [0.04, 0.018, 0.018] },
      ]),
    )
    const loopGeometry = getGeometry(
      context,
      'emblem-clay-character-loop',
      () => new TorusGeometry(0.12, 0.028, 5, context.lowQuality ? 10 : 14),
    )
    addInstances(
      group,
      loopGeometry,
      material(3),
      centers.map((x) => ({ x, y: 0.52, z: 0.09 })),
    )
    return
  }

  if (kind === 'snowman-penguin') {
    const figure = getGeometry(
      context,
      'emblem-winter-figure-sphere',
      () => new SphereGeometry(1, context.lowQuality ? 6 : 10, 7),
    )
    const snowmanX = -0.29
    const penguinX = 0.3
    addInstances(
      group,
      figure,
      material(0),
      [
        { x: snowmanX, y: -0.2, z: 0.06, scale: [0.23, 0.3, 0.15] },
        { x: snowmanX, y: 0.24, z: 0.08, scale: [0.16, 0.16, 0.14] },
        { x: penguinX, y: -0.2, z: 0.06, scale: [0.22, 0.3, 0.15] },
        { x: penguinX, y: 0.22, z: 0.08, scale: [0.16, 0.16, 0.14] },
        { x: penguinX, y: -0.22, z: 0.19, scale: [0.14, 0.2, 0.035] },
        { x: penguinX - 0.055, y: 0.27, z: 0.21, scale: [0.05, 0.06, 0.025] },
        { x: penguinX + 0.055, y: 0.27, z: 0.21, scale: [0.05, 0.06, 0.025] },
      ],
    )
    addInstances(
      group,
      figure,
      material(1),
      [
        { x: -0.29, y: 0.055, z: 0.19, scale: [0.32, 0.07, 0.045] },
        { x: -0.17, y: -0.055, z: 0.19, scale: [0.075, 0.18, 0.045] },
      ],
    )
    addInstances(
      group,
      figure,
      material(2),
      [
        { x: snowmanX - 0.055, y: 0.27, z: 0.22, scale: 0.027 },
        { x: snowmanX + 0.055, y: 0.27, z: 0.22, scale: 0.027 },
        { x: penguinX - 0.055, y: 0.27, z: 0.235, scale: 0.022 },
        { x: penguinX + 0.055, y: 0.27, z: 0.235, scale: 0.022 },
      ],
    )
    const cone = getGeometry(
      context,
      'emblem-winter-carrot',
      () => new ConeGeometry(0.07, 0.18, context.lowQuality ? 4 : 6),
    )
    addInstances(
      group,
      cone,
      material(3),
      [
        { x: snowmanX - 0.15, y: 0.23, z: 0.23, rotation: -Math.PI / 2 },
        { x: penguinX, y: 0.2, z: 0.22, rotation: -Math.PI / 2, scale: 0.65 },
        { x: -0.29, y: 0.52, z: 0.06, scale: 0.75 },
      ],
    )
    const hatBrim = getGeometry(
      context,
      'emblem-winter-hat-brim',
      () => new CylinderGeometry(0.17, 0.17, 0.055, context.lowQuality ? 6 : 10),
    )
    addInstances(group, hatBrim, material(1), [{ x: -0.29, y: 0.41, z: 0.06 }])
    const feet = getGeometry(
      context,
      'emblem-winter-feet',
      () => new SphereGeometry(1, context.lowQuality ? 5 : 8, 5),
    )
    addInstances(
      group,
      feet,
      material(3),
      [
        { x: penguinX - 0.1, y: -0.48, z: 0.13, scale: [0.09, 0.055, 0.08] },
        { x: penguinX + 0.1, y: -0.48, z: 0.13, scale: [0.09, 0.055, 0.08] },
      ],
    )
    return
  }

  if (kind === 'patchwork') {
    const squareGeometry = getGeometry(
      context,
      'emblem-patchwork-square',
      () => new BoxGeometry(0.38, 0.38, 0.09),
    )
    const patches = Array.from({ length: 9 }, (_, index) => {
      const x = (index % 3) - 1
      const y = Math.floor(index / 3) - 1
      return { x: x * 0.36, y: y * 0.36, z: 0, scale: 0.9 }
    })
    for (let color = 0; color < 3; color += 1) {
      addInstances(
        group,
        squareGeometry,
        material(color),
        patches.filter((_, index) => index % 3 === color),
      )
    }
  }
}

function buildPearlBrooch(context: EmblemContext, group: Group) {
  const pearl = getMaterial(context, 'pearl-emblem-pearl', () =>
    new MeshLambertMaterial({
      color: 0xfff5e8,
      emissive: 0x33231b,
      flatShading: true,
    }),
  )
  const gold = getMaterial(context, 'pearl-emblem-gold', () =>
    new MeshBasicMaterial({ color: 0xd3a13f }),
  )
  const crystal = getMaterial(context, 'pearl-emblem-crystal', () =>
    new MeshLambertMaterial({
      color: 0xe8f7ff,
      emissive: 0x20323b,
      transparent: true,
      opacity: 0.84,
      flatShading: true,
      side: DoubleSide,
    }),
  )
  const petals = getGeometry(
    context,
    'pearl-emblem-petal',
    () => new ConeGeometry(0.15, 0.46, context.lowQuality ? 5 : 7),
  )
  const pearlGeometry = getGeometry(
    context,
    'pearl-emblem-round',
    () => new SphereGeometry(1, context.lowQuality ? 6 : 10, 7),
  )
  const crystalGeometry = getGeometry(
    context,
    'pearl-emblem-crystal-shape',
    () => new IcosahedronGeometry(1, 0),
  )

  const flowerCenter = { x: 0, y: 0.12, z: 0.16 }
  const outerPetals = Array.from({ length: 6 }, (_, index) => {
    const angle = (index / 6) * Math.PI * 2
    return {
      x: flowerCenter.x + Math.cos(angle) * 0.36,
      y: flowerCenter.y + Math.sin(angle) * 0.36,
      z: flowerCenter.z,
      scale: [0.9, 1, 0.48] as [number, number, number],
      rotation: angle - Math.PI / 2,
    }
  })
  const innerPetals = Array.from({ length: 6 }, (_, index) => {
    const angle = (index / 6) * Math.PI * 2 + Math.PI / 6
    return {
      x: flowerCenter.x + Math.cos(angle) * 0.22,
      y: flowerCenter.y + Math.sin(angle) * 0.22,
      z: flowerCenter.z + 0.08,
      scale: [0.56, 0.68, 0.42] as [number, number, number],
      rotation: angle - Math.PI / 2,
    }
  })
  addInstances(group, petals, pearl, [...outerPetals, ...innerPetals])

  const pearlPoses: InstancePose[] = [
    { x: -0.92, y: 0.47, z: 0.1, scale: 0.2 },
    { x: 0.88, y: 0.48, z: 0.1, scale: 0.19 },
    { x: -0.62, y: 0.78, z: 0.08, scale: 0.14 },
    { x: 0.58, y: 0.76, z: 0.08, scale: 0.14 },
    { x: -0.83, y: 0.08, z: 0.1, scale: 0.12 },
    { x: 0.8, y: -0.04, z: 0.1, scale: 0.13 },
    { x: -0.62, y: -0.42, z: 0.12, scale: 0.1 },
    { x: -0.44, y: -0.58, z: 0.12, scale: 0.09 },
    { x: -0.22, y: -0.68, z: 0.12, scale: 0.08 },
    { x: 0.02, y: -0.72, z: 0.12, scale: 0.08 },
    { x: 0.2, y: -0.67, z: 0.12, scale: 0.08 },
    { x: 0.38, y: -0.56, z: 0.12, scale: 0.09 },
    { x: 0.56, y: -0.4, z: 0.12, scale: 0.1 },
    { x: -0.1, y: 0.97, z: 0.08, scale: [0.13, 0.24, 0.13] },
  ]
  addInstances(group, pearlGeometry, pearl, pearlPoses)

  const crystalPoses: InstancePose[] = [
    { x: -0.68, y: 0.26, z: 0.17, scale: 0.11, rotation: 0.3 },
    { x: 0.64, y: 0.23, z: 0.17, scale: 0.11, rotation: -0.2 },
    { x: -0.09, y: -0.97, z: 0.15, scale: 0.105, rotation: 0.1 },
    { x: 0.12, y: -1.18, z: 0.15, scale: 0.09, rotation: 0.1 },
    { x: -0.09, y: -1.38, z: 0.15, scale: 0.075, rotation: 0.1 },
    { x: 0.12, y: -1.38, z: 0.15, scale: 0.075, rotation: 0.1 },
  ]
  addInstances(group, crystalGeometry, crystal, crystalPoses)

  const goldPoses: InstancePose[] = [
    { x: flowerCenter.x, y: flowerCenter.y, z: 0.36, scale: 0.1 },
    ...Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2
      return {
        x: Math.cos(angle) * 1.03,
        y: 0.26 + Math.sin(angle) * 0.86,
        z: 0.14,
        scale: 0.055,
      }
    }),
    { x: -0.09, y: -1.53, z: 0.16, scale: 0.06 },
    { x: 0.12, y: -1.53, z: 0.16, scale: 0.06 },
  ]
  addInstances(group, pearlGeometry, gold, goldPoses)

  const tails = new Group()
  tails.userData.clickTarget = true
  group.add(tails)
  const strands: Group[] = []
  for (const x of [-0.1, 0.12]) {
    const strand = new Group()
    strand.position.set(x, -0.76, 0.12)
    tails.add(strand)
    strands.push(strand)
  }
  return (elapsed: number) => {
    group.rotation.y = Math.sin(elapsed * 0.45) * 0.4
    strands.forEach((strand, index) => {
      strand.rotation.z = Math.sin(elapsed * 1.2 + index) * 0.08
    })
  }
}

function buildWoodPendant(context: EmblemContext, group: Group) {
  const wood = getMaterial(context, 'wood-pendant-wood', () =>
    new MeshLambertMaterial({ color: 0x9e5e30, flatShading: true }),
  )
  const sage = getMaterial(context, 'wood-pendant-sage', () =>
    new MeshLambertMaterial({ color: 0x8d9b69, flatShading: true }),
  )
  const blue = getMaterial(context, 'wood-pendant-blue', () =>
    new MeshLambertMaterial({ color: 0x354858, flatShading: true }),
  )
  const dark = getMaterial(context, 'wood-pendant-dark-stone', () =>
    new MeshLambertMaterial({ color: 0x352a25, flatShading: true }),
  )
  const amber = getMaterial(context, 'wood-pendant-amber-stone', () =>
    new MeshLambertMaterial({ color: 0xb77b38, flatShading: true }),
  )
  const bead = getGeometry(
    context,
    'wood-pendant-bead',
    () => new SphereGeometry(1, context.lowQuality ? 5 : 8, 5),
  )
  const dropGeometry = getGeometry(
    context,
    'wood-pendant-drop',
    () =>
      new LatheGeometry(
        [
          new Vector2(0.015, 0),
          new Vector2(0.085, 0.08),
          new Vector2(0.16, 0.24),
          new Vector2(0.17, 0.38),
          new Vector2(0.11, 0.52),
          new Vector2(0.08, 0.58),
        ],
        context.lowQuality ? 6 : 10,
      ),
  )
  const nuggetColors: { material: Material; poses: InstancePose[] }[] = [
    { material: dark, poses: [] },
    { material: amber, poses: [] },
  ]
  const ringCount = context.lowQuality ? 16 : 24
  for (let index = 0; index < ringCount; index += 1) {
    const angle = (index / ringCount) * Math.PI * 2
    const radius = 0.48 + (index % 3) * 0.025
    const pose = {
      x: Math.cos(angle) * radius,
      y: 0.47 + Math.sin(angle) * radius * 0.88,
      z: 0.08,
      scale: 0.09 + (index % 4) * 0.015,
      rotation: angle * 0.4,
    }
    nuggetColors[index % 2].poses.push(pose)
  }
  nuggetColors.forEach(({ material, poses }) =>
    addInstances(group, bead, material, poses),
  )
  const greenPoses = Array.from({ length: context.lowQuality ? 10 : 16 }, (_, index) => {
    const angle = (index / (context.lowQuality ? 10 : 16)) * Math.PI * 2
    const radius = index % 2 ? 0.28 : 0.16
    return {
      x: Math.cos(angle) * radius,
      y: 0.47 + Math.sin(angle) * radius * 0.9,
      z: 0.2,
      scale: 0.075 + (index % 3) * 0.012,
    }
  })
  addInstances(group, bead, sage, greenPoses)
  const center = new Mesh(bead, blue)
  center.position.set(0, 0.47, 0.24)
  center.scale.set(0.21, 0.19, 0.12)
  center.userData.clickTarget = true
  group.add(center)

  const drops = context.lowQuality ? 3 : 5
  addInstances(
    group,
    dropGeometry,
    wood,
    Array.from({ length: drops }, (_, index) => {
      const t = index / Math.max(1, drops - 1)
      const x = (t - 0.5) * 1.25
      return {
        x,
        y: -0.22 - (index === 0 || index === 2 ? 0.7 : 0.42) + t * 0.05,
        z: 0.12,
        scale: [0.72, index === 0 || index === 2 ? 1 : 0.78, 0.65],
        rotation: (t - 0.5) * 0.22,
      }
    }),
  )
  const capPoses = Array.from({ length: drops }, (_, index) => {
    const t = index / Math.max(1, drops - 1)
    return { x: (t - 0.5) * 1.25, y: -0.2, z: 0.2, scale: 0.07 }
  })
  addInstances(group, bead, amber, capPoses)
  const loopGeometry = getGeometry(
    context,
    'wood-pendant-loop',
    () => new TorusGeometry(0.14, 0.025, 5, 14),
  )
  const loop = new Mesh(loopGeometry, wood)
  loop.position.set(0, 1.12, 0.05)
  loop.userData.clickTarget = true
  group.add(loop)
  return (elapsed: number) => {
    group.rotation.z = Math.sin(elapsed * 0.7) * 0.06
  }
}

function buildClockTexture(context: EmblemContext) {
  return context.texture('kawo-clock-dial', 256, 256, (canvas) => {
    canvas.fillStyle = '#f9f7ef'
    canvas.beginPath()
    canvas.arc(128, 128, 126, 0, Math.PI * 2)
    canvas.fill()
    canvas.textAlign = 'center'
    canvas.textBaseline = 'middle'
    canvas.fillStyle = '#171a1c'
    canvas.font = 'bold 25px Georgia, serif'
    for (let hour = 1; hour <= 12; hour += 1) {
      const angle = (hour / 12) * Math.PI * 2 - Math.PI / 2
      canvas.fillText(
        String(hour),
        128 + Math.cos(angle) * 92,
        128 + Math.sin(angle) * 92,
      )
    }
    canvas.strokeStyle = '#333333'
    canvas.lineWidth = 2
    for (let tick = 0; tick < 60; tick += 1) {
      const angle = (tick / 60) * Math.PI * 2
      const outer = 112
      const inner = tick % 5 === 0 ? 99 : 105
      canvas.beginPath()
      canvas.moveTo(128 + Math.cos(angle) * inner, 128 + Math.sin(angle) * inner)
      canvas.lineTo(128 + Math.cos(angle) * outer, 128 + Math.sin(angle) * outer)
      canvas.stroke()
    }
  })
}

function buildKawoClocks(context: EmblemContext, group: Group) {
  const clockPositions = [
    { x: -0.68, y: 3.55, z: 0.56, scale: 0.43 },
    { x: -0.88, y: 2.12, z: -0.99, scale: 0.31 },
    { x: 0.88, y: 2.12, z: -0.99, scale: 0.31 },
  ]
  const wood = getMaterial(context, 'kawo-clock-wood', () =>
    new MeshLambertMaterial({ color: 0x8a4a2a, flatShading: true }),
  )
  const highlight = getMaterial(context, 'kawo-clock-highlight', () =>
    new MeshLambertMaterial({ color: 0xb5784a, flatShading: true }),
  )
  const gold = getMaterial(context, 'kawo-clock-gold', () =>
    new MeshLambertMaterial({ color: 0xd9a830, flatShading: true }),
  )
  const dialMaterial = getMaterial(context, 'kawo-clock-dial-material', () =>
    new MeshBasicMaterial({ map: buildClockTexture(context), side: DoubleSide }),
  )
  const handMaterial = getMaterial(context, 'kawo-clock-hands', () =>
    new MeshBasicMaterial({ color: 0x151719 }),
  )
  const secondMaterial = getMaterial(context, 'kawo-clock-second-hand', () =>
    new MeshBasicMaterial({ color: 0x9a2725 }),
  )
  const ray = getGeometry(context, 'kawo-clock-ray', () => {
    const shape = new Shape()
    shape.moveTo(-0.1, 0.58)
    shape.quadraticCurveTo(-0.2, 0.82, -0.08, 1.04)
    shape.quadraticCurveTo(0.15, 0.95, 0.1, 0.79)
    shape.quadraticCurveTo(0.07, 0.68, 0.13, 0.57)
    shape.lineTo(-0.1, 0.58)
    return new ShapeGeometry(shape)
  })
  const ring = getGeometry(
    context,
    'kawo-clock-wood-ring',
    () => new TorusGeometry(0.69, 0.115, context.lowQuality ? 5 : 8, 32),
  )
  const dial = getGeometry(
    context,
    'kawo-clock-dial-geometry',
    () => new CircleGeometry(0.59, context.lowQuality ? 20 : 32),
  )
  const stud = getGeometry(
    context,
    'kawo-clock-stud',
    () => new BoxGeometry(0.035, 0.11, 0.04),
  )
  const rayCount = context.lowQuality ? 10 : 16
  const rays = new InstancedMesh(ray, wood, rayCount + 2 * 8)
  const rings = new InstancedMesh(ring, highlight, 3)
  const dials = new InstancedMesh(dial, dialMaterial, 3)
  const studCount = context.lowQuality ? 12 : 20
  const studs = new InstancedMesh(stud, gold, studCount * 3)
  for (const mesh of [rays, rings, dials, studs]) {
    mesh.userData.clickTarget = true
    group.add(mesh)
  }

  const dummy = new Object3D()
  let rayIndex = 0
  clockPositions.forEach((clock, clockIndex) => {
    const count = clockIndex === 0 ? rayCount : 8
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2
      dummy.position.set(clock.x, clock.y, clock.z)
      dummy.rotation.z = angle
      dummy.scale.setScalar(clock.scale)
      dummy.updateMatrix()
      rays.setMatrixAt(rayIndex++, dummy.matrix)

    }
    for (let index = 0; index < studCount; index += 1) {
      const studAngle = (index / studCount) * Math.PI * 2
      dummy.position.set(
        clock.x + Math.cos(studAngle) * 0.68 * clock.scale,
        clock.y + Math.sin(studAngle) * 0.68 * clock.scale,
        clock.z + 0.11,
      )
      dummy.rotation.set(0, 0, studAngle)
      dummy.scale.setScalar(clock.scale)
      dummy.updateMatrix()
      studs.setMatrixAt(clockIndex * studCount + index, dummy.matrix)
    }
    dummy.position.set(clock.x, clock.y, clock.z + 0.12)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.setScalar(clock.scale)
    dummy.updateMatrix()
    rings.setMatrixAt(clockIndex, dummy.matrix)
    dummy.position.z = clock.z + 0.2
    dummy.scale.setScalar(clock.scale)
    dummy.updateMatrix()
    dials.setMatrixAt(clockIndex, dummy.matrix)
  })
  rays.instanceMatrix.needsUpdate = true
  rings.instanceMatrix.needsUpdate = true
  dials.instanceMatrix.needsUpdate = true
  studs.instanceMatrix.needsUpdate = true

  const handGeometry = getGeometry(
    context,
    'kawo-clock-hand-geometry',
    () => new BoxGeometry(0.035, 1, 0.025),
  )
  const hourHands = new InstancedMesh(handGeometry, handMaterial, 3)
  const minuteHands = new InstancedMesh(handGeometry, handMaterial, 3)
  const secondHands = new InstancedMesh(handGeometry, secondMaterial, 3)
  for (const mesh of [hourHands, minuteHands, secondHands]) {
    mesh.userData.clickTarget = true
    group.add(mesh)
  }

  const setHand = (
    mesh: InstancedMesh,
    clockIndex: number,
    angle: number,
    length: number,
    zOffset: number,
  ) => {
    const clock = clockPositions[clockIndex]
    dummy.position.set(
      clock.x - Math.sin(angle) * length * clock.scale * 0.5,
      clock.y + Math.cos(angle) * length * clock.scale * 0.5,
      clock.z + zOffset,
    )
    dummy.rotation.set(0, 0, angle)
    dummy.scale.set(clock.scale, length * clock.scale, clock.scale)
    dummy.updateMatrix()
    mesh.setMatrixAt(clockIndex, dummy.matrix)
  }
  const setTime = (hours: number, minutes: number, seconds: number) => {
    const hourAngle = -(((hours % 12) + minutes / 60) * Math.PI) / 6
    const minuteAngle = -((minutes + seconds / 60) * Math.PI) / 30
    const secondAngle = -(seconds * Math.PI) / 30
    for (let clockIndex = 0; clockIndex < 3; clockIndex += 1) {
      const hour = clockIndex === 0 ? hourAngle : -(10 + 10 / 60) * Math.PI / 6
      const minute = clockIndex === 0 ? minuteAngle : -(10 * Math.PI) / 30
      const second = clockIndex === 0 ? secondAngle : 0
      setHand(hourHands, clockIndex, hour, 0.34, 0.24)
      setHand(minuteHands, clockIndex, minute, 0.5, 0.25)
      setHand(secondHands, clockIndex, second, 0.55, 0.26)
    }
    hourHands.instanceMatrix.needsUpdate = true
    minuteHands.instanceMatrix.needsUpdate = true
    secondHands.instanceMatrix.needsUpdate = true
  }
  setTime(10, 10, 0)
  return {
    update: (elapsed: number) => {
      if (context.lowQuality || context.closed) return
      const now = new Date()
      const seconds = now.getSeconds() + now.getMilliseconds() / 1000
      setTime(now.getHours(), now.getMinutes() + seconds / 60, seconds)
      group.rotation.z = Math.sin(elapsed * 0.25) * 0.03
    },
  }
}

export function buildEmblem(
  kind: EmblemKind,
  context: EmblemContext,
): { group: Group; update?: (elapsed: number) => void } {
  const group = new Group()
  group.userData.clickTarget = true

  if (kind === 'carved-sun-clock') {
    group.position.set(0, 0, 0)
    const clockSet = buildKawoClocks(context, group)
    return {
      group,
      update: (elapsed) => clockSet.update(elapsed),
    }
  }

  const scaleByKind: Record<EmblemKind, number> = {
    'batik-flower': 0.56,
    mangrove: 0.68,
    'peneleh-flower': 0.56,
    'water-hyacinth': 0.82,
    pottery: 0.9,
    lotus: 0.56,
    'clay-characters': 0.82,
    'snowman-penguin': 0.82,
    'carved-sun-clock': 0.43,
    'ethnic-wood-pendant': 0.42,
    'pearl-flower-brooch': 0.36,
    patchwork: 0.74,
  }
  group.position.set(-0.68, 3.55, 0.56)
  group.scale.setScalar(scaleByKind[kind])
  if (kind === 'pearl-flower-brooch') {
    return { group, update: buildPearlBrooch(context, group) }
  }

  if (kind === 'ethnic-wood-pendant') {
    return { group, update: buildWoodPendant(context, group) }
  }

  const palettes: Record<EmblemKind, number[]> = {
    'batik-flower': [0xe8b84a, 0xf3d36a, 0x29221e],
    mangrove: [0x4f945a, 0x9b713a, 0xe8b84a],
    'peneleh-flower': [0xf4c430, 0xe8643c, 0x267ac4],
    'water-hyacinth': [0x72bd5b, 0x9b6fd0],
    pottery: [0xc9774a, 0x8a5a3a],
    lotus: [0xf08aa8, 0xfff0f4, 0xf4c430],
    'clay-characters': [0xc97455, 0x79a6c8, 0x243b4a, 0xd4a64d],
    'snowman-penguin': [0xfff7ee, 0xc9302c, 0x263944, 0xf2a13a],
    'carved-sun-clock': [0x8a4a2a, 0xb5784a],
    'ethnic-wood-pendant': [0x9e5e30, 0x354858],
    'pearl-flower-brooch': [0xfff5e8, 0xd3a13f],
    patchwork: [0xd87b48, 0x357c7a, 0xd2a44c],
  }
  flatEmblem(context, group, palettes[kind], kind)
  return { group }
}
