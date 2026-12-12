import { useMemo } from 'react'
import { useToast } from '../components/ui/Toast'
import type { ImportRow } from '../lib/contactCsv'
import { plural } from '../lib/format'
import { contactName } from '../store/history'
import { useCrm } from '../store/useCrm'
import { useUi, type Deletion } from '../store/useUi'
import type {
  CompanyInput,
  ContactInput,
  ContactStatus,
  DealInput,
  DealStage,
  LogType,
  RelatedType,
  Task,
  TaskInput,
  UserInput,
} from '../types'

const NOUNS = {
  contact: ['contact', 'contacts'],
  company: ['company', 'companies'],
  deal: ['deal', 'deals'],
  task: ['task', 'tasks'],
} as const

/** Every change the interface can make: the store writes it and logs it, then a toast confirms it. */
export function useActions() {
  const toast = useToast()
  return useMemo(() => {
    const crm = useCrm.getState
    return {
      saveContact(input: ContactInput, id?: string) {
        if (id) crm().updateContact(id, input)
        const savedId = id ?? crm().addContact(input)
        toast({
          title: id ? 'Contact saved' : 'Contact created',
          description: contactName(input),
          link: id ? undefined : { to: `/contacts/${savedId}`, label: 'View contact' },
        })
      },
      patchContact(id: string, patch: Partial<ContactInput>) {
        crm().updateContact(id, patch)
        toast({ title: 'Contact saved' })
      },
      setContactStatus(ids: string[], status: ContactStatus) {
        crm().setContactStatus(ids, status)
        toast({ title: `${plural(ids.length, 'contact')} set to ${status}` })
      },
      importContacts(rows: ImportRow[]) {
        crm().importContacts(rows)
        toast({ title: `${plural(rows.length, 'contact')} imported` })
      },

      saveCompany(input: CompanyInput, id?: string) {
        if (id) crm().updateCompany(id, input)
        const savedId = id ?? crm().addCompany(input)
        toast({
          title: id ? 'Company saved' : 'Company created',
          description: input.name,
          link: id ? undefined : { to: `/companies/${savedId}`, label: 'View company' },
        })
      },
      patchCompany(id: string, patch: Partial<CompanyInput>) {
        crm().updateCompany(id, patch)
        toast({ title: 'Company saved' })
      },

      saveDeal(input: DealInput, id?: string) {
        if (id) crm().updateDeal(id, input)
        const savedId = id ?? crm().addDeal(input)
        toast({
          title: id ? 'Deal saved' : 'Deal created',
          description: input.title,
          link: id ? undefined : { to: `/deals/${savedId}`, label: 'View deal' },
        })
      },
      patchDeal(id: string, patch: Partial<DealInput>) {
        crm().updateDeal(id, patch)
        toast({ title: 'Deal saved' })
      },
      /** Lost needs a reason first, so that stage opens a dialog instead of moving straight away. */
      moveDeal(id: string, stage: DealStage, lostReason?: string) {
        const deal = crm().deals.find((d) => d.id === id)
        if (!deal || deal.stage === stage) return
        if (stage === 'Lost' && !lostReason) {
          useUi.setState({ losingDealId: id })
          return
        }
        crm().updateDeal(id, { stage, lostReason })
        toast({ title: stage === 'Won' ? 'Deal won' : `Moved to ${stage}`, description: deal.title })
      },

      saveTask(input: TaskInput, id?: string) {
        if (id) crm().updateTask(id, input)
        else crm().addTask(input)
        toast({ title: id ? 'Task saved' : 'Task created', description: input.title })
      },
      toggleTask(task: Task) {
        crm().updateTask(task.id, { done: !task.done })
        toast({ title: task.done ? 'Task reopened' : 'Task completed', description: task.title })
      },

      saveUser(input: UserInput, id?: string) {
        if (id) crm().updateUser(id, input)
        else crm().addUser(input)
        toast({ title: id ? 'User saved' : 'User added', description: input.name })
      },
      removeUser(id: string, reassignTo: string) {
        const user = crm().users.find((u) => u.id === id)
        crm().deleteUser(id, reassignTo)
        toast({ title: 'User removed', description: user?.name })
      },
      switchUser(id: string) {
        crm().setCurrentUser(id)
        const user = crm().users.find((u) => u.id === id)
        toast({ title: `Viewing as ${user?.name}`, description: user?.role === 'Admin' ? 'All records' : 'Own records only' })
      },

      logActivity(type: LogType, body: string, relatedType: RelatedType, relatedId: string) {
        crm().logActivity(type, body, relatedType, relatedId)
        toast({ title: `${type} logged` })
      },

      remove({ kind, ids, before }: Deletion) {
        before?.()
        if (kind === 'contact') crm().deleteContacts(ids)
        if (kind === 'company') crm().deleteCompanies(ids)
        if (kind === 'deal') crm().deleteDeals(ids)
        if (kind === 'task') crm().deleteTasks(ids)
        toast({ title: `${plural(ids.length, NOUNS[kind][0], NOUNS[kind][1])} deleted` })
      },

      resetDemo() {
        crm().resetDemo()
        toast({ title: 'Demo data restored' })
      },
      clearAll() {
        crm().clearAll()
        toast({ title: 'All data cleared' })
      },
    }
  }, [toast])
}
