import { CalendarClock, CircleCheckBig, Plus, SearchX, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { FilterBar, FilterSelect, OwnerFilter } from '../components/crm/FilterBar'
import { TaskList } from '../components/crm/TaskList'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Tabs } from '../components/ui/Tabs'
import { matches, useFilters } from '../hooks/useFilters'
import { plural } from '../lib/format'
import { contactName } from '../store/history'
import { taskTab, useScoped, type TaskTab } from '../store/selectors'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { PRIORITIES, type Task } from '../types'

const NO_FILTERS = { q: '', priority: '', owner: '' }
const TABS: { value: TaskTab; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
]
const EMPTY: Record<TaskTab, { icon: LucideIcon; title: string; description: string }> = {
  today: { icon: CircleCheckBig, title: 'Nothing due today', description: 'Add a task or look at what is coming up.' },
  upcoming: { icon: CalendarClock, title: 'Nothing coming up', description: 'Plan your next follow-up.' },
  overdue: { icon: CircleCheckBig, title: 'Nothing overdue', description: 'Every task is on schedule.' },
  completed: { icon: CircleCheckBig, title: 'No completed tasks', description: 'Tasks you check off are kept here.' },
}

/** Soonest first, then the most urgent. */
const byDue = (a: Task, b: Task) =>
  a.dueDate.localeCompare(b.dueDate) || PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority)
const byFinished = (a: Task, b: Task) => b.updatedAt.localeCompare(a.updatedAt)

export default function Tasks() {
  const { tasks } = useScoped()
  const contacts = useCrm((s) => s.contacts)
  const companies = useCrm((s) => s.companies)
  const deals = useCrm((s) => s.deals)
  const openPanel = useUi((s) => s.openPanel)
  const [{ tab: tabParam, q, priority, owner }, setFilters] = useFilters({ ...NO_FILTERS, tab: 'today' })
  const tab = TABS.find((t) => t.value === tabParam)?.value ?? 'today'
  const filtered = Boolean(q || priority || owner)

  const recordNames = useMemo(
    () =>
      new Map<string, string>([
        ...contacts.map((c): [string, string] => [c.id, contactName(c)]),
        ...companies.map((c): [string, string] => [c.id, c.name]),
        ...deals.map((d): [string, string] => [d.id, d.title]),
      ]),
    [contacts, companies, deals],
  )

  const groups = useMemo(() => {
    const result: Record<TaskTab, Task[]> = { today: [], upcoming: [], overdue: [], completed: [] }
    for (const task of tasks) {
      if (
        (!priority || task.priority === priority) &&
        (!owner || task.ownerId === owner) &&
        matches(q, task.title, task.relatedId && recordNames.get(task.relatedId))
      ) {
        result[taskTab(task)].push(task)
      }
    }
    result.today.sort(byDue)
    result.upcoming.sort(byDue)
    result.overdue.sort(byDue)
    result.completed.sort(byFinished)
    return result
  }, [tasks, recordNames, q, priority, owner])

  const visible = groups[tab]
  const add = (
    <Button variant="primary" icon={Plus} onClick={() => openPanel({ kind: 'task' })}>
      Add task
    </Button>
  )

  return (
    <>
      <PageHeader title="Tasks" subtitle={plural(tasks.filter((t) => !t.done).length, 'open task')} actions={add} />
      <FilterBar
        query={q}
        onQuery={(value) => setFilters({ q: value })}
        searchLabel="Search tasks"
        active={filtered}
        onReset={() => setFilters(NO_FILTERS)}
      >
        <FilterSelect
          label="Filter by priority"
          allLabel="All priorities"
          value={priority}
          onChange={(value) => setFilters({ priority: value })}
          options={PRIORITIES}
        />
        <OwnerFilter value={owner} onChange={(value) => setFilters({ owner: value })} />
      </FilterBar>
      <Card bodyClassName="">
        <div className="px-2">
          <Tabs
            label="Tasks by due date"
            items={TABS.map((t) => ({ ...t, count: groups[t.value].length }))}
            value={tab}
            onChange={(value) => setFilters({ tab: value })}
          />
        </div>
        {visible.length > 0 ? (
          <div className="p-5">
            <TaskList tasks={visible} />
          </div>
        ) : filtered ? (
          <EmptyState
            icon={SearchX}
            title="No tasks match"
            description="Try a different search, filter or tab."
            action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
          />
        ) : (
          <EmptyState {...EMPTY[tab]} action={add} />
        )}
      </Card>
    </>
  )
}
