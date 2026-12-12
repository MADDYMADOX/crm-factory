import { ChartColumn, Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { downloadCsv } from '../../lib/csv'
import type { DayRange } from '../../store/selectors'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { useToast } from '../ui/Toast'

export interface ReportColumn<T> {
  header: string
  cell: (row: T) => ReactNode
  /** Unformatted value for the CSV file. */
  raw: (row: T) => string | number
  align?: 'right'
  /** Last line of the table: what to show, and the value for the CSV file. */
  total?: { cell: ReactNode; raw: string | number }
}

interface ReportCardProps<T> {
  title: string
  subtitle: string
  fileName: string
  range: DayRange
  rows: T[]
  rowKey: (row: T) => string
  columns: ReportColumn<T>[]
  isEmpty: boolean
  emptyText: string
  chart?: ReactNode
}

const headCell =
  'sticky top-0 border-b border-zinc-200 bg-white py-2 pr-4 text-xs font-medium whitespace-nowrap text-zinc-500 last:pr-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'

/** One report: an optional chart, the same numbers as a table, and a CSV export of that table. */
export function ReportCard<T>({
  title,
  subtitle,
  fileName,
  range,
  rows,
  rowKey,
  columns,
  isEmpty,
  emptyText,
  chart,
}: ReportCardProps<T>) {
  const toast = useToast()
  const hasTotals = columns.some((c) => c.total)

  const exportCsv = () => {
    const body = rows.map((row) => columns.map((c) => c.raw(row)))
    if (hasTotals) body.push(columns.map((c) => c.total?.raw ?? ''))
    downloadCsv(
      `${fileName}-${range.from}-to-${range.to}.csv`,
      columns.map((c) => c.header),
      body,
    )
    toast({ title: `${title} exported` })
  }

  return (
    <Card
      title={title}
      subtitle={subtitle}
      actions={
        <Button size="sm" icon={Download} onClick={exportCsv} disabled={isEmpty} aria-label={`Export ${title} as CSV`}>
          Export CSV
        </Button>
      }
    >
      {isEmpty ? (
        <EmptyState icon={ChartColumn} title="Nothing in this period" description={emptyText} />
      ) : (
        <>
          {chart && <div className="mb-4">{chart}</div>}
          <div className="relative max-h-80 overflow-auto">
            <table className="w-full text-sm" aria-label={title}>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th
                      key={c.header}
                      scope="col"
                      className={cn(headCell, c.align === 'right' ? 'text-right' : 'text-left')}
                    >
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className="transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  >
                    {columns.map((c) => (
                      <td
                        key={c.header}
                        className={cn(
                          'py-2 pr-4 whitespace-nowrap last:pr-0',
                          c.align === 'right' && 'text-right tabular-nums',
                        )}
                      >
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {hasTotals && (
                <tfoot>
                  <tr className="font-medium">
                    {columns.map((c) => (
                      <td
                        key={c.header}
                        className={cn(
                          'border-t border-zinc-200 py-2 pr-4 whitespace-nowrap last:pr-0 dark:border-zinc-800',
                          c.align === 'right' && 'text-right tabular-nums',
                        )}
                      >
                        {c.total?.cell}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
