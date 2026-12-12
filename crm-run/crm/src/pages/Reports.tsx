import { parseISO, startOfYear, subDays, subMonths } from 'date-fns'
import { useMemo } from 'react'
import { BarSeries } from '../components/charts/BarSeries'
import { ReportCard, type ReportColumn } from '../components/crm/ReportCard'
import { PageHeader } from '../components/layout/PageHeader'
import { StatusBadge } from '../components/ui/Badge'
import { Field, Input, Select } from '../components/ui/Fields'
import { useFilters } from '../hooks/useFilters'
import { useMoney } from '../hooks/useMoney'
import { dayKey, formatDate, percent, plural } from '../lib/format'
import {
  inRange,
  lastSixMonths,
  pipelineByStage,
  revenueByMonth,
  sourceConversion,
  useCurrentUser,
  useScoped,
  winRateByOwner,
  type DayRange,
} from '../store/selectors'
import type { CrmData } from '../types'

const PRESETS = [
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '6m', label: 'Last 6 months' },
  { value: 'year', label: 'This year' },
  { value: '12m', label: 'Last 12 months' },
  { value: 'all', label: 'All time' },
  { value: 'custom', label: 'Custom range' },
]
/** Four-digit years only, so a half-typed date never draws thousands of months. */
const ISO_DAY = /^(19|20|21)\d{2}-\d{2}-\d{2}$/

function presetRange(preset: string, data: CrmData): DayRange {
  const now = new Date()
  const to = dayKey(now)
  if (preset === '30d') return { from: dayKey(subDays(now, 29)), to }
  if (preset === '90d') return { from: dayKey(subDays(now, 89)), to }
  if (preset === 'year') return { from: dayKey(startOfYear(now)), to }
  if (preset === '12m') return { from: dayKey(subMonths(now, 12)), to }
  if (preset === 'all') {
    const first = [...data.contacts, ...data.deals].map((r) => r.createdAt).sort()[0]
    return { from: first ? dayKey(parseISO(first)) : to, to }
  }
  return lastSixMonths(now)
}

type OwnerRow = ReturnType<typeof winRateByOwner>[number]
type MonthRow = ReturnType<typeof revenueByMonth>[number]
type StageRow = ReturnType<typeof pipelineByStage>[number]
type SourceRow = ReturnType<typeof sourceConversion>[number]

const oneDecimal = (value: number) => Math.round(value * 10) / 10
const sum = <T,>(rows: T[], pick: (row: T) => number) => rows.reduce((total, row) => total + pick(row), 0)

