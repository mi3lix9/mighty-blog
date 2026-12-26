import { barY, defineChart, stack } from '@tanstack/charts'
import { motion } from '@tanstack/charts/motion'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart } from '@tanstack/react-charts'
import { useMemo } from 'react'
import { LANGUAGE, type Locale } from '#/i18n'
import type { Copy } from '../copy/types'
import { STAGE_IDS, VMS } from '../data'
import { SYSTEM_NAMES, type SystemId } from '../themes'
import { Legend, TICKS, Window } from '../ui'

const ORDER: SystemId[] = ['ub', 'tn', 'ha', 'nx']

/** One block per virtual machine, stacked for every stage. */
export function VmChart({ copy, locale }: { copy: Copy; locale: Locale }) {
  const rtl = LANGUAGE[locale].dir === 'rtl'
  const chart = useMemo(() => {
    const stages = STAGE_IDS.map((id) => copy.stages[id].stage)
    const blocks = STAGE_IDS.flatMap((id) =>
      VMS[id].map((vm) => ({
        key: `${id} ${vm}`,
        stage: copy.stages[id].stage,
        vm: SYSTEM_NAMES[vm],
        colour: `var(--${vm})`,
        one: 1,
      })),
    )
    return defineChart({
      marks: [
        barY(blocks, {
          id: 'vms',
          x: 'stage',
          y: 'one',
          z: 'vm',
          key: 'key',
          fill: ({ colour }) => colour,
          layout: stack({ order: ORDER.map((vm) => SYSTEM_NAMES[vm]) }),
          stroke: 'var(--bg)',
          strokeWidth: 3,
          maxThickness: 84,
        }),
      ],
      scales: {
        x: {
          scale: () => scaleBand<string>().domain(stages).padding(0.18),
          reverse: rtl,
          axis: { tickLabels: TICKS },
        },
        y: {
          scale: () => scaleLinear().domain([0, 4]),
          grid: true,
          side: rtl ? 'right' : 'left',
          axis: {
            label: { text: copy.vms.axis, fontSize: 13 },
            tickLabels: TICKS,
            ticks: { count: 4, format: (n: number) => n.toFixed(0) },
          },
        },
      },
      tooltip: { use: tooltip, format: ({ datum }) => `${datum.stage}: ${datum.vm}` },
      renderer: motion({
        initial: 'always',
        transition: { type: 'spring', stiffness: 120, damping: 18, mass: 1 },
      }),
    })
  }, [copy, rtl])

  return (
    <Window
      id="vms"
      file="qm: history"
      aside="6 stages"
      command="qm list"
      title={copy.vms.title}
      body={copy.vms.body}
      notes={
        <Legend items={ORDER.map((vm) => ({ label: SYSTEM_NAMES[vm], colour: `var(--${vm})` }))} />
      }
    >
      <div className="chart">
        <Chart definition={chart} height={300} initialWidth={1100} ariaLabel={copy.vms.chart} />
      </div>
    </Window>
  )
}
