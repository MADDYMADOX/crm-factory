import { Pencil } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Input, Select, Textarea, type Option } from '../ui/Fields'
import { muted } from '../ui/styles'

interface InlineFieldProps {
  label: string
  value: string
  /** How the value looks when it is not being edited. */
  display?: ReactNode
  type?: 'text' | 'email' | 'tel' | 'date' | 'number' | 'select' | 'textarea'
  options?: readonly (Option | string)[]
  emptyLabel?: string
  validate?: (value: string) => string | undefined
  onSave: (value: string) => void
  disabled?: boolean
}

/** Click a value to edit it. Enter or leaving the field saves, Escape cancels. */
export function InlineField({
  label,
  value,
  display,
  type = 'text',
  options = [],
  emptyLabel,
  validate,
  onSave,
  disabled = false,
}: InlineFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const trigger = useRef<HTMLButtonElement>(null)
  const cancelled = useRef(false)
  const id = useId()
  const editing = draft !== null

  const start = () => {
    cancelled.current = false
    setError(undefined)
    setDraft(value)
  }
  const stop = (refocus: boolean) => {
    cancelled.current = true
    setDraft(null)
    if (refocus) setTimeout(() => trigger.current?.focus())
  }
  const commit = (next: string, refocus: boolean) => {
    if (cancelled.current) return
    const clean = next.trim()
    const message = validate?.(clean)
    if (message) return setError(message)
    stop(refocus)
    if (clean !== value) onSave(clean)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      stop(true)
    } else if (event.key === 'Enter' && (type !== 'textarea' || event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      commit(draft ?? '', true)
    }
  }
  const shared = {
    id,
    autoFocus: true,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    onKeyDown,
    onBlur: () => commit(draft ?? '', false),
  }

  return (
    <div className="min-w-0">
      <label htmlFor={editing ? id : undefined} className={cn('block text-xs', muted)}>
        {label}
      </label>
      {editing ? (
        <div className="mt-1">
          {type === 'select' ? (
            <Select
              {...shared}
              value={draft}
              options={options}
              emptyLabel={emptyLabel}
              onChange={(e) => commit(e.target.value, true)}
            />
          ) : type === 'textarea' ? (
            <Textarea {...shared} rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
          ) : (
            <Input
              {...shared}
              type={type}
              min={type === 'number' ? 0 : undefined}
              step={type === 'number' ? 'any' : undefined}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          )}
          {error && (
            <p id={`${id}-error`} className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>
      ) : (
        <button
          ref={trigger}
          type="button"
          disabled={disabled}
          onClick={start}
          title={disabled ? 'Only admins can reassign records' : `Edit ${label.toLowerCase()}`}
          className={cn(
            'group -mx-2 flex min-h-8 w-[calc(100%+1rem)] items-center gap-2 rounded-lg px-2 py-1 text-left text-sm outline-none',
            'transition-colors duration-150 not-disabled:hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-indigo-500/40',
            'disabled:cursor-not-allowed dark:not-disabled:hover:bg-zinc-800',
          )}
        >
          <span className={cn('min-w-0 flex-1 break-words', type === 'textarea' && 'whitespace-pre-wrap')}>
            {display ?? (value || <span className="text-zinc-400 dark:text-zinc-500">Not set</span>)}
          </span>
          {!disabled && (
            <Pencil
              className="size-3.5 shrink-0 text-zinc-400 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden
            />
          )}
        </button>
      )}
    </div>
  )
}
