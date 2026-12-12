import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { ContactStatus, DealStage, Priority, Role } from '../../types'

const TONES = {
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
  emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
  zinc: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
}

const DOTS: Record<Tone, string> = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
  indigo: 'bg-indigo-500',
  zinc: 'bg-zinc-400',
}

export type Tone = keyof typeof TONES
export type StatusValue = ContactStatus | DealStage | Priority | Role

/** The single source of status colours. */
const STATUS_TONES: Record<StatusValue, Tone> = {
  Lead: 'slate',
  Prospect: 'blue',
  Qualified: 'blue',
  Proposal: 'violet',
  Negotiation: 'amber',
  Customer: 'emerald',
  Won: 'emerald',
  Churned: 'rose',
  Lost: 'rose',
  High: 'rose',
  Medium: 'amber',
  Low: 'slate',
  Admin: 'indigo',
  'Sales Rep': 'zinc',
}

export function Badge({ tone = 'zinc', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export const StatusBadge = ({ value, className }: { value: StatusValue; className?: string }) => (
  <Badge tone={STATUS_TONES[value]} className={className}>
    {value}
  </Badge>
)

export const StatusDot = ({ value }: { value: StatusValue }) => (
  <span className={cn('size-2 shrink-0 rounded-full', DOTS[STATUS_TONES[value]])} aria-hidden />
)
