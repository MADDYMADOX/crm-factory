import { Building2, Pencil, Plus, SearchX, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilterBar, FilterSelect, OwnerFilter } from '../components/crm/FilterBar'
import { OwnerCell } from '../components/crm/OwnerCell'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Button, IconButton } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { muted } from '../components/ui/styles'
import { matches, useFilters } from '../hooks/useFilters'
import { useMoney } from '../hooks/useMoney'
import { plural } from '../lib/format'
import { isOpen, sumValue } from '../lib/stages'
import { useScoped } from '../store/selectors'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { COMPANY_SIZES, type Company } from '../types'

const NO_FILTERS = { q: '', industry: '', size: '', owner: '' }

interface CompanyRow extends Company {
  contactCount: number
  openValue: number
  wonValue: number
}

export default function Companies() {
  const navigate = useNavigate()
  const { companies } = useScoped()
  const contacts = useCrm((s) => s.contacts)
  const deals = useCrm((s) => s.deals)
  const users = useCrm((s) => s.users)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { money } = useMoney()
  const [filters, setFilters] = useFilters(NO_FILTERS)
  const filtered = Object.values(filters).some(Boolean)

  const industries = useMemo(() => [...new Set(companies.map((c) => c.industry).filter(Boolean))].sort(), [companies])
  const userName = useMemo(() => new Map(users.map((u) => [u.id, u.name])), [users])

  const rows = useMemo(
    () =>
      companies
        .filter(
          (c) =>
            (!filters.industry || c.industry === filters.industry) &&
            (!filters.size || c.size === filters.size) &&
            (!filters.owner || c.ownerId === filters.owner) &&
            matches(filters.q, c.name, c.industry, c.city, c.website),
        )
        .map((c): CompanyRow => {
          const own = deals.filter((d) => d.companyId === c.id)
          return {
            ...c,
            contactCount: contacts.filter((p) => p.companyId === c.id).length,
            openValue: sumValue(own.filter(isOpen)),
            wonValue: sumValue(own.filter((d) => d.stage === 'Won')),
          }
        }),
    [companies, contacts, deals, filters],
  )

  const columns = useMemo(
    (): Column<CompanyRow>[] => [
      {
        key: 'name',
        header: 'Company',
        sortValue: (c) => c.name,
        cell: (c) => (
          <span className="flex items-center gap-3">
            <Avatar name={c.name} square />
            <span className="min-w-0">
              <span className="block font-medium">{c.name}</span>
              <span className={`block text-xs ${muted}`}>{c.website || 'No website'}</span>
            </span>
          </span>
        ),
      },
      { key: 'industry', header: 'Industry', sortValue: (c) => c.industry, cell: (c) => c.industry || <span className={muted}>—</span> },
      { key: 'city', header: 'City', sortValue: (c) => c.city, cell: (c) => c.city || <span className={muted}>—</span> },
      { key: 'size', header: 'Size', sortValue: (c) => COMPANY_SIZES.indexOf(c.size), cell: (c) => c.size },
      { key: 'owner', header: 'Owner', sortValue: (c) => userName.get(c.ownerId), cell: (c) => <OwnerCell userId={c.ownerId} /> },
      { key: 'contacts', header: 'Contacts', align: 'right', sortValue: (c) => c.contactCount, cell: (c) => c.contactCount },
      { key: 'open', header: 'Open pipeline', align: 'right', sortValue: (c) => c.openValue, cell: (c) => money(c.openValue) },
      { key: 'won', header: 'Won revenue', align: 'right', sortValue: (c) => c.wonValue, cell: (c) => money(c.wonValue) },
      {
        key: 'actions',
        header: 'Actions',
        hideHeader: true,
        align: 'right',
        cell: (c) => (
          <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
            <IconButton icon={Pencil} label={`Edit ${c.name}`} onClick={() => openPanel({ kind: 'company', id: c.id })} />
            <IconButton icon={Trash2} label={`Delete ${c.name}`} onClick={() => askDelete({ kind: 'company', ids: [c.id] })} />
          </span>
        ),
      },
    ],
    [userName, money, openPanel, askDelete],
  )

  const add = (
    <Button variant="primary" icon={Plus} onClick={() => openPanel({ kind: 'company' })}>
      Add company
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Companies"
        subtitle={
          filtered
            ? `${rows.length} of ${plural(companies.length, 'company', 'companies')}`
            : plural(companies.length, 'company', 'companies')
        }
        actions={add}
      />
      <FilterBar
        query={filters.q}
        onQuery={(q) => setFilters({ q })}
        searchLabel="Search companies"
        active={filtered}
        onReset={() => setFilters(NO_FILTERS)}
      >
        <FilterSelect label="Filter by industry" allLabel="All industries" value={filters.industry} onChange={(industry) => setFilters({ industry })} options={industries} />
        <FilterSelect label="Filter by size" allLabel="All sizes" value={filters.size} onChange={(size) => setFilters({ size })} options={COMPANY_SIZES} />
        <OwnerFilter value={filters.owner} onChange={(owner) => setFilters({ owner })} />
      </FilterBar>
      <DataTable
        label="Companies"
        columns={columns}
        rows={rows}
        rowLabel={(c) => c.name}
        onRowClick={(c) => navigate(`/companies/${c.id}`)}
        initialSort={{ key: 'name', dir: 'asc' }}
        empty={
          filtered ? (
            <EmptyState
              icon={SearchX}
              title="No companies match"
              description="Try a different search or remove a filter."
              action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
            />
          ) : (
            <EmptyState icon={Building2} title="No companies yet" description="Add the businesses you sell to, then link contacts and deals." action={add} />
          )
        }
      />
    </>
  )
}
