import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { IconButton } from './Button'
import { Checkbox, Select } from './Fields'
import { muted, surface } from './styles'

export interface Column<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  /** Makes the column sortable. Empty values always sort last. */
  sortValue?: (row: T) => string | number | undefined
  align?: 'left' | 'right'
  className?: string
  /** For action columns: header text is only read by screen readers. */
  hideHeader?: boolean
}

interface Sort {
  key: string
  dir: 'asc' | 'desc'
}

interface DataTableProps<T> {
  label: string
  columns: Column<T>[]
  rows: T[]
  rowLabel: (row: T) => string
  onRowClick: (row: T) => void
  empty: ReactNode
  initialSort?: Sort
  selected?: Set<string>
  onSelectedChange?: (ids: Set<string>) => void
}

const PAGE_SIZES = ['10', '25', '50']

const compare = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'en', { numeric: true })

export function DataTable<T extends { id: string }>({
  label,
  columns,
  rows,
  rowLabel,
  onRowClick,
  empty,
  initialSort,
  selected,
  onSelectedChange,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<Sort | undefined>(initialSort)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const sorted = useMemo(() => {
    const value = columns.find((c) => c.key === sort?.key)?.sortValue
    if (!sort || !value) return rows
    const direction = sort.dir === 'asc' ? 1 : -1
    const blank = (v: string | number | undefined) => v === undefined || v === ''
    return [...rows].sort((a, b) => {
      const x = value(a)
      const y = value(b)
      if (blank(x) || blank(y)) return Number(blank(x)) - Number(blank(y))
      return compare(x!, y!) * direction
    })
  }, [rows, columns, sort])

  if (rows.length === 0) return <div className={cn('rounded-xl shadow-sm', surface)}>{empty}</div>

  const pages = Math.ceil(sorted.length / pageSize)
  const current = Math.min(page, pages - 1)
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize)
  const selectable = selected && onSelectedChange
  const checkedCount = selected ? visible.filter((row) => selected.has(row.id)).length : 0

  const toggle = (ids: string[], on: boolean) => {
    const next = new Set(selected)
    for (const id of ids) {
      if (on) next.add(id)
      else next.delete(id)
    }
    onSelectedChange?.(next)
  }
  const sortBy = (key: string) => {
    setPage(0)
    setSort((s) => ({ key, dir: s?.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))
  }

  return (
    <div className={cn('overflow-hidden rounded-xl shadow-sm', surface)}>
      <div className="max-h-[calc(100dvh-13rem)] relative min-h-40 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-sm" aria-label={label}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className={cn(headCell, 'w-10 pr-0 pl-4')}>
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={checkedCount === visible.length}
                    indeterminate={checkedCount > 0 && checkedCount < visible.length}
                    onChange={(e) => toggle(visible.map((row) => row.id), e.target.checked)}
                  />
                </th>
              )}
              {columns.map(({ key, header, sortValue, align, hideHeader }) => {
                const dir = sort?.key === key ? sort.dir : undefined
                const Icon = dir === 'asc' ? ArrowUp : dir === 'desc' ? ArrowDown : ChevronsUpDown
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={dir && (dir === 'asc' ? 'ascending' : 'descending')}
                    className={cn(headCell, 'px-2.5 last:pr-4', align === 'right' && 'text-right')}
                  >
                    {sortValue ? (
                      <button
                        type="button"
                        onClick={() => sortBy(key)}
                        className={cn(
                          'group -mx-1 inline-flex items-center gap-1 rounded px-1 py-0.5 outline-none transition-colors duration-150',
                          'hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-zinc-100',
                          dir && 'text-zinc-900 dark:text-zinc-100',
                        )}
                      >
                        {header}
                        <Icon className={cn('size-3.5', !dir && 'opacity-40 group-hover:opacity-100')} aria-hidden />
                      </button>
                    ) : (
                      <span className={cn(hideHeader && 'sr-only')}>{header}</span>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const checked = selected?.has(row.id) ?? false
              return (
                <tr
                  key={row.id}
                  tabIndex={0}
                  aria-label={rowLabel(row)}
                  onClick={() => onRowClick(row)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.target === e.currentTarget) onRowClick(row)
                  }}
                  className={cn(
                    'group cursor-pointer outline-none transition-colors duration-150 focus-visible:bg-indigo-50 dark:focus-visible:bg-indigo-400/10',
                    checked
                      ? 'bg-indigo-50/70 hover:bg-indigo-50 dark:bg-indigo-400/10'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
                  )}
                >
                  {selectable && (
                    <td className={cn(bodyCell, 'w-10 pr-0 pl-4')}>
                      <Checkbox
                        aria-label={`Select ${rowLabel(row)}`}
                        checked={checked}
                        onChange={(e) => toggle([row.id], e.target.checked)}
                      />
                    </td>
                  )}
                  {columns.map(({ key, cell, align, className }) => (
                    <td
                      key={key}
                      className={cn(bodyCell, 'px-2.5 last:pr-4', align === 'right' && 'text-right tabular-nums', className)}
                    >
                      {cell(row)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <footer
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-4 py-2.5 text-xs dark:border-zinc-800',
          muted,
        )}
      >
        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            {current * pageSize + 1}–{current * pageSize + visible.length} of {sorted.length}
          </span>
          <Select
            aria-label="Rows per page"
            className="h-8 text-xs"
            wrapperClassName="w-28"
            value={String(pageSize)}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(0)
            }}
            options={PAGE_SIZES.map((size) => ({ value: size, label: `${size} rows` }))}
          />
        </div>
        <div className="flex items-center gap-1">
          <IconButton icon={ChevronLeft} label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} />
          <span className="px-1 tabular-nums">
            Page {current + 1} of {pages}
          </span>
          <IconButton icon={ChevronRight} label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} />
        </div>
      </footer>
    </div>
  )
}

const headCell =
  'sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50 py-2.5 text-xs font-medium whitespace-nowrap text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
const bodyCell = 'border-b border-zinc-100 py-2.5 whitespace-nowrap dark:border-zinc-800/70'
