import { CornerDownLeft, Search, SearchX } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { matches } from '../../hooks/useFilters'
import { useOverlay, usePresence } from '../../hooks/useOverlay'
import { cn } from '../../lib/cn'
import { EmptyState } from './EmptyState'
import { muted, surface } from './styles'

export interface Command {
  id: string
  group: string
  label: string
  detail?: string
  /** Extra text that should match a search but is not shown. */
  keywords?: string
  icon: ReactNode
  /** Listed before anything is typed. */
  pinned?: boolean
  run: () => void
}

const PER_GROUP = 6

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  commands: Command[]
}

export function CommandPalette({ open, onClose, commands }: CommandPaletteProps) {
  const container = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const mounted = usePresence(open)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  useOverlay(open, container, onClose)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
    }
  }, [open])

  const results = useMemo(() => {
    if (!query.trim()) return commands.filter((c) => c.pinned)
    const used = new Map<string, number>()
    return commands.filter((command) => {
      const count = used.get(command.group) ?? 0
      if (count >= PER_GROUP || !matches(query, command.label, command.detail, command.keywords)) return false
      used.set(command.group, count + 1)
      return true
    })
  }, [commands, query])
  const groups = [...new Set(results.map((r) => r.group))]
  const index = Math.min(active, results.length - 1)

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [index])

  if (!mounted) return null

  const run = (command: Command | undefined) => {
    if (!command) return
    onClose()
    command.run()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const last = results.length - 1
    const target = {
      ArrowDown: index >= last ? 0 : index + 1,
      ArrowUp: index <= 0 ? last : index - 1,
      PageDown: last,
      PageUp: 0,
    }[event.key]
    if (target !== undefined) {
      event.preventDefault()
      setActive(target)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      run(results[index])
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-center p-4 pt-[12vh]">
      <div
        aria-hidden
        onClick={onClose}
        className={cn('absolute inset-0 bg-zinc-950/40 dark:bg-black/60', open ? 'animate-fade-in' : 'animate-fade-out')}
      />
      <div
        ref={container}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className={cn(
          'relative flex h-fit max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl shadow-sm',
          surface,
          open ? 'animate-pop-in' : 'animate-pop-out',
        )}
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Search className="size-4 shrink-0 text-zinc-400" aria-hidden />
          <input
            data-autofocus
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[index] && `palette-${results[index].id}`}
            aria-label="Search contacts, companies, deals, tasks and pages"
            placeholder="Search contacts, companies, deals, tasks and pages"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            className="h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
          />
          <kbd className={cn('rounded border border-zinc-200 px-1.5 font-sans text-[11px] dark:border-zinc-700', muted)}>
            Esc
          </kbd>
        </div>
        <div ref={list} id="palette-results" role="listbox" aria-label="Results" className="overflow-y-auto p-2">
          {results.length === 0 && (
            <EmptyState compact icon={SearchX} title="No results" description={`Nothing matches "${query.trim()}".`} />
          )}
          {groups.map((group) => (
            <div key={group} role="group" aria-label={group} className="pb-1">
              <p className={cn('px-2.5 py-1.5 text-xs font-medium', muted)}>{group}</p>
              {results.map((command, i) =>
                command.group !== group ? null : (
                  <div
                    key={command.id}
                    id={`palette-${command.id}`}
                    role="option"
                    aria-selected={i === index}
                    onClick={() => run(command)}
                    onMouseMove={() => setActive(i)}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2',
                      i === index && 'bg-indigo-50 dark:bg-indigo-400/10',
                    )}
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center text-zinc-500 dark:text-zinc-400">
                      {command.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{command.label}</span>
                    {command.detail && (
                      <span className={cn('max-w-[45%] truncate text-xs', muted)}>{command.detail}</span>
                    )}
                    {i === index && <CornerDownLeft className="size-3.5 shrink-0 text-zinc-400" aria-hidden />}
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
