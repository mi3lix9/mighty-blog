import { BoxGeometry, CylinderGeometry, EdgesGeometry, ExtrudeGeometry, Shape } from 'three'

/** A rounded slab standing on y = 0. */
export function slab(width: number, height: number, depth: number, radius = 0.16) {
  const x = width / 2
  const y = depth / 2
  const r = Math.min(radius, x, y)
  const shape = new Shape()
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.quadraticCurveTo(x, -y, x, -y + r)
  shape.lineTo(x, y - r)
  shape.quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y)
  shape.quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r)
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  return new ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 6,
  }).rotateX(-Math.PI / 2)
}

export const box = (width: number, height: number, depth: number) =>
  new BoxGeometry(width, height, depth)

export const disc = (radius: number, height: number, sides = 40, top = radius) =>
  new CylinderGeometry(top, radius, height, sides)

export const edges = (geometry: ConstructorParameters<typeof EdgesGeometry>[0], angle = 32) =>
  new EdgesGeometry(geometry, angle)
