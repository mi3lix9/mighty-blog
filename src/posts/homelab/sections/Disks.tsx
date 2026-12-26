import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { type Columns, DataTable } from '#/kit/DataTable'
import type { Copy } from '../copy/types'
import { DISKS, type Disk, type DiskId, PARTNER, UNUSED } from '../data'
import { Rich, Window } from '../ui'

const LAYERS = ['system', 'apps', 'files'] as const
const MARK = { up: '●', down: '×', risk: '◐' }

/** The rack and the table are two views of one choice: which disk fails. */
export function Disks({ copy }: { copy: Copy }) {
  const { disks } = copy
  const [failed, setFailed] = useState<DiskId>('big1')
  const story = disks.each[failed]

  const columns = useMemo<Columns<Disk>>(
    () => [
      {
        id: 'disk',
        header: disks.disk,
        accessorKey: 'name',
        cell: ({ row }) => <bdi>{row.original.name}</bdi>,
      },
      { id: 'role', header: disks.role, accessorFn: (disk) => disks.each[disk.id].role },
      ...LAYERS.map((layer) => ({
        id: layer,
        header: disks[layer],
        accessorFn: (disk: Disk) => disk[layer],
        cell: ({ row }: { row: { original: Disk } }) => {
          const health = row.original[layer]
          return (
            <span className="health" data-health={health}>
              <i aria-hidden="true">{MARK[health]}</i>
              {disks.health[health]}
            </span>
          )
        },
      })),
    ],
    [disks],
  )

  return (
    <Window
      id="disks"
      file="zpool: status"
      aside="6 disks"
      command="zpool status"
      title={disks.title}
      body={disks.body}
      notes={
        <div className="outcome" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={failed}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <h3>{story.title}</h3>
              <p>
                <Rich>{story.body}</Rich>
              </p>
              <p>
                <Rich>{story.note}</Rich>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      }
    >
      <div className="rack">
        {DISKS.map(({ id, name }) => {
          const state = id === failed ? 'failed' : UNUSED.includes(id) ? 'idle' : 'online'
          return (
            <motion.button
              key={id}
              type="button"
              className="bay"
              data-state={state}
              data-saving={PARTNER[failed] === id || undefined}
              aria-pressed={id === failed}
              aria-label={`${name}, ${disks.each[id].role}: ${disks.fail}`}
              onClick={() => setFailed(id)}
              animate={{ y: id === failed ? 16 : 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            >
              <span className="bay-state">{disks.state[state]}</span>
              <span className="bay-name">
                <bdi>{name}</bdi>
                <small>{disks.each[id].role}</small>
              </span>
            </motion.button>
          )
        })}
      </div>
      <DataTable
        caption={disks.table}
        columns={columns}
        data={DISKS}
        rowId={(disk) => disk.id}
        picked={failed}
        onPick={(id) => setFailed(id as DiskId)}
      />
    </Window>
  )
}
