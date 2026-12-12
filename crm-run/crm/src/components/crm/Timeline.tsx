import {
  ArrowRightLeft,
  CalendarDays,
  History,
  Mail,
  Phone,
  Plus,
  StickyNote,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { formatDateTime, relativeTime } from '../../lib/format'
import { useCrm } from '../../store/useCrm'
import type { Activity, EntityKind } from '../../types'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { muted, textLink } from '../ui/styles'

const LOOK: Record<Activity['type'], { icon: LucideIcon; tone: string; verb: string }> = {
  Call: { icon: Phone, tone: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300', verb: 'logged a call' },
  Email: { icon: Mail, tone: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300', verb: 'logged an email' },
  Meeting: { icon: CalendarDays, tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300', verb: 'logged a meeting' },
  Note: { icon: StickyNote, tone: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300', verb: 'added a note' },
  StageChange: { icon: ArrowRightLeft, tone: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300', verb: 'changed the stage' },
  Created: { icon: Plus, tone: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300', verb: 'added a record' },
}
const UPDATE = { icon: History, tone: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400', verb: 'made an update' }

const PATHS: Partial<Record<EntityKind, string>> = { contact: '/contacts', company: '/companies', deal: '/deals' }

/** Ids of records that still exist, so history about deleted ones is not linked. */
function useLiveIds() {
  const contacts = useCrm((s) => s.contacts)
  const companies = useCrm((s) => s.companies)
  const deals = useCrm((s) => s.deals)
  return useMemo(() => new Set([...contacts, ...companies, ...deals].map((r) => r.id)), [contacts, companies, deals])
}

interface TimelineProps {
  activities: Activity[]
  emptyText: string
  /** The record being viewed. Its own name is not repeated on every entry. */
  subjectId?: string
  pageSize?: number
}

export function Timeline({ activities, emptyText, subjectId, pageSize = 10 }: TimelineProps) {
  const users = useCrm((s) => s.users)
  const liveIds = useLiveIds()
  const [limit, setLimit] = useState(pageSize)
  if (activities.length === 0) return <EmptyState compact icon={History} title="No activity yet" description={emptyText} />

  const visible = activities.slice(0, limit)
  return (
    <>
      <ol>
        {visible.map((activity, index) => {
          const { icon: Icon, tone, verb } = activity.system && activity.type === 'Note' ? UPDATE : LOOK[activity.type]
          const user = users.find((u) => u.id === activity.userId)
          const path = PATHS[activity.relatedType]
          return (
            <li key={activity.id} className="relative flex gap-3 pb-5 last:pb-0">
              {index < visible.length - 1 && (
                <span className="absolute top-8 bottom-1 left-3.5 w-px bg-zinc-200 dark:bg-zinc-800" aria-hidden />
              )}
              <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', tone)}>
                <Icon className="size-3.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className={cn('text-xs', muted)}>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">{user?.name ?? 'Former user'}</span> {verb}
                  {activity.relatedId !== subjectId && activity.relatedLabel && (
                    <>
                      {' · '}
                      {path && liveIds.has(activity.relatedId) ? (
                        <Link to={`${path}/${activity.relatedId}`} className={textLink}>
                          {activity.relatedLabel}
                        </Link>
                      ) : (
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">{activity.relatedLabel}</span>
                      )}
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">{activity.body}</p>
                <time dateTime={activity.createdAt} title={formatDateTime(activity.createdAt)} className={cn('mt-0.5 block text-xs', muted)}>
                  {relativeTime(activity.createdAt)}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
      {activities.length > limit && (
        <Button size="sm" className="mt-4 w-full" onClick={() => setLimit(limit + 20)}>
          Show older activity ({activities.length - limit})
        </Button>
      )}
    </>
  )
}
