import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { cn } from '../../lib/cn'
import { muted } from '../ui/styles'

interface PageHeaderProps {
  title: string
  subtitle?: ReactNode
  leading?: ReactNode
  /** Sits beside the title, for example a status badge. */
  badge?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, leading, badge, actions }: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · Pulse CRM`
  }, [title])
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 items-center gap-4">
        {leading}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl font-semibold tracking-tight break-words">{title}</h1>
            {badge}
          </div>
          {subtitle && <div className={cn('mt-0.5 text-sm', muted)}>{subtitle}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
