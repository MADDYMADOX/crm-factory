import { CircleCheck, CircleX, X } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { IconButton } from './Button'
import { muted, surface, textLink } from './styles'

interface ToastInput {
  title: string
  description?: string
  tone?: 'success' | 'error'
  link?: { to: string; label: string }
}

interface ToastItem extends ToastInput {
  id: number
}

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null)

export function useToast() {
  const toast = useContext(ToastContext)
  if (!toast) throw new Error('useToast must be used inside ToastProvider')
  return toast
}

const VISIBLE_MS = 4500

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((item) => item.id !== id)), [])
  const push = useCallback(
    (toast: ToastInput) => {
      const id = nextId.current++
      setItems((list) => [...list.slice(-3), { ...toast, id }])
      setTimeout(() => dismiss(id), VISIBLE_MS)
    },
    [dismiss],
  )

  const region = useMemo(
    () => (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-end gap-2 sm:left-auto sm:w-80"
      >
        {items.map(({ id, title, description, tone = 'success', link }) => (
          <div
            key={id}
            className={cn('animate-pop-in pointer-events-auto flex w-full items-start gap-3 rounded-xl p-3.5 shadow-sm', surface)}
          >
            {tone === 'success' ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            ) : (
              <CircleX className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{title}</p>
              {description && <p className={cn('mt-0.5 text-xs break-words', muted)}>{description}</p>}
              {link && (
                <Link to={link.to} onClick={() => dismiss(id)} className={cn('mt-1 inline-block text-xs', textLink)}>
                  {link.label}
                </Link>
              )}
            </div>
            <IconButton icon={X} label="Dismiss" className="-m-1.5" onClick={() => dismiss(id)} />
          </div>
        ))}
      </div>
    ),
    [items, dismiss],
  )

  return (
    <ToastContext.Provider value={push}>
      {children}
      {createPortal(region, document.body)}
    </ToastContext.Provider>
  )
}
