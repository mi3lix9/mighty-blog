import { type MotionValue, useMotionValue, useReducedMotion } from 'motion/react'
import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { storyPosition } from './story-position'

interface Story {
  /** Whole number at rest on a step, a fraction while moving to the next one. */
  progress: MotionValue<number>
  active: number
  count: number
  goTo: (step: number) => void
  root: RefObject<HTMLElement | null>
}

const StoryContext = createContext<Story | null>(null)

export function useStory() {
  const story = use(StoryContext)
  if (!story) throw new Error('useStory must be used inside <StoryProvider>')
  return story
}

const NARROW = '(max-width: 820px)'
/** Where on the screen a step counts as "being read". Phones keep the stage on top. */
const readingLine = () => innerHeight * (matchMedia(NARROW).matches ? 0.74 : 0.5)

const stepCentres = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('[data-step]')].map((step) => {
    const box = (step.firstElementChild ?? step).getBoundingClientRect()
    return box.top + Math.min(box.height / 2, 140)
  })

/**
 * Turns scrolling into a story: `progress` drives a stage, `active` drives the page around it.
 * The provider sits above both, so a navigation bar can follow the story too.
 */
export function StoryProvider({ count, children }: { count: number; children: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  const progress = useMotionValue(0)
  const [active, setActive] = useState(0)
  const calm = useReducedMotion()

  useEffect(() => {
    const read = () => {
      if (!root.current) return
      const position = storyPosition(stepCentres(root.current), readingLine())
      setActive(Math.round(position.raw))
      progress.set(calm ? Math.round(position.eased) : position.eased)
    }
    read()
    addEventListener('scroll', read, { passive: true })
    addEventListener('resize', read)
    return () => {
      removeEventListener('scroll', read)
      removeEventListener('resize', read)
    }
  }, [calm, progress])

  const goTo = useCallback(
    (step: number) => {
      if (!root.current) return
      const target = Math.max(0, Math.min(count - 1, step))
      const centre = stepCentres(root.current)[target] ?? 0
      scrollTo({ top: target === 0 ? 0 : scrollY + centre - readingLine() + 2 })
    },
    [count],
  )

  const story = useMemo(
    () => ({ progress, active, count, goTo, root }),
    [progress, active, count, goTo],
  )
  return <StoryContext value={story}>{children}</StoryContext>
}

/** Two sides: the steps scroll on one while the stage stays on the other (on top, on phones). */
export function ScrollStory({ stage, children }: { stage: ReactNode; children: ReactNode }) {
  const { root } = useStory()
  return (
    <section className="story" ref={root}>
      <div className="story-stage">{stage}</div>
      <div className="story-steps">{children}</div>
    </section>
  )
}

export function Step({
  index,
  className = '',
  children,
}: {
  index: number
  className?: string
  children: ReactNode
}) {
  const { active } = useStory()
  return (
    <article
      data-step={index}
      data-active={active === index || undefined}
      className={`story-step ${className}`}
    >
      {children}
    </article>
  )
}
