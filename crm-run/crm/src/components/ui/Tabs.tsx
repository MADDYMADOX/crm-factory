import type { LucideIcon } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'

export interface TabItem<T extends string> {
  value: T
  label: string
  count?: number
  icon?: LucideIcon
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  /** "line" for page sections, "pill" for compact switches. */
  variant?: 'line' | 'pill'
}

export function Tabs<T extends string>({ items, value, onChange, label, variant = 'line' }: TabsProps<T>) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const index = items.findIndex((item) => item.value === value)
    const next = (index + step + items.length) % items.length
    onChange(items[next].value)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        'flex max-w-full',
        variant === 'line'
          ? 'gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-zinc-200)] dark:shadow-[inset_0_-1px_0_var(--color-zinc-800)]'
          : 'w-fit rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800',
      )}
    >
      {items.map(({ value: itemValue, label: itemLabel, count, icon: Icon }) => {
        const active = itemValue === value
        return (
          <button
            key={itemValue}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(itemValue)}
            className={cn(
              'inline-flex items-center gap-1.5 font-medium whitespace-nowrap outline-none transition-colors duration-150',
              'focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-inset',
              variant === 'line'
                ? cn(
                    'rounded-t-lg border-b-2 px-3 py-2.5 text-sm',
                    active
                      ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                      : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
                  )
                : cn(
                    'h-8 rounded-md px-2.5 text-xs',
                    active
                      ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
                  ),
            )}
          >
            {Icon && <Icon className="size-3.5" aria-hidden />}
            {itemLabel}
            {count !== undefined && (
              <span className="rounded-full bg-zinc-100 px-1.5 py-px text-[11px] text-zinc-600 tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
