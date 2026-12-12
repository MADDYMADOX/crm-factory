import {
  ChartColumn,
  ChartPie,
  CircleCheckBig,
  CircleDollarSign,
  ChartLine,
  Percent,
  Plus,
  Scale,
  TriangleAlert,
  Trophy,
  UserPlus,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BarSeries } from '../components/charts/BarSeries'
import { RevenueArea } from '../components/charts/RevenueArea'
import { SourceDonut } from '../components/charts/SourceDonut'
import { TaskList } from '../components/crm/TaskList'
import { Timeline } from '../components/crm/Timeline'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, KpiCard } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { textLink } from '../components/ui/styles'
import { useMoney } from '../hooks/useMoney'
import { dayKey, formatDate, percent, plural } from '../lib/format'
import {
  contactsBySource,
  dashboardKpis,
  dealsByStage,
  lastSixMonths,
  revenueByMonth,
  useCurrentUser,
  useScoped,
} from '../store/selectors'
import { useUi } from '../store/useUi'

export default function Dashboard() {
  const user = useCurrentUser()
  const data = useScoped()
  const openPanel = useUi((s) => s.openPanel)
  const { money } = useMoney()

  const kpis = useMemo(() => dashboardKpis(data), [data])
  const revenue = useMemo(() => revenueByMonth(data.deals, lastSixMonths()), [data.deals])
  const stages = useMemo(() => dealsByStage(data.deals), [data.deals])
  const sources = useMemo(() => contactsBySource(data.contacts), [data.contacts])

  const today = dayKey()
  const myTasks = data.tasks
    .filter((t) => t.ownerId === user.id && t.dueDate === today)
    .sort((a, b) => Number(a.done) - Number(b.done))
  const left = myTasks.filter((t) => !t.done).length
  const addDeal = (
    <Button icon={Plus} onClick={() => openPanel({ kind: 'deal' })}>
      Add deal
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${formatDate(new Date())} · ${user.role === 'Admin' ? 'All team records' : 'Your records'}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        <KpiCard label="Open pipeline value" value={money(kpis.openValue)} icon={CircleDollarSign} hint={`across ${plural(kpis.openCount, 'open deal')}`} />
        <KpiCard label="Weighted forecast" value={money(kpis.weighted)} icon={Scale} hint="open value × probability" />
        <KpiCard label="Won this month" value={money(kpis.wonValue)} icon={Trophy} delta={kpis.wonDelta} hint={kpis.wonDelta === undefined ? 'nothing won last month' : 'vs last month'} />
        <KpiCard label="Win rate" value={percent(kpis.winRate)} icon={Percent} hint={`${kpis.wonCount} won, ${kpis.lostCount} lost`} />
        <KpiCard label="New contacts this month" value={String(kpis.newContacts)} icon={UserPlus} delta={kpis.newContactsDelta} hint={kpis.newContactsDelta === undefined ? 'none added last month' : 'vs last month'} />
        <KpiCard label="Overdue tasks" value={String(kpis.overdue)} icon={TriangleAlert} tone={kpis.overdue > 0 ? 'danger' : 'default'} hint={kpis.overdue > 0 ? 'need attention' : 'all caught up'} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-12">
        <Card title="Revenue won" subtitle="Last 6 months, by close date" className="lg:col-span-2 xl:col-span-5">
          {revenue.some((m) => m.count > 0) ? (
            <RevenueArea data={revenue} />
          ) : (
            <EmptyState icon={ChartLine} title="No revenue yet" description="Won deals from the last 6 months appear here." action={addDeal} />
          )}
        </Card>
        <Card title="Deals by stage" subtitle="Number of deals" className="xl:col-span-4">
          {data.deals.length > 0 ? (
            <BarSeries
              label="Deals by stage"
              layout="rows"
              format={String}
              data={stages.map((s) => ({
                label: s.stage,
                title: s.stage,
                value: s.count,
                lines: [
                  { label: 'Deals', value: String(s.count), color: 'var(--chart-indigo)' },
                  { label: 'Value', value: money(s.value) },
                ],
              }))}
            />
          ) : (
            <EmptyState icon={ChartColumn} title="No deals yet" description="Add a deal to see your pipeline." action={addDeal} />
          )}
        </Card>
        <Card title="Leads by source" subtitle="Where contacts came from" className="xl:col-span-3">
          {data.contacts.length > 0 ? (
            <SourceDonut data={sources} />
          ) : (
            <EmptyState
              icon={ChartPie}
              title="No contacts yet"
              description="Add a contact to see where leads come from."
              action={
                <Button icon={Plus} onClick={() => openPanel({ kind: 'contact' })}>
                  Add contact
                </Button>
              }
            />
          )}
        </Card>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <Card
          title="My tasks today"
          subtitle={myTasks.length > 0 ? `${left} left of ${myTasks.length}` : undefined}
          actions={
            <Link to="/tasks" className={`text-xs ${textLink}`}>
              View all tasks
            </Link>
          }
        >
          {myTasks.length > 0 ? (
            <TaskList tasks={myTasks} />
          ) : (
            <EmptyState
              compact
              icon={CircleCheckBig}
              title="Nothing due today"
              description="Tasks assigned to you that are due today show up here."
              action={
                <Button icon={Plus} onClick={() => openPanel({ kind: 'task' })}>
                  Add task
                </Button>
              }
            />
          )}
        </Card>
        <Card title="Recent activity" subtitle="Latest 10 updates">
          <Timeline activities={data.activities.slice(0, 10)} emptyText="Changes and logged conversations show up here." />
        </Card>
      </div>
    </>
  )
}
