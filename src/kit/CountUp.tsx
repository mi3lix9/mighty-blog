import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

/** Counts up to a number the first time it is seen. The page itself always holds the real value. */
export function CountUp({ to, format }: { to: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 1 })
  const calm = useReducedMotion()

  useEffect(() => {
    if (!seen || calm) return
    const run = animate(0, to, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = format(Math.round(n))
      },
    })
    return () => {
      run.stop()
      if (ref.current) ref.current.textContent = format(to)
    }
  }, [seen, calm, to, format])

  return <span ref={ref}>{format(to)}</span>
}
