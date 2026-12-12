import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { muted, surface } from './styles'

interface CardProps {
  title?: string
  subtitle?: string
  actions?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}

export function Card({ title, subtitle, actions, className, bodyClassName, children }: CardProps) {
  return (
    <section className={cn('min-w-0 rounded-xl shadow-sm', surface, className)}>
      {title && (
        <header className="flex min-h-9 items-start justify-between gap-3 px-5 pt-5 pb-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
            {subtitle && <p className={cn('mt-0.5 text-xs', muted)}>{subtitle}</p>}
          </div>
          {actions && <div className="-my-1.5 flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={bodyClassName ?? (title ? 'px-5 pb-5' : 'p-5')}>{children}</div>
    </section>
  )
}

interface KpiCardProps {
  label: string
  value: string
  icon: LucideIcon
  hint: string
  /** Percent change against last month. */
  delta?: number
  tone?: 'default' | 'danger'
}

export function KpiCard({ label, value, icon: Icon, hint, delta, tone = 'default' }: KpiCardProps) {
  const up = delta !== undefined && delta >= 0
  const Trend = up ? TrendingUp : TrendingDown
  return (
    <div className={cn('flex min-w-0 flex-col rounded-xl p-5 shadow-sm', surface)}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn('text-xs font-medium', muted)}>{label}</p>
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-lg',
            tone === 'danger'
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400'
              : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400',
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className={cn('mt-1 flex flex-wrap items-center gap-x-1.5 text-xs', muted)}>
        {delta !== undefined && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-medium',
              up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400',
            )}
          >
            <Trend className="size-3.5" aria-hidden />
            {up ? '+' : ''}
            {delta}%
          </span>
        )}
        {hint}
      </p>
    </div>
  )
}
