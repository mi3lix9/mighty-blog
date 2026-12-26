import {
  type ColumnDef,
  createSortedRowModel,
  type RowData,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'

export const tableKit = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})

export type Columns<Row extends RowData> = ColumnDef<typeof tableKit, Row, any>[]

const ARROW = { asc: '↑', desc: '↓' }

/** A sortable table. Pass `onPick` to let a row drive something else on the page. */
export function DataTable<Row extends RowData>({
  caption,
  columns,
  data,
  rowId,
  picked,
  onPick,
}: {
  caption: ReactNode
  /** Keep `columns` and `data` stable: module scope or useMemo. */
  columns: Columns<Row>
  data: readonly Row[]
  rowId: (row: Row) => string
  picked?: string
  onPick?: (id: string) => void
}) {
  const table = useTable({ features: tableKit, columns, data, getRowId: rowId })
  return (
    <div className="table-scroll">
      <table className="table">
        <caption>{caption}</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted()
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
                    }
                  >
                    <button type="button" onClick={header.column.getToggleSortingHandler()}>
                      <table.FlexRender header={header} />
                      <span aria-hidden="true">{sorted ? ARROW[sorted] : '↕'}</span>
                    </button>
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              data-picked={row.id === picked || undefined}
              data-pickable={onPick ? true : undefined}
              onClick={onPick && (() => onPick(row.id))}
            >
              {row.getAllCells().map((cell) => (
                <td key={cell.id}>
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
