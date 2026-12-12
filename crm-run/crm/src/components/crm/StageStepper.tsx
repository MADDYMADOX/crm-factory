import { Check, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import type { DealStage } from '../../types'

const PATH: DealStage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won']

const step =
  'flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/40'
const idle = 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
const passed =
  'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-400/20 dark:text-indigo-200 dark:hover:bg-indigo-400/30'

/** Click any step to move the deal there. Lost sits apart because it ends the path. */
export function StageStepper({ stage, onSelect }: { stage: DealStage; onSelect: (stage: DealStage) => void }) {
  const current = PATH.indexOf(stage)
  return (
    <ol className="flex gap-1.5 overflow-x-auto p-1" aria-label="Deal stage">
      {PATH.map((item, index) => {
        const active = item === stage
        return (
          <li key={item} className="flex-1">
            <button
              type="button"
              aria-current={active ? 'step' : undefined}
              title={active ? `Currently in ${item}` : `Move to ${item}`}
              onClick={() => onSelect(item)}
              className={cn(
                step,
                'w-full',
                active && (item === 'Won' ? 'bg-emerald-700 text-white' : 'bg-indigo-600 text-white'),
                !active && (index < current ? passed : idle),
              )}
            >
              {index < current && <Check className="size-3.5" aria-hidden />}
              {item}
            </button>
          </li>
        )
      })}
      <li>
        <button
          type="button"
          aria-current={stage === 'Lost' ? 'step' : undefined}
          title={stage === 'Lost' ? 'Currently in Lost' : 'Move to Lost'}
          onClick={() => onSelect('Lost')}
          className={cn(step, stage === 'Lost' ? 'bg-rose-600 text-white' : idle)}
        >
          <X className="size-3.5" aria-hidden />
          Lost
        </button>
      </li>
    </ol>
  )
}
