import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeed } from '../data/seed'
import type { ImportRow } from '../lib/contactCsv'
import { isClosedStage, STAGE_PROBABILITY } from '../lib/stages'
import type {
  Activity,
  Company,
  CompanyInput,
  Contact,
  ContactInput,
  ContactStatus,
  CrmData,
  Currency,
  Deal,
  DealInput,
  DealStage,
  LogType,
  RelatedType,
  Task,
  TaskInput,
  Theme,
  User,
  UserInput,
} from '../types'
import {
  changedFields,
  contactName,
  MAX_ACTIVITIES,
  recordLabel,
  replaceById,
  stamps,
  taskEvent,
  unlinkTasks,
  withHistory,
  type HistoryEvent,
} from './history'

export const STORAGE_KEY = 'pulse-crm'

interface CrmState extends CrmData {
  currentUserId: string
  theme: Theme
  currency: Currency
  sidebarCollapsed: boolean

  addCompany: (input: CompanyInput) => string
  updateCompany: (id: string, patch: Partial<CompanyInput>) => void
  deleteCompanies: (ids: string[]) => void

  addContact: (input: ContactInput) => string
  updateContact: (id: string, patch: Partial<ContactInput>) => void
  deleteContacts: (ids: string[]) => void
  setContactStatus: (ids: string[], status: ContactStatus) => void
  importContacts: (rows: ImportRow[]) => void

  addDeal: (input: DealInput) => string
  updateDeal: (id: string, patch: Partial<DealInput>) => void
  deleteDeals: (ids: string[]) => void

  addTask: (input: TaskInput) => string
  updateTask: (id: string, patch: Partial<TaskInput>) => void
  deleteTasks: (ids: string[]) => void

  addUser: (input: UserInput) => string
  updateUser: (id: string, patch: Partial<UserInput>) => void
  deleteUser: (id: string, reassignTo: string) => void

  logActivity: (type: LogType, body: string, relatedType: RelatedType, relatedId: string) => void

  setCurrentUser: (id: string) => void
  setTheme: (theme: Theme) => void
  setCurrency: (currency: Currency) => void
  toggleSidebar: () => void
  resetDemo: () => void
  clearAll: () => void
}

/** The only place probability, closedAt and lostReason are derived from a stage. */
function withStage(deal: Deal, stage: DealStage, lostReason?: string): Deal {
  return {
    ...deal,
    stage,
    probability: STAGE_PROBABILITY[stage],
    closedAt: isClosedStage(stage)
      ? (deal.stage === stage && deal.closedAt) || new Date().toISOString()
      : undefined,
    lostReason: stage === 'Lost' ? lostReason?.trim() || deal.lostReason : undefined,
  }
}

const preferredTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const seed = createSeed()

