import { Download, Pencil, Plus, SearchX, Trash2, Upload, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilterBar, FilterSelect, OwnerFilter } from '../components/crm/FilterBar'
import { ImportDialog } from '../components/crm/ImportDialog'
import { OwnerCell } from '../components/crm/OwnerCell'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge, StatusBadge } from '../components/ui/Badge'
import { Button, IconButton } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { Select } from '../components/ui/Fields'
import { muted } from '../components/ui/styles'
import { useToast } from '../components/ui/Toast'
import { useActions } from '../hooks/useActions'
import { matches, useFilters } from '../hooks/useFilters'
import { cn } from '../lib/cn'
import { exportContacts } from '../lib/contactCsv'
import { formatDate, plural, relativeTime } from '../lib/format'
import { contactName } from '../store/history'
import { useScoped } from '../store/selectors'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { CONTACT_SOURCES, CONTACT_STATUSES, type Contact, type ContactStatus } from '../types'

const NO_FILTERS = { q: '', status: '', source: '', owner: '', tag: '' }

export default function Contacts() {
  const navigate = useNavigate()
  const toast = useToast()
  const { contacts } = useScoped()
  const companies = useCrm((s) => s.companies)
  const users = useCrm((s) => s.users)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { setContactStatus } = useActions()
  const [filters, setFilters] = useFilters(NO_FILTERS)
  const [picked, setPicked] = useState(new Set<string>())
  const [importing, setImporting] = useState(false)

  const companyName = useMemo(() => new Map(companies.map((c) => [c.id, c.name])), [companies])
  const userName = useMemo(() => new Map(users.map((u) => [u.id, u.name])), [users])
  const tags = useMemo(() => [...new Set(contacts.flatMap((c) => c.tags))].sort(), [contacts])

  const rows = useMemo(
    () =>
      contacts.filter(
        (c) =>
          (!filters.status || c.status === filters.status) &&
          (!filters.source || c.source === filters.source) &&
          (!filters.owner || c.ownerId === filters.owner) &&
          (!filters.tag || c.tags.includes(filters.tag)) &&
          matches(
            filters.q,
            contactName(c),
            c.email,
            c.phone,
            c.title,
            c.companyId && companyName.get(c.companyId),
            c.tags.join(' '),
          ),
      ),
    [contacts, filters, companyName],
  )

  // Only rows that are still listed count, so a bulk action never touches hidden contacts.
  const selected = useMemo(() => new Set(rows.filter((r) => picked.has(r.id)).map((r) => r.id)), [rows, picked])
  const filtered = Object.values(filters).some(Boolean)

  const columns = useMemo(
    (): Column<Contact>[] => [
      {
        key: 'name',
        header: 'Name',
        sortValue: contactName,
        cell: (c) => (
          <span className="flex items-center gap-2">
            <Avatar name={contactName(c)} />
            <span className="min-w-0">
              <span className="block max-w-36 truncate font-medium" title={contactName(c)}>{contactName(c)}</span>
              <span className={`block max-w-36 truncate text-xs ${muted}`} title={c.email}>
                {c.email}
              </span>
            </span>
          </span>
        ),
      },
      {
        key: 'company',
        header: 'Company',
        sortValue: (c) => c.companyId && companyName.get(c.companyId),
        cell: (c) => <span className={cn('block max-w-40 truncate', !c.companyId && muted)}>{(c.companyId && companyName.get(c.companyId)) || '—'}</span>,
      },
      { key: 'status', header: 'Status', sortValue: (c) => CONTACT_STATUSES.indexOf(c.status), cell: (c) => <StatusBadge value={c.status} /> },
      { key: 'source', header: 'Source', sortValue: (c) => c.source, cell: (c) => c.source },
      {
        key: 'tags',
        header: 'Tags',
        cell: (c) => (
          <span className="flex gap-1" title={c.tags.join(', ')}>
            {c.tags.length > 0 && <Badge>{c.tags[0]}</Badge>}
            {c.tags.length > 1 && <Badge>+{c.tags.length - 1}</Badge>}
          </span>
        ),
      },
      { key: 'owner', header: 'Owner', sortValue: (c) => userName.get(c.ownerId), cell: (c) => <OwnerCell userId={c.ownerId} /> },
      {
        key: 'contacted',
        header: 'Last contacted',
        sortValue: (c) => c.lastContactedAt,
        cell: (c) => <span title={formatDate(c.lastContactedAt)}>{relativeTime(c.lastContactedAt)}</span>,
      },
      { key: 'created', header: 'Added', sortValue: (c) => c.createdAt, align: 'right', cell: (c) => formatDate(c.createdAt) },
      {
        key: 'actions',
        header: 'Actions',
        hideHeader: true,
        align: 'right',
        cell: (c) => (
          <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
            <IconButton icon={Pencil} label={`Edit ${contactName(c)}`} onClick={() => openPanel({ kind: 'contact', id: c.id })} />
            <IconButton icon={Trash2} label={`Delete ${contactName(c)}`} onClick={() => askDelete({ kind: 'contact', ids: [c.id] })} />
          </span>
        ),
      },
    ],
    [companyName, userName, openPanel, askDelete],
  )

  return (
    <>
      <PageHeader
        title="Contacts"
        subtitle={filtered ? `${rows.length} of ${plural(contacts.length, 'contact')}` : plural(contacts.length, 'contact')}
        actions={
          <>
            <Button icon={Upload} onClick={() => setImporting(true)}>
              Import
            </Button>
            <Button
              icon={Download}
              disabled={rows.length === 0}
              onClick={() => {
                exportContacts(rows, companies, users)
                toast({ title: `${plural(rows.length, 'contact')} exported` })
              }}
            >
              Export
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => openPanel({ kind: 'contact' })}>
              Add contact
            </Button>
          </>
        }
      />

      <FilterBar
        query={filters.q}
        onQuery={(q) => setFilters({ q })}
        searchLabel="Search contacts"
        active={filtered}
        onReset={() => setFilters(NO_FILTERS)}
      >
        <FilterSelect label="Filter by status" allLabel="All statuses" value={filters.status} onChange={(status) => setFilters({ status })} options={CONTACT_STATUSES} />
        <FilterSelect label="Filter by source" allLabel="All sources" value={filters.source} onChange={(source) => setFilters({ source })} options={CONTACT_SOURCES} />
        <OwnerFilter value={filters.owner} onChange={(owner) => setFilters({ owner })} />
        <FilterSelect label="Filter by tag" allLabel="All tags" value={filters.tag} onChange={(tag) => setFilters({ tag })} options={tags} />
      </FilterBar>

      {selected.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 dark:border-indigo-400/30 dark:bg-indigo-400/10">
          <span className="font-medium">{selected.size} selected</span>
          {selected.size < rows.length && (
            <Button size="sm" variant="ghost" onClick={() => setPicked(new Set(rows.map((r) => r.id)))}>
              Select all {rows.length}
            </Button>
          )}
          <Select
            aria-label="Change status of selected contacts"
            wrapperClassName="w-40"
            className="h-8 text-xs"
            value=""
            emptyLabel="Change status"
            options={CONTACT_STATUSES}
            onChange={(e) => {
              if (!e.target.value) return
              setContactStatus([...selected], e.target.value as ContactStatus)
              setPicked(new Set())
            }}
          />
          <Button size="sm" icon={Trash2} onClick={() => askDelete({ kind: 'contact', ids: [...selected] })}>
            Delete
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPicked(new Set())}>
            Clear selection
          </Button>
        </div>
      )}

      <DataTable
        label="Contacts"
        columns={columns}
        rows={rows}
        rowLabel={contactName}
        onRowClick={(c) => navigate(`/contacts/${c.id}`)}
        initialSort={{ key: 'created', dir: 'desc' }}
        selected={selected}
        onSelectedChange={setPicked}
        empty={
          filtered ? (
            <EmptyState
              icon={SearchX}
              title="No contacts match"
              description="Try a different search or remove a filter."
              action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}
            />
          ) : (
            <EmptyState
              icon={Users}
              title="No contacts yet"
              description="Add your first contact or bring in a list from a CSV file."
              action={
                <>
                  <Button icon={Upload} onClick={() => setImporting(true)}>
                    Import CSV
                  </Button>
                  <Button variant="primary" icon={Plus} onClick={() => openPanel({ kind: 'contact' })}>
                    Add contact
                  </Button>
                </>
              }
            />
          )
        }
      />
      <ImportDialog open={importing} onClose={() => setImporting(false)} />
    </>
  )
}
