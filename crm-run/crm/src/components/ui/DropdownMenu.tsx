import type { LucideIcon } from 'lucide-react'
import { Check } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { muted, surface } from './styles'

export interface MenuItem {
  /** Needed only when two items share a label. */
  key?: string
  label: string
  description?: string
  icon?: LucideIcon
  leading?: ReactNode
  checked?: boolean
  shortcut?: string
  onSelect: () => void
}

export interface MenuGroup {
  heading?: string
  items: MenuItem[]
}

interface TriggerProps {
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string
  onClick: () => void
}

interface DropdownMenuProps {
  label: string
  groups: MenuGroup[]
  trigger: (props: TriggerProps) => ReactNode
  header?: ReactNode
  className?: string
}

export function DropdownMenu({ label, groups, trigger, header, className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const focusTrigger = () => root.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus()

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
      focusTrigger()
      return
    }
    if (event.key === 'Tab') return setOpen(false)
    const buttons = [...(menu.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    buttons[(target + buttons.length) % buttons.length]?.focus()
  }

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      {trigger({
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': menuId,
        onClick: () => setOpen((value) => !value),
      })}
      {open && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-label={label}
          className={cn(
            'animate-fade-in absolute top-full right-0 z-40 mt-1.5 max-h-[70vh] w-56 overflow-y-auto rounded-xl p-1 shadow-sm',
            surface,
            className,
          )}
        >
          {header}
          {groups.map((group, index) => (
            <div
              key={group.heading ?? index}
              role="group"
              aria-label={group.heading}
              className={cn((index > 0 || header) && 'mt-1 border-t border-zinc-200 pt-1 dark:border-zinc-800')}
            >
              {group.heading && <p className={cn('px-2.5 py-1.5 text-xs font-medium', muted)}>{group.heading}</p>}
              {group.items.map(({ key, label: itemLabel, description, icon: Icon, leading, checked, shortcut, onSelect }) => (
                <button
                  key={key ?? itemLabel}
                  type="button"
                  role={checked === undefined ? 'menuitem' : 'menuitemradio'}
                  aria-checked={checked}
                  onClick={() => {
                    setOpen(false)
                    focusTrigger()
                    onSelect()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors duration-150 hover:bg-zinc-100 focus-visible:bg-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:bg-zinc-800"
                >
                  {Icon && <Icon className="size-4 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden />}
                  {leading}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{itemLabel}</span>
                    {description && <span className={cn('block truncate text-xs', muted)}>{description}</span>}
                  </span>
                  {shortcut && <span className={cn('text-xs', muted)}>{shortcut}</span>}
                  {checked && <Check className="size-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
