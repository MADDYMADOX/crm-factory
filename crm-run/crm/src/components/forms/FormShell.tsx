import type { FormEvent, ReactNode, RefObject } from 'react'
import { Button } from '../ui/Button'

interface FormShellProps {
  formRef: RefObject<HTMLFormElement>
  onSubmit: (event: FormEvent) => void
  onCancel: () => void
  submitLabel: string
  children: ReactNode
}

/** Scrolling body with the actions pinned to the bottom of the panel. */
export const FormShell = ({ formRef, onSubmit, onCancel, submitLabel, children }: FormShellProps) => (
  <form ref={formRef} onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
    <div className="relative flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
    <footer className="flex justify-end gap-2 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
      <Button onClick={onCancel}>Cancel</Button>
      <Button type="submit" variant="primary">
        {submitLabel}
      </Button>
    </footer>
  </form>
)
