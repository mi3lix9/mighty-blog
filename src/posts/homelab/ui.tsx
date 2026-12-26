import { useInView } from 'motion/react'
import { type ReactNode, useRef } from 'react'
import { SYSTEM_NAMES, type SystemId } from './themes'

const TOKENS = /(\{(?:px|ub|tn|nx|ha)\}|\d[\d,]* (?:GB|TB))/

/** Copy with coloured system names. Sizes like "16 GB" stay in order inside Arabic. */
export function Rich({ children }: { children: string }) {
  return children.split(TOKENS).map((piece, i) => {
    if (i % 2 === 0) return piece
    if (!piece.startsWith('{')) return <bdi key={i}>{piece}</bdi>
    const id = piece.slice(1, -1) as SystemId
    return (
      <bdi key={i} className="system" style={{ color: `var(--${id})` }}>
        {SYSTEM_NAMES[id]}
      </bdi>
    )
  })
}

/** Axis labels a little larger than the chart library's own. */
export const TICKS = { fontSize: 13 }

export function Prompt({ children }: { children: string }) {
  return (
    <p className="prompt" dir="ltr">
      <span aria-hidden="true">❯</span>
      <code>{children}</code>
    </p>
  )
}

/**
 * A tiled terminal window with two sides: words on one, the thing they explain (`children`) on the
 * other. `notes` go under the words. The window being read gets the bright border.
 */
export function Window({
  id,
  file,
  aside,
  command,
  title,
  body,
  notes,
  children,
}: {
  id: string
  file: string
  aside?: string
  command?: string
  title: string
  body?: string
  notes?: ReactNode
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const reading = useInView(ref, { margin: '-48% 0px -48% 0px' })
  return (
    <section id={id} ref={ref} className="window" data-active={reading || undefined}>
      <div className="window-body">
        <header dir="ltr" aria-hidden="true">
          <span>{file}</span>
          <span>{aside}</span>
        </header>
        <div className="window-content">
          <div className="words">
            {command && <Prompt>{command}</Prompt>}
            <h2>
              <Rich>{title}</Rich>
            </h2>
            {body && (
              <p>
                <Rich>{body}</Rich>
              </p>
            )}
            {notes}
          </div>
          <div className="graph">{children}</div>
        </div>
      </div>
    </section>
  )
}

export function Legend({ items }: { items: { label: string; colour: string; value?: string }[] }) {
  return (
    <ul className="legend">
      {items.map(({ label, colour, value }) => (
        <li key={label}>
          <i style={{ background: colour }} />
          <Rich>{label}</Rich>
          {value && <b dir="ltr">{value}</b>}
        </li>
      ))}
    </ul>
  )
}
