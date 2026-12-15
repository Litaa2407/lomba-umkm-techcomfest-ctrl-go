import {
  BufferAttribute,
  BufferGeometry,
  SphereGeometry,
} from 'three'

export type FishPath = {
  radius: number
  height: number
  speed: number
  offset: number
  wobble: number
}

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function makeFishGeometry() {
  const body = new SphereGeometry(1, 10, 7)
  body.scale(0.12, 0.075, 0.19)
  body.translate(0, 0, 0.025)
  const positions = Array.from(body.attributes.position.array)
  const indices = Array.from(body.index?.array ?? [])
  const addFin = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
  ) => {
    const offset = positions.length / 3
    positions.push(...a, ...b, ...c)
    indices.push(offset, offset + 1, offset + 2)
  }

  addFin([0, 0, -0.13], [0, 0.12, -0.32], [0, 0.025, -0.22])
  addFin([0, 0, -0.13], [0, 0.025, -0.22], [0, -0.025, -0.22])
  addFin([0, 0, -0.13], [0, -0.025, -0.22], [0, -0.12, -0.32])
  addFin([-0.055, 0.055, -0.06], [0, 0.15, -0.1], [0.055, 0.055, -0.03])
  addFin([-0.045, -0.05, -0.07], [0, -0.12, -0.12], [0.045, -0.05, -0.03])
  addFin([0.075, 0, 0.03], [0.21, 0.015, -0.04], [0.085, 0.04, -0.08])
  addFin([-0.075, 0, 0.03], [-0.21, 0.015, -0.04], [-0.085, 0.04, -0.08])

  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(positions), 3),
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  body.dispose()
  return geometry
}

export function makeFishPaths(count: number, radius: number): FishPath[] {
  return Array.from({ length: count }, (_, index) => {
    const school = index % 4
    return {
      radius: radius - 5 + school * 2.2 + hash(index + 100) * 1.5,
      height: 3 + school * 0.9 + hash(index + 101) * 0.8,
      speed: (0.06 + school * 0.015) * (school % 2 ? -1 : 1),
      offset: school * 1.7 + hash(index + 103) * 0.5,
      wobble: hash(index + 104) * Math.PI * 2,
    }
  })
}
