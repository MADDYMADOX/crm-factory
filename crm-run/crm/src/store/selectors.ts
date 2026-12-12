import { eachMonthOfInterval, endOfMonth, format, parseISO, startOfMonth, subMonths } from 'date-fns'
import { useMemo } from 'react'
import { dayKey } from '../lib/format'
import { isOpen, sumValue, sumWeighted } from '../lib/stages'
import {
  CONTACT_SOURCES,
  DEAL_STAGES,
  OPEN_STAGES,
  type Contact,
  type CrmData,
  type Deal,
  type Task,
  type User,
} from '../types'
import { useCrm } from './useCrm'

export function useCurrentUser(): User {
  const users = useCrm((s) => s.users)
  const id = useCrm((s) => s.currentUserId)
  return users.find((u) => u.id === id) ?? users[0]
}

/** Admins see everything; Sales Reps see the records they own. */
export function scopeTo(user: User, data: CrmData): CrmData {
  if (user.role === 'Admin') return data
  const mine = <T extends { ownerId: string }>(items: T[]) => items.filter((item) => item.ownerId === user.id)
  const companies = mine(data.companies)
  const contacts = mine(data.contacts)
  const deals = mine(data.deals)
  const ids = new Set([...companies, ...contacts, ...deals].map((r) => r.id))
  return {
    users: data.users,
    companies,
    contacts,
    deals,
    tasks: mine(data.tasks),
    activities: data.activities.filter((a) => a.userId === user.id || ids.has(a.relatedId)),
  }
}

/** The records the current user may see in lists, charts and search. */
export function useScoped(): CrmData {
  const user = useCurrentUser()
  const users = useCrm((s) => s.users)
  const companies = useCrm((s) => s.companies)
  const contacts = useCrm((s) => s.contacts)
  const deals = useCrm((s) => s.deals)
  const tasks = useCrm((s) => s.tasks)
  const activities = useCrm((s) => s.activities)
  return useMemo(
    () => scopeTo(user, { users, companies, contacts, deals, tasks, activities }),
    [user, users, companies, contacts, deals, tasks, activities],
  )
}

export type TaskTab = 'today' | 'upcoming' | 'overdue' | 'completed'

export function taskTab(task: Task, today: string = dayKey()): TaskTab {
  if (task.done) return 'completed'
  if (task.dueDate < today) return 'overdue'
  return task.dueDate === today ? 'today' : 'upcoming'
}

/** Inclusive range of local calendar days, as yyyy-MM-dd. */
export interface DayRange {
  from: string
  to: string
}

export function inRange(timestamp: string | undefined, range: DayRange): boolean {
  if (!timestamp) return false
  const day = dayKey(parseISO(timestamp))
  return day >= range.from && day <= range.to
}

const monthRange = (date: Date): DayRange => ({ from: dayKey(startOfMonth(date)), to: dayKey(endOfMonth(date)) })

const wonIn = (deals: Deal[], range: DayRange) => deals.filter((d) => d.stage === 'Won' && inRange(d.closedAt, range))

/** Won as a percentage of all closed deals. */
export function winRate(deals: Deal[]): number {
  const won = deals.filter((d) => d.stage === 'Won').length
  const lost = deals.filter((d) => d.stage === 'Lost').length
  return won + lost === 0 ? 0 : (won / (won + lost)) * 100
}

/** Percent change, or undefined when there is nothing to compare with. */
const change = (current: number, previous: number) =>
  previous === 0 ? undefined : Math.round(((current - previous) / previous) * 100)

export function dashboardKpis(data: CrmData, now: Date = new Date()) {
  const open = data.deals.filter(isOpen)
  const thisMonth = monthRange(now)
  const lastMonth = monthRange(subMonths(now, 1))
  const wonNow = sumValue(wonIn(data.deals, thisMonth))
  const wonBefore = sumValue(wonIn(data.deals, lastMonth))
  const contactsNow = data.contacts.filter((c) => inRange(c.createdAt, thisMonth)).length
  const contactsBefore = data.contacts.filter((c) => inRange(c.createdAt, lastMonth)).length
  return {
    openValue: sumValue(open),
    openCount: open.length,
    weighted: sumWeighted(open),
    wonValue: wonNow,
    wonDelta: change(wonNow, wonBefore),
    winRate: winRate(data.deals),
    wonCount: data.deals.filter((d) => d.stage === 'Won').length,
    lostCount: data.deals.filter((d) => d.stage === 'Lost').length,
    newContacts: contactsNow,
    newContactsDelta: change(contactsNow, contactsBefore),
    overdue: data.tasks.filter((t) => taskTab(t) === 'overdue').length,
  }
}

export function revenueByMonth(deals: Deal[], range: DayRange) {
  if (range.from > range.to) return []
  const won = wonIn(deals, range)
  return eachMonthOfInterval({ start: parseISO(range.from), end: parseISO(range.to) }).map((month) => {
    const key = format(month, 'yyyy-MM')
    const items = won.filter((d) => dayKey(parseISO(d.closedAt!)).startsWith(key))
    return {
      key,
      label: format(month, 'MMM'),
      fullLabel: format(month, 'MMM yyyy'),
      value: sumValue(items),
      count: items.length,
    }
  })
}

export const lastSixMonths = (now: Date = new Date()): DayRange => ({
  from: dayKey(startOfMonth(subMonths(now, 5))),
  to: dayKey(now),
})

export const dealsByStage = (deals: Deal[]) =>
  DEAL_STAGES.map((stage) => {
    const items = deals.filter((d) => d.stage === stage)
    return { stage, count: items.length, value: sumValue(items) }
  })

export const pipelineByStage = (deals: Deal[]) =>
  OPEN_STAGES.map((stage) => {
    const items = deals.filter((d) => d.stage === stage)
    return { stage, count: items.length, value: sumValue(items), weighted: sumWeighted(items) }
  })

export const contactsBySource = (contacts: Contact[]) =>
  CONTACT_SOURCES.map((source) => ({ source, count: contacts.filter((c) => c.source === source).length }))

export function winRateByOwner(deals: Deal[], users: User[], range: DayRange) {
  const closed = deals.filter((d) => inRange(d.closedAt, range))
  return users
    .map((user) => {
      const own = closed.filter((d) => d.ownerId === user.id)
      const won = own.filter((d) => d.stage === 'Won')
      return {
        userId: user.id,
        name: user.name,
        won: won.length,
        lost: own.length - won.length,
        rate: winRate(own),
        revenue: sumValue(won),
      }
    })
    .filter((row) => row.won + row.lost > 0)
    .sort((a, b) => b.rate - a.rate || b.revenue - a.revenue)
}

/** How contacts added in the range turned into customers, by where they came from. */
export function sourceConversion(contacts: Contact[], deals: Deal[], range: DayRange) {
  const added = contacts.filter((c) => inRange(c.createdAt, range))
  return CONTACT_SOURCES.map((source) => {
    const group = added.filter((c) => c.source === source)
    const ids = new Set(group.map((c) => c.id))
    const customers = group.filter((c) => c.status === 'Customer').length
    return {
      source,
      contacts: group.length,
      customers,
      rate: group.length ? (customers / group.length) * 100 : 0,
      revenue: sumValue(deals.filter((d) => d.stage === 'Won' && d.contactId && ids.has(d.contactId))),
    }
  })
}
