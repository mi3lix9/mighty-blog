import { Color, type Group, type Mesh, MeshStandardMaterial } from 'three'
import type { Palette } from '../themes'
import type { CableId, DeviceId, PartId } from './keyframes'
import { mix, outline, type Paint, type PaintedMaterial, shade, surface, tint } from './paint'

export interface Part {
  group: Group | null
  materials: Map<string, PaintedMaterial>
  opacity: number
}

/** Everything the animation moves or recolours, collected while the scene mounts. */
export class Rig {
  readonly parts = new Map<string, Part>()
  readonly strips = new Map<DeviceId, MeshStandardMaterial>()
  readonly fans: Group[] = []
  readonly cubes: Mesh[] = []
  readonly cables = new Map<CableId, { tube: Mesh; pulse: Mesh; shape: string }>()
  readonly labels = new Map<PartId, HTMLElement>()
  readonly owners = { none: new Color(), px: new Color(), ub: new Color(), tn: new Color(), nx: new Color(), ha: new Color() }
  /** Where faded parts go: a little above the background. */
  readonly faded = { software: new Color(), hardware: new Color() }

  part(id: string): Part {
    let part = this.parts.get(id)
    if (!part) this.parts.set(id, (part = { group: null, materials: new Map(), opacity: 1 }))
    return part
  }

  surface(part: string, paint: Paint, opacity = 1) {
    return this.cached(part, `surface ${paint.towards} ${paint.amount} ${opacity}`, () =>
      surface(paint, opacity),
    )
  }

  outline(part: string, paint: Paint) {
    return this.cached(part, `outline ${paint.towards} ${paint.amount}`, () => outline(paint))
  }

  private cached(part: string, key: string, make: () => PaintedMaterial) {
    const { materials } = this.part(part)
    let material = materials.get(key)
    if (!material) materials.set(key, (material = make()))
    return material
  }

  strip(id: DeviceId) {
    let strip = this.strips.get(id)
    if (!strip) this.strips.set(id, (strip = new MeshStandardMaterial({ transparent: true, roughness: 0.55 })))
    return strip
  }

  paint(palette: Palette) {
    for (const { materials } of this.parts.values())
      for (const material of materials.values())
        mix(material.userData.base, palette, material.userData.paint)
    for (const id of ['px', 'ub', 'tn', 'nx', 'ha'] as const) mix(this.owners[id], palette, tint(id))
    mix(this.owners.none, palette, shade(0.42))
    mix(this.faded.software, palette, shade(0.2))
    mix(this.faded.hardware, palette, shade(0.13))
  }
}
