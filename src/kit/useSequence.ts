import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

/**
 * Counts from 0 to `end` while `active`, then stays there. Coming back starts it again.
 * `pauses[i]` is the wait before step i + 1. Calling `set` takes over from the sequence.
 */
export function useSequence(active: boolean, pauses: readonly number[]) {
  const end = pauses.length
  const calm = useReducedMotion()
  const [step, setStep] = useState(0)
  const [taken, setTaken] = useState(false)

  useEffect(() => {
    if (active) return
    setStep(0)
    setTaken(false)
  }, [active])

  useEffect(() => {
    if (!active || taken || step >= end) return
    const timer = setTimeout(() => setStep(calm ? end : step + 1), calm ? 0 : pauses[step])
    return () => clearTimeout(timer)
  }, [active, taken, step, end, calm, pauses])

  const set = (next: number) => {
    setTaken(true)
    setStep(next)
  }
  return [step, set] as const
}
