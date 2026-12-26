import { motion, useInView, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { THEMES } from './themes'

const { bg, fg, px, ub, tn, nx, ha } = THEMES['Tokyo Night']
const UNIT = 21
const mix = (colour: string, amount: number) => `color-mix(in srgb, ${colour} ${amount}%, ${bg})`

/** Isometric: x goes down right, z goes down left, y goes up. */
const project = (x: number, y: number, z: number) => ({
  x: (x - z) * 0.866 * UNIT,
  y: ((x + z) * 0.5 - y) * UNIT,
})
const points = (...corners: [number, number, number][]) =>
  corners.map((corner) => Object.values(project(...corner)).map((n) => n.toFixed(1))).join(' ')

type Size = [width: number, height: number, depth: number]

function Box({ size: [w, h, d], colour, glass = false }: { size: Size; colour: string; glass?: boolean }) {
  const [x, z] = [w / 2, d / 2]
  const line = { stroke: mix(colour, 100), strokeWidth: 1.4, strokeLinejoin: 'round' as const }
  const fill = (amount: number) => (glass ? colour : mix(colour, amount))
  const opacity = glass ? 0.16 : 1
  return (
    <>
      <polygon points={points([-x, h, z], [x, h, z], [x, 0, z], [-x, 0, z])} fill={fill(34)} fillOpacity={opacity} {...line} />
      <polygon points={points([x, h, z], [x, h, -z], [x, 0, -z], [x, 0, z])} fill={fill(22)} fillOpacity={opacity} {...line} />
      <polygon points={points([-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z])} fill={fill(52)} fillOpacity={opacity} {...line} />
    </>
  )
}

function At({ at, show = 1, delay = 0, children }: { at: [number, number, number]; show?: number; delay?: number; children: ReactNode }) {
  const target = { ...project(...at), opacity: show }
  return (
    <motion.g
      initial={target}
      animate={target}
      transition={{ type: 'spring', stiffness: 70, damping: 15, delay, opacity: { duration: 0.4, delay } }}
    >
      {children}
    </motion.g>
  )
}

const CUBES = Array.from({ length: 12 }, (_, i) => i)

/** Four systems become one, over and over. */
export default function Cover() {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref)
  const calm = useReducedMotion()
  const [one, setOne] = useState(false)

  useEffect(() => {
    if (calm) setOne(true)
    if (!inView || calm) return
    const timer = setInterval(() => setOne((now) => !now), 3200)
    return () => clearInterval(timer)
  }, [inView, calm])

  const gone = one ? 0 : 1
  const lift = one ? 4 : 0
  return (
    <svg ref={ref} viewBox="-275 -210 550 430" aria-hidden="true">
      <At at={[0, 0, 0]}>
        <Box size={[15, 0.5, 11]} colour={mix(fg, 45)} />
      </At>
      {[-5.6, -3.4].map((x) => (
        <At key={x} at={[x, 0.5, 4]}>
          <Box size={[1.4, 0.4, 1.8]} colour={mix(fg, 60)} />
        </At>
      ))}
      {[1.4, 4.2].map((x) => (
        <At key={x} at={[x, 0.5, 4]}>
          <Box size={[2.2, 0.6, 2.2]} colour={one ? nx : tn} />
        </At>
      ))}
      <At at={[one ? 9 : -0.4, 2.2, -1.4]} show={gone}>
        <Box size={[12, 0.4, 6.4]} colour={px} />
      </At>
      <At at={[-0.4, one ? 1.2 : 7, -1.4]} show={1 - gone}>
        <Box size={[12.4, 0.5, 6.4]} colour={nx} />
      </At>
      <At at={[-4, 2.6 + lift, -1.4]} show={gone}>
        <Box size={[3.8, 1.6, 5.2]} colour={ub} glass />
      </At>
      {CUBES.map((i) => {
        const [column, row] = [i % 3, Math.floor(i / 3)]
        const at: [number, number, number] = one
          ? [-5 + (i % 4) * 1.7, 1.7, -3.4 + Math.floor(i / 4) * 1.9]
          : [-5.1 + column * 1.1, 2.6, -3.2 + row * 1.2]
        return (
          <At key={i} at={at} delay={i * 0.035}>
            <Box size={[0.75, 0.75, 0.75]} colour={fg} />
          </At>
        )
      })}
      <At at={[-0.2, 2.6 + lift, -1.4]} show={gone}>
        <Box size={[2.4, 1.6, 5.2]} colour={tn} glass />
      </At>
      <At at={[one ? 3.9 : 3.4, one ? 1.7 : 2.6, -1.4]}>
        <Box size={[2, 1.6, 2]} colour={ha} />
      </At>
    </svg>
  )
}
