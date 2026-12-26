import { animate, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { useWebGL } from '#/kit/webgl'
import type { DemoProps } from '../types'
import CoverDrawing from './CoverDrawing'
import { STEP_IDS } from './data'
import meta from './meta'
import { THEMES } from './themes'

const ServerModel = lazy(() => import('./story/ServerModel'))
/** The post's own colours, sitting on this page's gradient. */
const PALETTE = { ...THEMES['Tokyo Night'], bg: meta.colors.deep }
const LAST = STEP_IDS.length - 1
/** Every step twice, so the model rests on each one before it moves on. */
const RESTING = STEP_IDS.flatMap((_, step) => [step, step])

/** The whole story in fifteen seconds. A drawing stands in until the 3D model is ready. */
export default function Cover({ active }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { once: true, margin: '60% 0px' })
  const able = useWebGL()
  const calm = useReducedMotion()
  const progress = useMotionValue(0)

  useEffect(() => {
    if (calm) progress.set(LAST)
    if (!active || calm) return
    const run = animate(progress, RESTING, { duration: 15, repeat: Infinity, repeatDelay: 2 })
    return () => run.stop()
  }, [active, calm, progress])

  return (
    <div ref={ref} className="cover-model">
      {near && able ? (
        <Suspense fallback={<CoverDrawing />}>
          <ServerModel progress={progress} palette={PALETTE} labels={[]} alt="" />
        </Suspense>
      ) : (
        <CoverDrawing />
      )}
    </div>
  )
}
