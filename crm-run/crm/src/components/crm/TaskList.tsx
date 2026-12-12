import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useActions } from '../../hooks/useActions'
import { cn } from '../../lib/cn'
import { formatDate } from '../../lib/format'
import { recordLabel } from '../../store/history'
import { taskTab } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { useUi } from '../../store/useUi'
import type { Task } from '../../types'
import { StatusBadge } from '../ui/Badge'
import { IconButton } from '../ui/Button'
import { Checkbox } from '../ui/Fields'
import { muted, textLink } from '../ui/styles'
import { OwnerCell } from './OwnerCell'

const PATHS = { contact: '/contacts', company: '/companies', deal: '/deals' }

interface TaskListProps {
  tasks: Task[]
  /** Leave the linked record out when the list already sits on that record's page. */
  hideRelated?: boolean
}

export const TaskList = ({ tasks, hideRelated = false }: TaskListProps) => (
  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
    {tasks.map((task) => (
      <TaskRow key={task.id} task={task} hideRelated={hideRelated} />
    ))}
  </ul>
)

function TaskRow({ task, hideRelated }: { task: Task; hideRelated: boolean }) {
  const { toggleTask } = useActions()
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const related = useCrm((s) =>
    !hideRelated && task.relatedType && task.relatedId ? recordLabel(s, task.relatedType, task.relatedId) : undefined,
  )
  const tab = taskTab(task)

  return (
    <li className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <Checkbox
        round
        className="mt-0.5"
        checked={task.done}
        onChange={() => toggleTask(task)}
        aria-label={`${task.done ? 'Reopen' : 'Complete'} "${task.title}"`}
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => openPanel({ kind: 'task', id: task.id })}
          className={cn(
            'rounded text-left font-medium break-words outline-none transition-colors duration-150 hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-indigo-400',
            task.done && 'text-zinc-400 line-through dark:text-zinc-500',
          )}
        >
          {task.title}
        </button>
        <div className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs', muted)}>
          <StatusBadge value={task.priority} />
          <span className={cn(tab === 'overdue' && 'font-medium text-rose-600 dark:text-rose-400')}>
            {tab === 'overdue' ? 'Overdue, ' : ''}
            {tab === 'today' ? 'Due today' : `due ${formatDate(task.dueDate)}`}
          </span>
          {related && (
            <Link to={`${PATHS[task.relatedType!]}/${task.relatedId}`} className={cn('max-w-56 truncate', textLink)}>
              {related}
            </Link>
          )}
          <OwnerCell userId={task.ownerId} />
        </div>
      </div>
      <div className="flex shrink-0">
        <IconButton icon={Pencil} label={`Edit "${task.title}"`} onClick={() => openPanel({ kind: 'task', id: task.id })} />
        <IconButton icon={Trash2} label={`Delete "${task.title}"`} onClick={() => askDelete({ kind: 'task', ids: [task.id] })} />
      </div>
    </li>
  )
}
