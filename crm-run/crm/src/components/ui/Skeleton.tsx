import { cn } from '../../lib/cn'

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800', className)} />
)

/** Shown while a page's code is loading. */
export const PageSkeleton = () => (
  <div className="space-y-6" role="status" aria-label="Loading page">
    <Skeleton className="h-8 w-48" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
    <Skeleton className="h-80" />
  </div>
)
