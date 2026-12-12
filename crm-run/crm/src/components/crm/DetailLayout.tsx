import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { muted, textLink } from '../ui/styles'

export const Breadcrumb = ({ to, label, current }: { to: string; label: string; current: string }) => (
  <nav aria-label="Breadcrumb" className={cn('mb-3 flex min-w-0 items-center gap-1.5 text-xs', muted)}>
    <Link to={to} className={textLink}>
      {label}
    </Link>
    <ChevronRight className="size-3.5 shrink-0" aria-hidden />
    <span className="truncate" aria-current="page">
      {current}
    </span>
  </nav>
)

/** Facts on the left, linked records and history on the right. Stacks on small screens. */
export const DetailLayout = ({ side, children }: { side: ReactNode; children: ReactNode }) => (
  <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
    <div className="min-w-0 space-y-6">{side}</div>
    <div className="min-w-0 space-y-6">{children}</div>
  </div>
)
