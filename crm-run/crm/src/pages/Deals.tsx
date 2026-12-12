import { Columns3, Handshake, Pencil, Plus, SearchX, Table2, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { DealBoard } from '../components/crm/DealBoard'
import { FilterBar, FilterSelect, OwnerFilter } from '../components/crm/FilterBar'
import { OwnerCell } from '../components/crm/OwnerCell'
import { PageHeader } from '../components/layout/PageHeader'
import { StatusBadge } from '../components/ui/Badge'
import { Button, IconButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataTable, type Column } from '../components/ui/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { muted } from '../components/ui/styles'
import { Tabs } from '../components/ui/Tabs'
import { matches, useFilters } from '../hooks/useFilters'
import { useMoney } from '../hooks/useMoney'
import { formatDate, percent, plural } from '../lib/format'
import { isOpen, sumValue, sumWeighted } from '../lib/stages'
import { contactName } from '../store/history'
import { useScoped } from '../store/selectors'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { DEAL_STAGES, type Deal } from '../types'

const NO_FILTERS = { q: '', stage: '', owner: '' }
const VIEWS = [
  { value: 'board', label: 'Board', icon: Columns3 },
  { value: 'table', label: 'Table', icon: Table2 },
]

export default function Deals() {
  const navigate = useNavigate()
  const { deals } = useScoped()
  const companies = useCrm((s) => s.companies)
  const contacts = useCrm((s) => s.contacts)
  const users = useCrm((s) => s.users)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { money } = useMoney()
  const [{ view, q, owner, ...rest }, setFilters] = useFilters({ ...NO_FILTERS, view: 'board' })
  // The board already splits by stage, so that filter belongs to the table.
  const stage = view === 'table' ? rest.stage : ''
  const filtered = Boolean(q || owner || stage)

  const names = useMemo(
    () =>
      new Map<string, string>([
        ...companies.map((c): [string, string] => [c.id, c.name]),
        ...contacts.map((c): [string, string] => [c.id, contactName(c)]),
        ...users.map((u): [string, string] => [u.id, u.name]),
      ]),
    [companies, contacts, users],
  )
  const nameOf = (id?: string) => (id ? names.get(id) : undefined)

  const rows = deals.filter(
    (d) =>
      (!owner || d.ownerId === owner) &&
      (!stage || d.stage === stage) &&
      matches(q, d.title, nameOf(d.companyId), nameOf(d.contactId)),
  )
  const open = rows.filter(isOpen)

  const columns: Column<Deal>[] = [
    {
      key: 'title',
      header: 'Deal',
      sortValue: (d) => d.title,
      cell: (d) => <span className="font-medium">{d.title}</span>,
    },
    {
      key: 'company',
      header: 'Company',
      sortValue: (d) => nameOf(d.companyId),
      cell: (d) => nameOf(d.companyId) ?? <span className={muted}>—</span>,
    },
    {
      key: 'stage',
      header: 'Stage',
      sortValue: (d) => DEAL_STAGES.indexOf(d.stage),
      cell: (d) => <StatusBadge value={d.stage} />,
    },
    { key: 'value', header: 'Value', align: 'right', sortValue: (d) => d.value, cell: (d) => money(d.value) },
    {
      key: 'probability',
      header: 'Probability',
      align: 'right',
      sortValue: (d) => d.probability,
      cell: (d) => percent(d.probability),
    },
    {
      key: 'close',
      header: 'Expected close',
      align: 'right',
      sortValue: (d) => d.expectedCloseDate,
      cell: (d) => formatDate(d.expectedCloseDate),
    },
    {
      key: 'owner',
      header: 'Owner',
      sortValue: (d) => nameOf(d.ownerId),
      cell: (d) => <OwnerCell userId={d.ownerId} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      hideHeader: true,
      align: 'right',
      cell: (d) => (
        <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
          <IconButton icon={Pencil} label={`Edit ${d.title}`} onClick={() => openPanel({ kind: 'deal', id: d.id })} />
          <IconButton icon={Trash2} label={`Delete ${d.title}`} onClick={() => askDelete({ kind: 'deal', ids: [d.id] })} />
        </span>
      ),
    },
  ]

  const add = (
    <Button variant="primary" icon={Plus} onClick={() => openPanel({ kind: 'deal' })}>
      Add deal
    </Button>
  )
  const empty = filtered ? (
    <EmptyState
      icon={SearchX}
      title="No deals match"
      description="Try a different search or remove a filter."
      action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
    />
  ) : (
    <EmptyState
      icon={Handshake}
      title="No deals yet"
      description="Add a deal to start building your pipeline."
      action={add}
    />
  )

  return (
    <>
      <PageHeader
        title="Deals"
        subtitle={`${plural(open.length, 'open deal')} worth ${money(sumValue(open))}, ${money(sumWeighted(open))} weighted`}
        actions={
          <>
            <Tabs
              variant="pill"
              label="Deals view"
              items={VIEWS}
              value={view}
              onChange={(next) => setFilters({ view: next })}
            />
            {add}
          </>
        }
      />
      <FilterBar
        query={q}
        onQuery={(value) => setFilters({ q: value })}
        searchLabel="Search deals"
        active={filtered}
        onReset={() => setFilters(NO_FILTERS)}
      >
        {view === 'table' && (
          <FilterSelect
            label="Filter by stage"
            allLabel="All stages"
            value={stage}
            onChange={(value) => setFilters({ stage: value })}
            options={DEAL_STAGES}
          />
        )}
        <OwnerFilter value={owner} onChange={(value) => setFilters({ owner: value })} />
      </FilterBar>
      {view === 'table' ? (
        <DataTable
          label="Deals"
          columns={columns}
          rows={rows}
          rowLabel={(d) => d.title}
          onRowClick={(d) => navigate(`/deals/${d.id}`)}
          initialSort={{ key: 'close', dir: 'asc' }}
          empty={empty}
        />
      ) : rows.length === 0 ? (
        <Card>{empty}</Card>
      ) : (
        <DealBoard deals={rows} />
      )}
    </>
  )
}
