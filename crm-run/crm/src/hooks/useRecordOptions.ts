import { useMemo } from 'react'
import type { Option } from '../components/ui/Fields'
import { contactName } from '../store/history'
import { useCurrentUser, useScoped } from '../store/selectors'
import { useCrm } from '../store/useCrm'

const byLabel = (a: Option, b: Option) => a.label.localeCompare(b.label)

/** Choices for linking records. Ids in `keep` stay selectable even if the current user does not own them. */
export function useRecordOptions(keep: { companyId?: string; contactId?: string; dealId?: string } = {}) {
  const scoped = useScoped()
  const companies = useCrm((s) => s.companies)
  const contacts = useCrm((s) => s.contacts)
  const deals = useCrm((s) => s.deals)
  const { companyId, contactId, dealId } = keep

  return useMemo(() => {
    const include = <T extends { id: string }>(visible: T[], all: T[], id?: string) => {
      const extra = id && !visible.some((r) => r.id === id) ? all.find((r) => r.id === id) : undefined
      return extra ? [...visible, extra] : visible
    }
    return {
      companies: include(scoped.companies, companies, companyId)
        .map((c) => ({ value: c.id, label: c.name }))
        .sort(byLabel),
      contacts: include(scoped.contacts, contacts, contactId)
        .map((c) => ({ value: c.id, label: contactName(c), companyId: c.companyId }))
        .sort(byLabel),
      deals: include(scoped.deals, deals, dealId)
        .map((d) => ({ value: d.id, label: d.title }))
        .sort(byLabel),
    }
  }, [scoped, companies, contacts, deals, companyId, contactId, dealId])
}

/** Admins can assign anyone. Sales Reps keep the current owner, which is themselves on new records. */
export function useOwnerOptions() {
  const users = useCrm((s) => s.users)
  const locked = useCurrentUser().role !== 'Admin'
  return { options: users.map((u): Option => ({ value: u.id, label: u.name })), locked }
}