export const useCrm = create<CrmState>()(
  persist(
    (set) => ({
      ...seed,
      currentUserId: seed.users[0].id,
      theme: preferredTheme(),
      currency: 'USD',
      sidebarCollapsed: false,

      addCompany: (input) => {
        const company: Company = { ...input, ...stamps() }
        set((s) => ({
          companies: [company, ...s.companies],
          activities: withHistory(s, [['Created', 'company', company.id, company.name, 'Company created']]),
        }))
        return company.id
      },
      updateCompany: (id, patch) =>
        set((s) => {
          const current = s.companies.find((c) => c.id === id)
          const fields = current ? changedFields(current, patch) : []
          if (!current || fields.length === 0) return s
          const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
          return {
            companies: replaceById(s.companies, next),
            activities: withHistory(s, [['Note', 'company', id, next.name, `Company updated: ${fields.join(', ')}`]]),
          }
        }),
      deleteCompanies: (ids) =>
        set((s) => {
          const gone = new Set(ids)
          const updatedAt = new Date().toISOString()
          const unlink = <T extends { companyId?: string; updatedAt: string }>(item: T): T =>
            item.companyId && gone.has(item.companyId) ? { ...item, companyId: undefined, updatedAt } : item
          return {
            companies: s.companies.filter((c) => !gone.has(c.id)),
            contacts: s.contacts.map(unlink),
            deals: s.deals.map(unlink),
            tasks: unlinkTasks(s.tasks, 'company', gone),
            activities: withHistory(
              s,
              s.companies
                .filter((c) => gone.has(c.id))
                .map((c): HistoryEvent => ['Note', 'company', c.id, c.name, 'Company deleted']),
            ),
          }
        }),

      addContact: (input) => {
        const contact: Contact = { ...input, ...stamps() }
        set((s) => ({
          contacts: [contact, ...s.contacts],
          activities: withHistory(s, [['Created', 'contact', contact.id, contactName(contact), 'Contact created']]),
        }))
        return contact.id
      },
      updateContact: (id, patch) =>
        set((s) => {
          const current = s.contacts.find((c) => c.id === id)
          const fields = current ? changedFields(current, patch) : []
          if (!current || fields.length === 0) return s
          const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
          return {
            contacts: replaceById(s.contacts, next),
            activities: withHistory(s, [
              ['Note', 'contact', id, contactName(next), `Contact updated: ${fields.join(', ')}`],
            ]),
          }
        }),
      deleteContacts: (ids) =>
        set((s) => {
          const gone = new Set(ids)
          const updatedAt = new Date().toISOString()
          return {
            contacts: s.contacts.filter((c) => !gone.has(c.id)),
            deals: s.deals.map((d) =>
              d.contactId && gone.has(d.contactId) ? { ...d, contactId: undefined, updatedAt } : d,
            ),
            tasks: unlinkTasks(s.tasks, 'contact', gone),
            activities: withHistory(
              s,
              s.contacts
                .filter((c) => gone.has(c.id))
                .map((c): HistoryEvent => ['Note', 'contact', c.id, contactName(c), 'Contact deleted']),
            ),
          }
        }),
      setContactStatus: (ids, status) =>
        set((s) => {
          const picked = new Set(ids)
          const changing = s.contacts.filter((c) => picked.has(c.id) && c.status !== status)
          if (changing.length === 0) return s
          const changed = new Set(changing.map((c) => c.id))
          const updatedAt = new Date().toISOString()
          return {
            contacts: s.contacts.map((c) => (changed.has(c.id) ? { ...c, status, updatedAt } : c)),
            activities: withHistory(
              s,
              changing.map(
                (c): HistoryEvent => [
                  'Note',
                  'contact',
                  c.id,
                  contactName(c),
                  `Status changed from ${c.status} to ${status}`,
                ],
              ),
            ),
          }
        }),
      importContacts: (rows) =>
        set((s) => {
          const idByName = new Map(s.companies.map((c) => [c.name.toLowerCase(), c.id]))
          const companies: Company[] = []
          const events: HistoryEvent[] = []
          const contacts = rows.map(({ input, companyName }): Contact => {
            let companyId = companyName ? idByName.get(companyName.toLowerCase()) : undefined
            if (companyName && !companyId) {
              const company: Company = {
                ...stamps(),
                name: companyName,
                industry: '',
                website: '',
                city: '',
                size: '1-10',
                ownerId: input.ownerId,
                notes: '',
              }
              companyId = company.id
              idByName.set(companyName.toLowerCase(), companyId)
              companies.push(company)
              events.push(['Created', 'company', company.id, company.name, 'Company created by CSV import'])
            }
            const contact: Contact = { ...input, ...stamps(), companyId }
            events.push(['Created', 'contact', contact.id, contactName(contact), 'Contact imported from CSV'])
            return contact
          })
          return {
            contacts: [...contacts, ...s.contacts],
            companies: [...companies, ...s.companies],
            activities: withHistory(s, events),
          }
        }),

      addDeal: (input) => {
        const deal = withStage({ ...input, ...stamps(), probability: 0 }, input.stage, input.lostReason)
        set((s) => ({
          deals: [deal, ...s.deals],
          activities: withHistory(s, [['Created', 'deal', deal.id, deal.title, `Deal created in ${deal.stage}`]]),
        }))
        return deal.id
      },
      updateDeal: (id, patch) =>
        set((s) => {
          const current = s.deals.find((d) => d.id === id)
          if (!current) return s
          const stage = patch.stage ?? current.stage
          const moved = stage !== current.stage
          const merged = { ...current, ...patch, stage: current.stage }
          const next = { ...withStage(merged, stage, patch.lostReason), updatedAt: new Date().toISOString() }
          const derived = ['updatedAt', 'closedAt', 'probability', 'stage', ...(moved ? ['lost reason'] : [])]
          const fields = changedFields(current, next).filter((field) => !derived.includes(field))
          if (!moved && fields.length === 0) return s
          const events: HistoryEvent[] = []
          if (fields.length > 0) events.push(['Note', 'deal', id, next.title, `Deal updated: ${fields.join(', ')}`])
          if (moved) {
            const reason = next.lostReason ? `. Reason: ${next.lostReason}` : ''
            events.push(['StageChange', 'deal', id, next.title, `Moved from ${current.stage} to ${stage}${reason}`])
          }
          return { deals: replaceById(s.deals, next), activities: withHistory(s, events) }
        }),
      deleteDeals: (ids) =>
        set((s) => {
          const gone = new Set(ids)
          return {
            deals: s.deals.filter((d) => !gone.has(d.id)),
            tasks: unlinkTasks(s.tasks, 'deal', gone),
            activities: withHistory(
              s,
              s.deals
                .filter((d) => gone.has(d.id))
                .map((d): HistoryEvent => ['Note', 'deal', d.id, d.title, 'Deal deleted']),
            ),
          }
        }),

      addTask: (input) => {
        const task: Task = { ...input, ...stamps() }
        set((s) => ({
          tasks: [task, ...s.tasks],
          activities: withHistory(s, [taskEvent(s, task, 'Created', `Task created: ${task.title}`)]),
        }))
        return task.id
      },
      updateTask: (id, patch) =>
        set((s) => {
          const current = s.tasks.find((t) => t.id === id)
          const fields = current ? changedFields(current, patch) : []
          if (!current || fields.length === 0) return s
          const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
          const body =
            next.done !== current.done
              ? `Task ${next.done ? 'completed' : 'reopened'}: ${next.title}`
              : `Task updated: ${next.title} (${fields.join(', ')})`
          return { tasks: replaceById(s.tasks, next), activities: withHistory(s, [taskEvent(s, next, 'Note', body)]) }
        }),
      deleteTasks: (ids) =>
        set((s) => {
          const gone = new Set(ids)
          return {
            tasks: s.tasks.filter((t) => !gone.has(t.id)),
            activities: withHistory(
              s,
              s.tasks.filter((t) => gone.has(t.id)).map((t) => taskEvent(s, t, 'Note', `Task deleted: ${t.title}`)),
            ),
          }
        }),

      addUser: (input) => {
        const user: User = { ...input, ...stamps() }
        set((s) => ({
          users: [...s.users, user],
          activities: withHistory(s, [['Created', 'user', user.id, user.name, `Added to the team as ${user.role}`]]),
        }))
        return user.id
      },
      updateUser: (id, patch) =>
        set((s) => {
          const current = s.users.find((u) => u.id === id)
          const fields = current ? changedFields(current, patch) : []
          if (!current || fields.length === 0) return s
          const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
          return {
            users: replaceById(s.users, next),
            activities: withHistory(s, [['Note', 'user', id, next.name, `User updated: ${fields.join(', ')}`]]),
          }
        }),
      deleteUser: (id, reassignTo) =>
        set((s) => {
          const user = s.users.find((u) => u.id === id)
          const heir = s.users.find((u) => u.id === reassignTo)
          if (!user || !heir || user.id === heir.id) return s
          const updatedAt = new Date().toISOString()
          const hand = <T extends { ownerId: string; updatedAt: string }>(item: T): T =>
            item.ownerId === id ? { ...item, ownerId: reassignTo, updatedAt } : item
          return {
            users: s.users.filter((u) => u.id !== id),
            companies: s.companies.map(hand),
            contacts: s.contacts.map(hand),
            deals: s.deals.map(hand),
            tasks: s.tasks.map(hand),
            currentUserId: s.currentUserId === id ? reassignTo : s.currentUserId,
            activities: withHistory(s, [
              ['Note', 'user', id, user.name, `User removed. Records moved to ${heir.name}`],
            ]),
          }
        }),

      logActivity: (type, body, relatedType, relatedId) =>
        set((s) => {
          const base = stamps()
          const activity: Activity = {
            ...base,
            type,
            body,
            relatedType,
            relatedId,
            relatedLabel: recordLabel(s, relatedType, relatedId) ?? '',
            userId: s.currentUserId,
            system: false,
          }
          const contacted = relatedType === 'contact' && type !== 'Note'
          return {
            activities: [activity, ...s.activities].slice(0, MAX_ACTIVITIES),
            contacts: contacted
              ? s.contacts.map((c) => (c.id === relatedId ? { ...c, lastContactedAt: base.createdAt } : c))
              : s.contacts,
          }
        }),

      setCurrentUser: (currentUserId) => set({ currentUserId }),
      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      resetDemo: () => {
        const fresh = createSeed()
        set({ ...fresh, currentUserId: fresh.users[0].id })
      },
      clearAll: () => set({ companies: [], contacts: [], deals: [], tasks: [], activities: [] }),
    }),
    { name: STORAGE_KEY, version: 1 },
  ),
)

// First visit: save the seed straight away so its dates stay fixed from then on.
if (!localStorage.getItem(STORAGE_KEY)) useCrm.setState({})
