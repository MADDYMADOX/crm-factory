import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { muted, surface } from '../ui/styles'

export interface TooltipLine {
  label: string
  value: string
  color?: string
}

/** Tooltip card shared by every chart. */
export const TooltipCard = ({ title, lines }: { title: string; lines: TooltipLine[] }) => (
  <div className={cn('rounded-lg px-3 py-2 text-xs shadow-sm', surface)}>
    <p className="font-medium text-zinc-900 dark:text-zinc-100">{title}</p>
    {lines.map(({ label, value, color }) => (
      <p key={label} className="mt-1 flex items-center justify-between gap-4">
        <span className={cn('flex items-center gap-1.5', muted)}>
          {color && <span className="size-2 rounded-full" style={{ background: color }} />}
          {label}
        </span>
        <span className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">{value}</span>
      </p>
    ))}
  </div>
)

interface InjectedProps<T> {
  active?: boolean
  payload?: readonly { payload?: T }[]
  render: (datum: T) => ReactNode
}

/** Recharts fills in `active` and `payload`; `render` turns the hovered datum into a card. */
export function ChartTooltip<T>({ active, payload, render }: InjectedProps<T>) {
  const datum = payload?.[0]?.payload
  return active && datum ? <>{render(datum)}</> : null
}

export const axisTick = { fill: 'var(--chart-text)', fontSize: 12 }
