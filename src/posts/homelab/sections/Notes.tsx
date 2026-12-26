import { useCallback } from 'react'
import { formatNumber, type Locale } from '#/i18n'
import { CountUp } from '#/kit/CountUp'
import type { Copy } from '../copy/types'
import { CHECKS, SETTINGS } from '../data'
import { Rich, Window } from '../ui'

export function Settings({ copy }: { copy: Copy }) {
  return (
    <Window
      id="settings"
      file="nvim: configuration.nix"
      aside="excerpt"
      command="nvim configuration.nix"
      title={copy.settings.title}
    >
      <ol className="settings">
        {SETTINGS.map(({ id, code }) => (
          <li key={id}>
            <code dir="ltr">
              {code
                .split(/("[^"]*"|\btrue\b)/)
                .map((piece, i) => (i % 2 ? <em key={i}>{piece}</em> : piece))}
            </code>
            <p>
              <Rich>{copy.settings.each[id]}</Rich>
            </p>
          </li>
        ))}
      </ol>
    </Window>
  )
}

export function Checks({ copy, locale }: { copy: Copy; locale: Locale }) {
  const format = useCallback((n: number) => formatNumber(n, locale), [locale])
  return (
    <Window
      id="checks"
      file="diff: old and new"
      aside="0 differences"
      command="diff --brief old new"
      title={copy.checks.title}
      body={copy.checks.body}
    >
      <ul className="checks">
        {CHECKS.map(({ id, value, unit }) => (
          <li key={id}>
            <strong dir="ltr">
              <CountUp to={value} format={format} />
              {unit}
            </strong>
            <p>
              <Rich>{copy.checks.each[id]}</Rich>
            </p>
          </li>
        ))}
      </ul>
    </Window>
  )
}

export function Lessons({ copy }: { copy: Copy }) {
  return (
    <Window id="lessons" file="notes: learned" aside="3 notes" title={copy.lessons.title}>
      <div className="lessons">
        {copy.lessons.each.map(({ title, body }) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </Window>
  )
}
