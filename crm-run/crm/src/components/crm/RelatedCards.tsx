import { CircleCheckBig, Handshake, Plus, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMoney } from '../../hooks/useMoney'
import { cn } from '../../lib/cn'
import { formatDate, plural } from '../../lib/format'
import { contactName } from '../../store/history'
import { useCrm } from '../../store/useCrm'
import { useUi } from '../../store/useUi'
import type { Contact, ContactInput, Deal, DealInput, RelatedType } from '../../types'
import { Avatar } from '../ui/Avatar'
import { StatusBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { focusRing, muted } from '../ui/styles'
import { TaskList } from './TaskList'

const RowLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    className={cn(
      'flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-800/60',
      focusRing,
    )}
  >
    {children}
  </Link>
)

export function ContactsCard({ contacts, defaults }: { contacts: Contact[]; defaults: Partial<ContactInput> }) {
  const openPanel = useUi((s) => s.openPanel)
  const add = () => openPanel({ kind: 'contact', defaults })
  return (
    <Card
      title={`Contacts (${contacts.length})`}
      actions={
        <Button size="sm" icon={Plus} onClick={add}>
          Add contact
        </Button>
      }
    >
      {contacts.length === 0 ? (
        <EmptyState compact icon={Users} title="No contacts yet" description="Add the people you work with here." />
      ) : (
        <div className="-mx-2 max-h-80 overflow-y-auto">
          {contacts.map((c) => (
            <RowLink key={c.id} to={`/contacts/${c.id}`}>
              <Avatar name={contactName(c)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{contactName(c)}</span>
                <span className={cn('block truncate text-xs', muted)}>{c.title || c.email}</span>
              </span>
              <StatusBadge value={c.status} />
            </RowLink>
          ))}
        </div>
      )}
    </Card>
  )
}

export function DealsCard({ deals, defaults }: { deals: Deal[]; defaults: Partial<DealInput> }) {
  const openPanel = useUi((s) => s.openPanel)
  const { money } = useMoney()
  return (
    <Card
      title={`Deals (${deals.length})`}
      actions={
        <Button size="sm" icon={Plus} onClick={() => openPanel({ kind: 'deal', defaults })}>
          Add deal
        </Button>
      }
    >
      {deals.length === 0 ? (
        <EmptyState compact icon={Handshake} title="No deals yet" description="Add a deal to start tracking revenue." />
      ) : (
        <div className="-mx-2 max-h-80 overflow-y-auto">
          {deals.map((d) => (
            <RowLink key={d.id} to={`/deals/${d.id}`}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{d.title}</span>
                <span className={cn('block truncate text-xs', muted)}>
                  {d.closedAt ? `Closed ${formatDate(d.closedAt)}` : `Closes ${formatDate(d.expectedCloseDate)}`}
                </span>
              </span>
              <span className="tabular-nums">{money(d.value)}</span>
              <StatusBadge value={d.stage} />
            </RowLink>
          ))}
        </div>
      )}
    </Card>
  )
}

export function TasksCard({ relatedType, relatedId }: { relatedType: RelatedType; relatedId: string }) {
  const openPanel = useUi((s) => s.openPanel)
  const allTasks = useCrm((s) => s.tasks)
  const tasks = allTasks
    .filter((t) => t.relatedType === relatedType && t.relatedId === relatedId)
    .sort((a, b) => Number(a.done) - Number(b.done) || a.dueDate.localeCompare(b.dueDate))
  const open = tasks.filter((t) => !t.done).length
  return (
    <Card
      title={`Tasks (${tasks.length})`}
      subtitle={tasks.length > 0 ? plural(open, 'open task') : undefined}
      actions={
        <Button size="sm" icon={Plus} onClick={() => openPanel({ kind: 'task', defaults: { relatedType, relatedId } })}>
          Add task
        </Button>
      }
    >
      {tasks.length === 0 ? (
        <EmptyState compact icon={CircleCheckBig} title="No tasks yet" description="Add a follow-up so nothing slips." />
      ) : (
        <TaskList tasks={tasks} hideRelated />
      )}
    </Card>
  )
}
