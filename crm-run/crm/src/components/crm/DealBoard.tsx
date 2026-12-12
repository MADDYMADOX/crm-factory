import { CalendarDays, EllipsisVertical, Plus } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useActions } from '../../hooks/useActions'
import { useMoney } from '../../hooks/useMoney'
import { cn } from '../../lib/cn'
import { dayKey, formatDate } from '../../lib/format'
import { isOpen, sumValue } from '../../lib/stages'
import { contactName } from '../../store/history'
import { useCrm } from '../../store/useCrm'
import { DEAL_STAGES, type Deal, type DealStage } from '../../types'
import { StatusDot } from '../ui/Badge'
import { IconButton } from '../ui/Button'
import { muted, surface } from '../ui/styles'
import { OwnerCell } from './OwnerCell'
import { QuickAddDeal } from './QuickAddDeal'

/** Open deals by nearest close date, closed ones by most recently closed. */
const byDate = (a: Deal, b: Deal) =>
  a.closedAt && b.closedAt
    ? b.closedAt.localeCompare(a.closedAt)
    : a.expectedCloseDate.localeCompare(b.expectedCloseDate)

/** Kanban board using native drag and drop. Each card also has a stage menu for touch and keyboard. */
export function DealBoard({ deals }: { deals: Deal[] }) {
  const { moveDeal } = useActions()
  const { compact, money } = useMoney()
  const [dragging, setDragging] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<DealStage | null>(null)
  const [addingTo, setAddingTo] = useState<DealStage | null>(null)

  const acceptDrag = (event: DragEvent, stage: DealStage) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (overStage !== stage) setOverStage(stage)
  }
  const onDrop = (event: DragEvent, stage: DealStage) => {
    event.preventDefault()
    setDragging(null)
    setOverStage(null)
    moveDeal(event.dataTransfer.getData('text/plain'), stage)
  }

  return (
    <div className="relative -mx-4 flex gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
      {DEAL_STAGES.map((stage) => {
        const items = deals.filter((d) => d.stage === stage).sort(byDate)
        const total = sumValue(items)
        return (
          <section
            key={stage}
            aria-label={`${stage} deals`}
            data-stage={stage}
            onDragEnter={(e) => acceptDrag(e, stage)}
            onDragOver={(e) => acceptDrag(e, stage)}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverStage(null)
            }}
            onDrop={(e) => onDrop(e, stage)}
            className={cn(
              'flex max-h-[calc(100dvh-16.5rem)] min-h-80 w-72 shrink-0 flex-col rounded-xl border transition-colors duration-150 2xl:w-auto 2xl:min-w-60 2xl:flex-1',
              overStage === stage
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-400/10'
                : 'border-transparent bg-zinc-100 dark:bg-zinc-900/60',
            )}
          >
            <header className="flex items-center gap-2 px-3 pt-3 pb-2">
              <StatusDot value={stage} />
              <h2 className="font-semibold">{stage}</h2>
              <span className={cn('text-xs tabular-nums', muted)}>{items.length}</span>
              <span className="ml-auto text-xs font-medium tabular-nums" title={money(total)}>
                {compact(total)}
              </span>
              <IconButton
                icon={Plus}
                label={`Add a deal to ${stage}`}
                className="-mr-1.5"
                onClick={() => setAddingTo(addingTo === stage ? null : stage)}
              />
            </header>
            <div className="relative flex-1 space-y-2 overflow-y-auto px-2 pb-2">
              {addingTo === stage && <QuickAddDeal stage={stage} onClose={() => setAddingTo(null)} />}
              {items.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  dragging={dragging === deal.id}
                  onDragStart={() => setDragging(deal.id)}
                  onDragEnd={() => {
                    setDragging(null)
                    setOverStage(null)
                  }}
                />
              ))}
              {items.length === 0 && addingTo !== stage && (
                <button
                  type="button"
                  onClick={() => setAddingTo(stage)}
                  className={cn(
                    'w-full rounded-lg border border-dashed border-zinc-300 px-3 py-6 text-xs outline-none transition-colors duration-150',
                    'hover:border-zinc-400 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-zinc-700 dark:hover:border-zinc-600 dark:hover:text-zinc-100',
                    muted,
                  )}
                >
                  Drop a deal here or add one
                </button>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

interface DealCardProps {
  deal: Deal
  dragging: boolean
  onDragStart: () => void
  onDragEnd: () => void
}

function DealCard({ deal, dragging, onDragStart, onDragEnd }: DealCardProps) {
  const navigate = useNavigate()
  const { moveDeal } = useActions()
  const { money } = useMoney()
  const company = useCrm((s) => s.companies.find((c) => c.id === deal.companyId))
  const contact = useCrm((s) => s.contacts.find((c) => c.id === deal.contactId))
  const late = isOpen(deal) && deal.expectedCloseDate < dayKey()

  return (
    <article
      draggable
      data-deal={deal.id}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', deal.id)
        e.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      onClick={() => navigate(`/deals/${deal.id}`)}
      className={cn(
        'cursor-grab rounded-lg p-3 shadow-sm transition-colors duration-150 hover:border-zinc-300 active:cursor-grabbing dark:hover:border-zinc-700',
        surface,
        dragging && 'opacity-50',
      )}
    >
      <div className="flex items-start gap-1">
        <Link
          to={`/deals/${deal.id}`}
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          className="min-w-0 flex-1 rounded font-medium break-words outline-none hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-indigo-400"
        >
          {deal.title}
        </Link>
        <span
          className="relative -mt-1 -mr-1.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-700 has-focus-visible:ring-2 has-focus-visible:ring-indigo-500/40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          onClick={(e) => e.stopPropagation()}
        >
          <EllipsisVertical className="size-4" aria-hidden />
          <select
            aria-label={`Move "${deal.title}" to another stage`}
            title="Move to another stage"
            value={deal.stage}
            onChange={(e) => moveDeal(deal.id, e.target.value as DealStage)}
            className="absolute inset-0 cursor-pointer appearance-none text-sm opacity-0"
          >
            {DEAL_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </span>
      </div>
      <p className={cn('mt-0.5 truncate text-xs', muted)}>
        {[company?.name ?? 'No company', contact && contactName(contact)].filter(Boolean).join(' · ')}
      </p>
      {deal.lostReason && <p className={cn('mt-1.5 line-clamp-2 text-xs', muted)}>Reason: {deal.lostReason}</p>}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-semibold tabular-nums">{money(deal.value)}</span>
        <span className="flex items-center gap-2">
          <span
            title={deal.closedAt ? 'Closed' : late ? 'Past expected close date' : 'Expected close date'}
            className={cn(
              'flex items-center gap-1 text-xs whitespace-nowrap',
              late ? 'font-medium text-rose-600 dark:text-rose-400' : muted,
            )}
          >
            <CalendarDays className="size-3.5" aria-hidden />
            {formatDate(deal.closedAt ?? deal.expectedCloseDate)}
          </span>
          <OwnerCell userId={deal.ownerId} avatarOnly />
        </span>
      </div>
    </article>
  )
}
