import { Search, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Fields'

interface FilterBarProps {
  query: string
  onQuery: (value: string) => void
  searchLabel: string
  /** True when any filter is on, which shows the reset button. */
  active: boolean
  onReset: () => void
  children?: ReactNode
}

export const FilterBar = ({ query, onQuery, searchLabel, active, onReset, children }: FilterBarProps) => (
  <div className="mb-4 flex flex-wrap items-center gap-2">
    <div className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
      <Input
        type="search"
        aria-label={searchLabel}
        placeholder={searchLabel}
        className="pl-9"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
      />
    </div>
    {children}
    {active && (
      <Button variant="ghost" icon={X} onClick={onReset}>
        Clear filters
      </Button>
    )}
  </div>
)

interface FilterSelectProps {
  label: string
  allLabel: string
  value: string
  onChange: (value: string) => void
  options: readonly (string | { value: string; label: string })[]
}

export const FilterSelect = ({ label, allLabel, value, onChange, options }: FilterSelectProps) => (
  <Select
    aria-label={label}
    wrapperClassName="w-[calc(50%-0.25rem)] sm:w-40"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    options={options}
    emptyLabel={allLabel}
  />
)

/** Sales Reps only ever see their own records, so the owner filter is for admins. */
export function OwnerFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const users = useCrm((s) => s.users)
  if (useCurrentUser().role !== 'Admin') return null
  return (
    <FilterSelect
      label="Filter by owner"
      allLabel="All owners"
      value={value}
      onChange={onChange}
      options={users.map((u) => ({ value: u.id, label: u.name }))}
    />
  )
}
