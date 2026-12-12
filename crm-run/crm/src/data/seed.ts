import {
  addDays,
  differenceInCalendarDays,
  parseISO,
  setHours,
  setMinutes,
  startOfDay,
  startOfMonth,
  subDays,
  subMinutes,
  subMonths,
} from 'date-fns'
import { dayKey } from '../lib/format'
import { uuidFromBytes } from '../lib/id'
import { STAGE_PROBABILITY } from '../lib/stages'
import type { Activity, ActivityType, Company, Contact, CrmData, Deal, DealStage, LogType, RelatedType, Task, User } from '../types'
import { CLOSED_DEALS, COMPANIES, CONTACTS, LOGGED, OPEN_DEALS, TASKS, USERS } from './seedRows'

/** Small deterministic generator (mulberry32), so every reset gives the same records and ids. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const earliest = (...dates: string[]) => dates.reduce((a, b) => (a < b ? a : b))
const fullName = (c: Contact) => `${c.firstName} ${c.lastName}`

/** Demo data is dated relative to `now`, so charts and task tabs are always populated. */
export function createSeed(now: Date = new Date()): CrmData {
  const random = createRandom(20261212)
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1))
  const id = () => uuidFromBytes(Uint8Array.from({ length: 16 }, () => Math.floor(random() * 256)))

  /** A working-hours moment on the given day, never later than now. */
  const onDay = (day: Date): string => {
    const moment = setMinutes(setHours(startOfDay(day), between(9, 17)), between(0, 59))
    return (moment > now ? subMinutes(now, between(4, 90)) : moment).toISOString()
  }
  const daysAgo = (days: number) => onDay(subDays(now, days))
  const ageInDays = (createdAt: string) => differenceInCalendarDays(now, parseISO(createdAt))

  const users: User[] = USERS.map(([name, email, role, avatarColor]) => {
    const createdAt = daysAgo(200)
    return { id: id(), name, email, role, avatarColor, createdAt, updatedAt: createdAt }
  })

  const companies: Company[] = COMPANIES.map(([name, industry, website, city, size, owner, notes]) => ({
    id: id(),
    name,
    industry,
    website,
    city,
    size,
    notes,
    ownerId: users[owner].id,
    createdAt: '',
    updatedAt: '',
  }))

  const contacts: Contact[] = CONTACTS.map(([firstName, lastName, title, company, status, source, tags, added], i) => {
    const owner = company === null ? i % USERS.length : COMPANIES[company][5]
    const domain = company === null ? 'mailbox.example' : COMPANIES[company][2]
    const createdAt = daysAgo(added)
    return {
      id: id(),
      firstName,
      lastName,
      email: `${firstName}.${lastName}@${domain}`.toLowerCase(),
      phone: `+1 ${between(212, 989)} 555 01${i + 10}`,
      title,
      companyId: company === null ? undefined : companies[company].id,
      ownerId: users[owner].id,
      status,
      source,
      tags,
      createdAt,
      updatedAt: createdAt,
    }
  })

  const openDeals: Deal[] = OPEN_DEALS.map(([title, company, contact, value, stage, closeIn, added, owner]) => {
    const createdAt = daysAgo(added)
    return {
      id: id(),
      title,
      companyId: companies[company].id,
      contactId: contacts[contact].id,
      value,
      stage,
      probability: STAGE_PROBABILITY[stage],
      expectedCloseDate: dayKey(addDays(now, closeIn)),
      ownerId: users[owner].id,
      createdAt,
      updatedAt: createdAt,
    }
  })

  const closedDeals: Deal[] = CLOSED_DEALS.map(([title, company, contact, value, monthsAgo, day, owner, lostReason]) => {
    const planned = addDays(startOfMonth(subMonths(now, monthsAgo)), day - 1)
    const closedOn = planned > now ? startOfDay(now) : planned
    const closedAt = onDay(closedOn)
    const stage: DealStage = lostReason ? 'Lost' : 'Won'
    return {
      id: id(),
      title,
      companyId: companies[company].id,
      contactId: contacts[contact].id,
      value,
      stage,
      probability: STAGE_PROBABILITY[stage],
      expectedCloseDate: dayKey(closedOn),
      ownerId: users[owner].id,
      lostReason,
      closedAt,
      createdAt: onDay(subDays(closedOn, between(18, 34))),
      updatedAt: closedAt,
    }
  })
  const deals = [...openDeals, ...closedDeals]

  // Keep history believable: a contact predates its deals, and a company predates both.
  for (const contact of contacts) {
    const dealDates = deals.filter((d) => d.contactId === contact.id).map((d) => d.createdAt)
    if (dealDates.some((date) => date <= contact.createdAt)) {
      contact.createdAt = subMinutes(parseISO(earliest(...dealDates)), between(30, 2000)).toISOString()
      contact.updatedAt = contact.createdAt
    }
  }
  companies.forEach((company, i) => {
    const linked = [...contacts, ...deals].filter((r) => r.companyId === company.id).map((r) => r.createdAt)
    company.createdAt = subMinutes(parseISO(earliest(daysAgo(60 + i * 7), ...linked)), between(30, 4000)).toISOString()
    company.updatedAt = company.createdAt
  })

  const linkable: Record<RelatedType, { id: string }[]> = { contact: contacts, company: companies, deal: deals }
  const tasks: Task[] = TASKS.map(([title, dueIn, priority, done, related, owner]) => {
    const createdAt = daysAgo(Math.max(1, 3 - dueIn))
    return {
      id: id(),
      title,
      dueDate: dayKey(addDays(now, dueIn)),
      priority,
      done,
      relatedType: related?.[0],
      relatedId: related ? linkable[related[0]][related[1]].id : undefined,
      ownerId: users[owner].id,
      createdAt,
      updatedAt: done ? daysAgo(Math.max(0, -dueIn)) : createdAt,
    }
  })

  // 80 activities: 13 closed deals, 4 stage moves, 13 new records and 50 logged interactions.
  const activities: Activity[] = []
  const add = (
    type: ActivityType,
    relatedType: RelatedType,
    record: { id: string; ownerId: string },
    relatedLabel: string,
    body: string,
    createdAt: string,
    system: boolean,
  ) =>
    activities.push({
      id: id(),
      type,
      body,
      relatedType,
      relatedId: record.id,
      relatedLabel,
      userId: record.ownerId,
      system,
      createdAt,
      updatedAt: createdAt,
    })

  for (const deal of closedDeals) {
    const reason = deal.lostReason ? `. Reason: ${deal.lostReason}` : ''
    add('StageChange', 'deal', deal, deal.title, `Moved from Negotiation to ${deal.stage}${reason}`, deal.closedAt!, true)
  }
  openDeals.slice(13).forEach((deal, i) => {
    add('StageChange', 'deal', deal, deal.title, 'Moved from Proposal to Negotiation', daysAgo(2 + i * 4), true)
  })
  const newestContacts = [...contacts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8)
  for (const contact of newestContacts) {
    add('Created', 'contact', contact, fullName(contact), 'Contact created', contact.createdAt, true)
  }
  for (const deal of openDeals.slice(0, 5)) {
    add('Created', 'deal', deal, deal.title, 'Deal created', deal.createdAt, true)
  }

  const pattern: LogType[] = ['Call', 'Email', 'Meeting', 'Email', 'Note']
  for (let i = 0; i < 50; i++) {
    const type = pattern[i % pattern.length]
    const body = LOGGED[type][(i * 3 + Math.floor(i / 5)) % LOGGED[type].length]
    // Recent weeks are busier than older ones, and nothing predates its record.
    const wanted = Math.floor((i / 49) ** 1.8 * 165)
    const within = (createdAt: string) => daysAgo(Math.min(wanted, Math.max(0, ageInDays(createdAt) - 1)))
    if (i % 5 === 3) {
      const deal = openDeals[(i * 3) % openDeals.length]
      add(type, 'deal', deal, deal.title, body, within(deal.createdAt), false)
    } else if (i % 10 === 4) {
      const company = companies[(i * 7) % companies.length]
      add(type, 'company', company, company.name, body, within(company.createdAt), false)
    } else {
      const contact = contacts[(i * 11) % contacts.length]
      add(type, 'contact', contact, fullName(contact), body, within(contact.createdAt), false)
    }
  }
  activities.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  for (const contact of contacts) {
    const last = activities.find((a) => a.relatedId === contact.id && !a.system && a.type !== 'Note')
    if (last) contact.lastContactedAt = last.createdAt
  }

  return { users, companies, contacts, deals, tasks, activities }
}
