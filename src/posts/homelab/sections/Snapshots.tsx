import { type CSSProperties, useMemo, useState } from 'react'
import { LANGUAGE, type Locale } from '#/i18n'
import type { Copy } from '../copy/types'
import { SNAPSHOTS } from '../data'
import { Window } from '../ui'

const UNIT = { hourly: 'hour', daily: 'day', monthly: 'month' } as const
const STOPS = SNAPSHOTS.flatMap(({ kind, keep }) =>
  Array.from({ length: keep }, (_, i) => ({ kind, ago: i + 1 })),
)

/** Every snapshot sanoid keeps, as a line you can slide back to. */
export function Snapshots({ copy, locale }: { copy: Copy; locale: Locale }) {
  const { snapshots } = copy
  const [at, setAt] = useState(2)
  const stop = STOPS[at]!
  const phrase = useMemo(() => {
    const format = new Intl.RelativeTimeFormat(LANGUAGE[locale].intl, { numeric: 'always' })
    return ({ kind, ago }: (typeof STOPS)[number]) => format.format(-ago, UNIT[kind])
  }, [locale])
  const result = snapshots.result.replace('{when}', phrase(stop))

  return (
    <Window
      id="snapshots"
      file="sanoid: snapshots"
      aside={`${STOPS.length} kept`}
      command="zfs list -t snapshot"
      title={snapshots.title}
      body={snapshots.body}
      notes={<output className="snapshot-result">{result}</output>}
    >
      <div className="snapshots">
        <div className="snapshot-lines" aria-hidden="true">
          {STOPS.map(({ kind, ago }, i) => (
            <i
              key={`${kind} ${ago}`}
              data-kind={kind}
              data-passed={i < at || undefined}
              data-picked={i === at || undefined}
              style={{ '--near': Math.max(0, 1 - Math.abs(i - at) / 5) } as CSSProperties}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={STOPS.length - 1}
          value={at}
          aria-label={snapshots.slider}
          aria-valuetext={phrase(stop)}
          onChange={(event) => setAt(Number(event.target.value))}
        />
      </div>
      <ul className="snapshot-kinds">
        {SNAPSHOTS.map(({ kind, keep }) => (
          <li key={kind} data-current={stop.kind === kind || undefined} style={{ flexGrow: keep }}>
            {snapshots.kinds[kind]}
          </li>
        ))}
      </ul>
    </Window>
  )
}
