import { useHotkeys } from '@tanstack/react-hotkeys'
import { Link } from '@tanstack/react-router'
import { LayoutGroup, motion, useInView } from 'motion/react'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { formatDate, type Locale, SITE } from '#/i18n'
import { LocaleSwitch } from '#/kit/LocaleSwitch'
import { WORK } from '#/work'
import { KINDS, type Kind, type Work } from '#/work/types'

type Filter = 'all' | Kind
const FILTERS: Filter[] = ['all', ...KINDS]
const paint = ({ colors }: Work) =>
  ({
    '--c': colors.main,
    '--side': colors.side,
    '--deep': colors.deep,
    '--glow': colors.glow,
  }) as CSSProperties

/**
 * Two sides that move together: who I am and everything I made on one, and on the other each
 * piece of work playing on its own full screen.
 */
export function Home({ locale }: { locale: Locale }) {
  const site = SITE[locale]
  const [filter, setFilter] = useState<Filter>('all')
  const shown = WORK.filter((work) => filter === 'all' || work.kind === filter)
  const [seen, setSeen] = useState(WORK[0]!.id)
  const at = Math.max(
    0,
    shown.findIndex((work) => work.id === seen),
  )
  const current = shown[at]!
  const reels = useRef<HTMLElement>(null)
  // Entrances are hidden states, so they only start once the page can also show them.
  const [live, setLive] = useState(false)
  useEffect(() => setLive(true), [])

  const show = (index: number) => {
    const work = shown[index]
    if (work) document.getElementById(work.id)?.scrollIntoView()
  }
  useHotkeys([
    { hotkey: 'J', callback: () => show(at + 1) },
    { hotkey: 'K', callback: () => show(at - 1) },
  ])

  const choose = (next: Filter) => {
    setFilter(next)
    reels.current?.scrollIntoView({ behavior: 'instant' })
  }

  return (
    <div className="home" style={paint(current)} data-live={live || undefined}>
      <div className="side">
        <header className="me">
          <h1>{site.name}</h1>
          <p>{site.intro}</p>
          <div className="me-links">
            <a href="https://github.com/mi3lix9">GitHub</a>
            <LocaleSwitch className="languages" />
          </div>
        </header>

        <div className="index">
          <LayoutGroup id="filters">
            <div className="filters" role="group" aria-label={site.filter}>
              {FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === filter}
                  onClick={() => choose(option)}
                >
                  {site.filters[option]}
                  {option === filter && <motion.i layoutId="filter" transition={SLIDE} />}
                </button>
              ))}
            </div>
          </LayoutGroup>
          <nav aria-label={site.home}>
            {shown.map((work) => (
              <a
                key={work.id}
                href={`#${work.id}`}
                aria-current={work === current ? 'true' : undefined}
              >
                {work === current && <motion.i layoutId="here" transition={SLIDE} />}
                <b>
                  <bdi>{work.text[locale].title}</bdi>
                </b>
                <time dateTime={work.date} dir="ltr">
                  {formatDate(work.date)}
                </time>
                <span>{work.text[locale].line}</span>
              </a>
            ))}
          </nav>
          <span className="index-progress" aria-hidden="true">
            <i style={{ scale: `${(at + 1) / shown.length} 1` }} />
          </span>
        </div>
      </div>

      <main ref={reels} className="reels">
        {shown.map((work, i) => (
          <Reel
            key={work.id}
            work={work}
            locale={locale}
            onSeen={setSeen}
            next={shown[i + 1]?.id}
          />
        ))}
      </main>
    </div>
  )
}

const SLIDE = { type: 'spring', stiffness: 420, damping: 36 } as const

function Reel({
  work,
  locale,
  onSeen,
  next,
}: {
  work: Work
  locale: Locale
  onSeen: (id: string) => void
  next?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const active = useInView(ref, { amount: 0.55 })
  const { title, body } = work.text[locale]
  const site = SITE[locale]
  useEffect(() => {
    if (active) onSeen(work.id)
  }, [active, onSeen, work.id])

  return (
    <section
      ref={ref}
      id={work.id}
      className="reel"
      style={paint(work)}
      data-active={active || undefined}
    >
      <div className="reel-body">
        <header>
          <h2>
            <bdi>{title}</bdi>
          </h2>
          <p>{body}</p>
        </header>
        <div className="reel-demo">
          <work.Demo active={active} locale={locale} />
        </div>
        <footer>
          {work.href ? (
            <a className="reel-open" href={work.href}>
              {site.project}
            </a>
          ) : (
            <Link className="reel-open" to="/$locale/$slug/" params={{ locale, slug: work.id }}>
              {site.read}
            </Link>
          )}
          {work.simulated && <small>{site.simulated}</small>}
          {next && (
            <a className="reel-next" href={`#${next}`} aria-label={site.next}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </a>
          )}
        </footer>
      </div>
    </section>
  )
}