export default function Reports() {
  const data = useScoped()
  const user = useCurrentUser()
  const { money, compact, currency } = useMoney()
  const [filters, setFilters] = useFilters({ range: '6m', from: '', to: '' })
  const preset = PRESETS.some((p) => p.value === filters.range) ? filters.range : '6m'

  const { range, problem } = useMemo((): { range: DayRange; problem?: string } => {
    if (preset !== 'custom') return { range: presetRange(preset, data) }
    const custom = { from: filters.from, to: filters.to }
    if (!ISO_DAY.test(custom.from) || !ISO_DAY.test(custom.to)) return { range: custom, problem: 'Enter both dates' }
    return { range: custom, problem: custom.from > custom.to ? 'Must be before the end date' : undefined }
  }, [preset, filters.from, filters.to, data])

  const { owners, months, stages, sources } = useMemo(() => {
    if (problem) return { owners: [], months: [], stages: [], sources: [] }
    return {
      owners: winRateByOwner(data.deals, data.users, range),
      months: revenueByMonth(data.deals, range),
      stages: pipelineByStage(data.deals.filter((d) => inRange(d.createdAt, range))),
      sources: sourceConversion(data.contacts, data.deals, range),
    }
  }, [data, range, problem])

  const wonCount = sum(months, (m) => m.count)
  const revenue = sum(months, (m) => m.value)
  const stageCount = sum(stages, (s) => s.count)
  const added = sum(sources, (s) => s.contacts)
  const customers = sum(sources, (s) => s.customers)
  const conversion = added ? (customers / added) * 100 : 0

  const label = { cell: 'Total', raw: 'Total' }
  const count = (value: number) => ({ cell: value, raw: value })
  const amount = (value: number) => ({ cell: money(value), raw: value })

  const monthColumns: ReportColumn<MonthRow>[] = [
    { header: 'Month', cell: (r) => r.fullLabel, raw: (r) => r.fullLabel, total: label },
    { header: 'Deals won', align: 'right', cell: (r) => r.count, raw: (r) => r.count, total: count(wonCount) },
    { header: `Revenue (${currency})`, align: 'right', cell: (r) => money(r.value), raw: (r) => r.value, total: amount(revenue) },
  ]
  const ownerColumns: ReportColumn<OwnerRow>[] = [
    { header: 'Owner', cell: (r) => r.name, raw: (r) => r.name },
    { header: 'Won', align: 'right', cell: (r) => r.won, raw: (r) => r.won },
    { header: 'Lost', align: 'right', cell: (r) => r.lost, raw: (r) => r.lost },
    { header: 'Win rate %', align: 'right', cell: (r) => percent(r.rate), raw: (r) => oneDecimal(r.rate) },
    { header: `Revenue (${currency})`, align: 'right', cell: (r) => money(r.revenue), raw: (r) => r.revenue },
  ]
  const stageColumns: ReportColumn<StageRow>[] = [
    { header: 'Stage', cell: (r) => <StatusBadge value={r.stage} />, raw: (r) => r.stage, total: label },
    { header: 'Deals', align: 'right', cell: (r) => r.count, raw: (r) => r.count, total: count(stageCount) },
    { header: `Value (${currency})`, align: 'right', cell: (r) => money(r.value), raw: (r) => r.value, total: amount(sum(stages, (s) => s.value)) },
    { header: `Weighted (${currency})`, align: 'right', cell: (r) => money(r.weighted), raw: (r) => r.weighted, total: amount(sum(stages, (s) => s.weighted)) },
  ]
  const sourceColumns: ReportColumn<SourceRow>[] = [
    { header: 'Source', cell: (r) => r.source, raw: (r) => r.source, total: label },
    { header: 'Contacts', align: 'right', cell: (r) => r.contacts, raw: (r) => r.contacts, total: count(added) },
    { header: 'Customers', align: 'right', cell: (r) => r.customers, raw: (r) => r.customers, total: count(customers) },
    { header: 'Conversion %', align: 'right', cell: (r) => percent(r.rate), raw: (r) => oneDecimal(r.rate), total: { cell: percent(conversion), raw: oneDecimal(conversion) } },
    { header: `Won revenue (${currency})`, align: 'right', cell: (r) => money(r.revenue), raw: (r) => r.revenue, total: amount(sum(sources, (s) => s.revenue)) },
  ]

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle={
          problem
            ? 'Fix the date range to see results'
            : `${formatDate(range.from)} to ${formatDate(range.to)} · ${user.role === 'Admin' ? 'All team records' : 'Your records'}`
        }
      />
      <div className="mb-6 flex flex-wrap items-start gap-3">
        <Field label="Date range" className="w-full sm:w-44">
          {(p) => (
            <Select
              {...p}
              value={preset}
              options={PRESETS}
              onChange={(e) =>
                setFilters(
                  e.target.value === 'custom'
                    ? { range: 'custom', from: range.from, to: range.to }
                    : { range: e.target.value, from: '', to: '' },
                )
              }
            />
          )}
        </Field>
        <Field label="From" error={problem} className="w-[calc(50%-0.375rem)] sm:w-44">
          {(p) => (
            <Input
              {...p}
              type="date"
              value={range.from}
              onChange={(e) => setFilters({ range: 'custom', from: e.target.value, to: range.to })}
            />
          )}
        </Field>
        <Field label="To" className="w-[calc(50%-0.375rem)] sm:w-44">
          {(p) => (
            <Input
              {...p}
              type="date"
              value={range.to}
              onChange={(e) => setFilters({ range: 'custom', from: range.from, to: e.target.value })}
            />
          )}
        </Field>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <ReportCard
          title="Revenue by month"
          subtitle="Won deals, by the day they closed"
          fileName="revenue-by-month"
          range={range}
          rows={months}
          rowKey={(r) => r.key}
          columns={monthColumns}
          isEmpty={wonCount === 0}
          emptyText="No deals were won between these dates."
          chart={
            <BarSeries
              label="Revenue by month"
              layout="columns"
              format={compact}
              data={months.map((m) => ({
                label: months.length > 12 ? m.fullLabel : m.label,
                title: m.fullLabel,
                value: m.value,
                lines: [
                  { label: 'Revenue won', value: money(m.value), color: 'var(--chart-indigo)' },
                  { label: 'Closed', value: plural(m.count, 'deal') },
                ],
              }))}
            />
          }
        />
        <ReportCard
          title="Win rate by owner"
          subtitle="Won deals as a share of all deals closed in this period"
          fileName="win-rate-by-owner"
          range={range}
          rows={owners}
          rowKey={(r) => r.userId}
          columns={ownerColumns}
          isEmpty={owners.length === 0}
          emptyText="No deals were closed between these dates."
          chart={
            <BarSeries
              label="Win rate by owner"
              layout="rows"
              format={percent}
              max={100}
              data={owners.map((o) => ({
                label: o.name.split(' ')[0],
                title: o.name,
                value: o.rate,
                lines: [
                  { label: 'Win rate', value: percent(o.rate), color: 'var(--chart-indigo)' },
                  { label: 'Won', value: String(o.won) },
                  { label: 'Lost', value: String(o.lost) },
                ],
              }))}
            />
          }
        />
        <ReportCard
          title="Pipeline by stage"
          subtitle="Deals added in this period that are still open"
          fileName="pipeline-by-stage"
          range={range}
          rows={stages}
          rowKey={(r) => r.stage}
          columns={stageColumns}
          isEmpty={stageCount === 0}
          emptyText="No open deals were added between these dates."
          chart={
            <BarSeries
              label="Pipeline by stage"
              layout="rows"
              format={compact}
              data={stages.map((s) => ({
                label: s.stage,
                title: s.stage,
                value: s.value,
                lines: [
                  { label: 'Value', value: money(s.value), color: 'var(--chart-indigo)' },
                  { label: 'Weighted', value: money(s.weighted) },
                  { label: 'Deals', value: String(s.count) },
                ],
              }))}
            />
          }
        />
        <ReportCard
          title="Lead source conversion"
          subtitle="Contacts added in this period that became customers"
          fileName="lead-source-conversion"
          range={range}
          rows={sources}
          rowKey={(r) => r.source}
          columns={sourceColumns}
          isEmpty={added === 0}
          emptyText="No contacts were added between these dates."
        />
      </div>
    </>
  )
}
