import { barX, defineChart, stack } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart } from '@tanstack/react-charts'
import { useInView, useReducedMotion } from 'motion/react'
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { LANGUAGE, type Locale } from '#/i18n'
import { Choice } from '#/kit/Choice'
import { type Columns, DataTable } from '#/kit/DataTable'
import type { Copy } from '../copy/types'
import { MEMORY, MEMORY_COLOUR, type MemoryRow, type Moment } from '../data'
import { Legend, Rich, TICKS, Window } from '../ui'

const MOMENTS: Moment[] = ['before', 'after']
const STICKS = 8
const GB_PER_STICK = 16
type View = keyof Copy['memory']['views']
const VIEWS: View[] = ['sticks', 'chart', 'table']

/** The same 128 GB, seen three ways. */
export function Memory({ copy, locale }: { copy: Copy; locale: Locale }) {
  const { memory } = copy
  const [view, setView] = useState<View>('sticks')
  const [moment, setMoment, stage] = useBeforeThenAfter()
  const held = MEMORY.filter((row) => row[moment] > 0)

  return (
    <Window
      id="memory"
      file="btop: memory"
      aside="128 GB"
      command="btop"
      title={memory.title}
      body={memory.body}
      notes={
        <>
          <dl className="facts">
            {memory.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <span>{fact.from}</span>{' '}
                  <i aria-hidden="true">{LANGUAGE[locale].dir === 'rtl' ? '←' : '→'}</i>{' '}
                  <bdi>{fact.to}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <div className="controls">
            <Choice
              label={memory.view}
              value={view}
              onChange={setView}
              options={VIEWS.map((value) => ({ value, label: memory.views[value] }))}
            />
            {view === 'sticks' && (
              <Choice
                label={memory.when}
                value={moment}
                onChange={setMoment}
                options={MOMENTS.map((value) => ({ value, label: memory.moment[value] }))}
              />
            )}
          </div>
        </>
      }
    >
      <div className="memory-view" ref={stage}>
        {view === 'sticks' && (
          <>
            <Sticks moment={moment} />
            <Legend
              items={held.map((row) => ({
                label: memory.names[row.id],
                colour: MEMORY_COLOUR[row.id],
                value: `${row[moment]} GB`,
              }))}
            />
          </>
        )}
        {view === 'chart' && <MemoryChart copy={memory} rtl={LANGUAGE[locale].dir === 'rtl'} />}
        {view === 'table' && <MemoryTable copy={memory} />}
      </div>
    </Window>
  )
}

/** Shows "before" first, then frees the memory once the reader is looking. A click takes over. */
function useBeforeThenAfter() {
  const [moment, setMoment] = useState<Moment>('before')
  const touched = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const seen = useInView(stage, { once: true, amount: 0.6 })
  const calm = useReducedMotion()
  useEffect(() => {
    if (!seen) return
    const timer = setTimeout(() => !touched.current && setMoment('after'), calm ? 0 : 1100)
    return () => clearTimeout(timer)
  }, [seen, calm])
  const choose = (next: Moment) => {
    touched.current = true
    setMoment(next)
  }
  return [moment, choose, stage] as const
}

function Sticks({ moment }: { moment: Moment }) {
  const cells = MEMORY.flatMap((row) => Array<string>(row[moment]).fill(MEMORY_COLOUR[row.id]))
  return (
    <div className="sticks" aria-hidden="true">
      {Array.from({ length: STICKS }, (_, stick) => (
        <div key={stick} className="stick">
          {cells.slice(stick * GB_PER_STICK, (stick + 1) * GB_PER_STICK).map((colour, cell) => (
            <i
              key={cell}
              style={
                {
                  background: colour,
                  '--delay': `${(stick * GB_PER_STICK + cell) * 6}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function MemoryChart({ copy, rtl }: { copy: Copy['memory']; rtl: boolean }) {
  const chart = useMemo(() => {
    const rows = MOMENTS.flatMap((moment) =>
      MEMORY.filter((row) => row[moment] > 0).map((row) => ({
        key: `${moment} ${row.id}`,
        moment: copy.moment[moment],
        holder: copy.names[row.id],
        colour: MEMORY_COLOUR[row.id],
        gb: row[moment],
      })),
    )
    return defineChart({
      marks: [
        barX(rows, {
          id: 'memory',
          x: 'gb',
          y: 'moment',
          z: 'holder',
          key: 'key',
          fill: ({ colour }) => colour,
          layout: stack({ order: MEMORY.map((row) => copy.names[row.id]) }),
          stroke: 'var(--bg)',
          strokeWidth: 3,
          maxThickness: 72,
        }),
      ],
      scales: {
        x: {
          scale: () => scaleLinear().domain([0, 128]),
          grid: true,
          reverse: rtl,
          axis: {
            label: { text: 'GB', fontSize: 13 },
            tickLabels: TICKS,
            ticks: { values: [0, 32, 64, 96, 128] },
          },
        },
        y: {
          scale: () =>
            scaleBand<string>()
              .domain(MOMENTS.map((m) => copy.moment[m]))
              .padding(0.2),
          side: rtl ? 'right' : 'left',
          axis: { tickLabels: TICKS },
        },
      },
      tooltip: {
        use: tooltip,
        format: ({ datum }) => `${datum.holder}: \u2066${datum.gb} GB\u2069`,
      },
    })
  }, [copy, rtl])
  return (
    <>
      <div className="chart">
        <Chart
          definition={chart}
          height={250}
          initialWidth={1100}
          ariaLabel={copy.title}
          ariaDescription={copy.body}
        />
      </div>
      <Legend
        items={MEMORY.map((row) => ({ label: copy.names[row.id], colour: MEMORY_COLOUR[row.id] }))}
      />
    </>
  )
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

function MemoryTable({ copy }: { copy: Copy['memory'] }) {
  const columns = useMemo<Columns<MemoryRow>>(
    () => [
      {
        id: 'holder',
        header: copy.holder,
        accessorFn: (row) => copy.names[row.id],
        cell: ({ row }) => (
          <span className="keyed">
            <i style={{ background: MEMORY_COLOUR[row.original.id] }} />
            <Rich>{copy.names[row.original.id]}</Rich>
          </span>
        ),
      },
      ...MOMENTS.map((moment) => ({
        id: moment,
        header: copy.moment[moment],
        accessorFn: (row: MemoryRow) => row[moment],
        cell: ({ row }: { row: { original: MemoryRow } }) => <bdi>{row.original[moment]} GB</bdi>,
      })),
      {
        id: 'change',
        header: copy.change,
        accessorFn: (row) => row.after - row.before,
        cell: ({ row }) => <bdi>{signed(row.original.after - row.original.before)} GB</bdi>,
      },
    ],
    [copy],
  )
  return <DataTable caption={copy.title} columns={columns} data={MEMORY} rowId={(row) => row.id} />
}
