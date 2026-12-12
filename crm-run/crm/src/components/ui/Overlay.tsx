import { X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFrozen, useOverlay, usePresence } from '../../hooks/useOverlay'
import { cn } from '../../lib/cn'
import { Button, IconButton } from './Button'
import { muted, surface } from './styles'

interface OverlayProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
}

const Backdrop = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <div
    aria-hidden
    onClick={onClose}
    className={cn('absolute inset-0 bg-zinc-950/40 dark:bg-black/60', open ? 'animate-fade-in' : 'animate-fade-out')}
  />
)

/** Right-hand panel for create and edit forms. The content supplies its own body and footer. */
export function SlideOver({ open, onClose, ...content }: OverlayProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const mounted = usePresence(open)
  const { title, description, children } = useFrozen(content, open)
  useOverlay(open, ref, onClose)
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-50 overflow-hidden">
      <Backdrop open={open} onClose={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l shadow-sm',
          surface,
          open ? 'animate-slide-in' : 'animate-slide-out',
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold">
              {title}
            </h2>
            {description && <p className={cn('mt-0.5 text-xs', muted)}>{description}</p>}
          </div>
          <IconButton icon={X} label="Close panel" onClick={onClose} />
        </header>
        {children}
      </div>
    </div>,
    document.body,
  )
}

interface DialogProps extends OverlayProps {
  footer?: ReactNode
  size?: 'sm' | 'md'
}

export function Dialog({ open, onClose, size = 'sm', ...content }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const mounted = usePresence(open)
  const { title, description, children, footer } = useFrozen(content, open)
  useOverlay(open, ref, onClose)
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <Backdrop open={open} onClose={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-xl shadow-sm',
          surface,
          size === 'sm' ? 'max-w-md' : 'max-w-lg',
          open ? 'animate-pop-in' : 'animate-pop-out',
        )}
      >
        <div className="relative overflow-y-auto p-5">
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          {description && <p className={cn('mt-1.5 text-sm', muted)}>{description}</p>}
          {children && <div className="mt-4">{children}</div>}
        </div>
        {footer && (
          <footer className="flex justify-end gap-2 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  actionLabel: string
  onAccept: () => void
  onClose: () => void
  disabled?: boolean
  children?: ReactNode
}

/** Every destructive action goes through this. */
export function ConfirmDialog({ open, title, description, actionLabel, onAccept, onClose, disabled, children }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          <Button onClick={onClose} data-autofocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={onAccept} disabled={disabled}>
            {actionLabel}
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  )
}
