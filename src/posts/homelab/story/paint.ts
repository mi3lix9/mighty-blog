import { Color, LineBasicMaterial, MeshStandardMaterial } from 'three'
import type { Palette } from '../themes'

/** A colour written as "this far from the background towards that palette colour". */
export interface Paint {
  towards: keyof Palette
  amount: number
}

export const shade = (amount: number): Paint => ({ towards: 'fg', amount })
export const tint = (towards: keyof Palette, amount = 1): Paint => ({ towards, amount })

export const mix = (target: Color, palette: Palette, { towards, amount }: Paint) =>
  target.set(palette.bg).lerpColors(SCRATCH_A.set(palette.bg), SCRATCH_B.set(palette[towards]), amount)
const SCRATCH_A = new Color()
const SCRATCH_B = new Color()

export type PaintedMaterial = (MeshStandardMaterial | LineBasicMaterial) & {
  userData: { paint: Paint; base: Color; opacity: number }
}

const painted = <M extends MeshStandardMaterial | LineBasicMaterial>(
  material: M,
  paint: Paint,
  opacity: number,
) => {
  material.userData = { paint, base: new Color(), opacity }
  return material as M & PaintedMaterial
}

export const surface = (paint: Paint, opacity = 1) =>
  painted(
    new MeshStandardMaterial({
      roughness: 0.55,
      transparent: true,
      opacity,
      depthWrite: opacity > 0.5,
      // Pushes faces back a little, so edges drawn on top never flicker.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    paint,
    opacity,
  )

/** The outline of a surface: the same colour, further from the background. */
export const outline = ({ towards, amount }: Paint) => {
  const opacity = 0.85
  const lifted = towards === 'fg' ? Math.min(0.85, amount + 0.32) : amount >= 0.5 ? 1 : amount + 0.35
  return painted(
    new LineBasicMaterial({ transparent: true, opacity }),
    { towards, amount: lifted },
    opacity,
  )
}
