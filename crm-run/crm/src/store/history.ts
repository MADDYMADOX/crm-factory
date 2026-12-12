import { newId } from '../lib/id'
import type { Activity, ActivityType, Contact, CrmData, EntityKind, RelatedType, Task } from '../types'

/** Keeps history well inside the browser's storage limit. */
export const MAX_ACTIVITIES = 2000

export const contactName = (c: Pick<Contact, 'firstName' | 'lastName'>) => `${c.firstName} ${c.lastName}`.trim()

const FIELD_LABELS: Record<string, string> = {
  firstName: 'first name',
  lastName: 'last name',
  companyId: 'company',
  contactId: 'contact',
  ownerId: 'owner',
  expectedCloseDate: 'expected close date',
  lostReason: 'lost reason',
  dueDate: 'due date',
  relatedId: 'linked record',
  relatedType: 'linked record',
  avatarColor: 'avatar colour',
}

/** Names of the fields a patch really changes, ready to use in a sentence. */
export function changedFields<T extends object>(record: T, patch: Partial<T>): string[] {
  const changed = (Object.keys(patch) as (keyof T & string)[]).filter(
    (key) => JSON.stringify(record[key]) !== JSON.stringify(patch[key]),
  )
  return [...new Set(changed.map((key) => FIELD_LABELS[key] ?? key))]
}

export function stamps() {
  const now = new Date().toISOString()
  return { id: newId(), createdAt: now, updatedAt: now }
}

export type HistoryEvent = [type: ActivityType, relatedType: EntityKind, relatedId: string, label: string, body: string]

/** Returns the activity list with new app-written entries on top. */
export function withHistory(state: CrmData & { currentUserId: string }, events: HistoryEvent[]): Activity[] {
  const entries = events.map(
    ([type, relatedType, relatedId, relatedLabel, body]): Activity => ({
      ...stamps(),
      type,
      relatedType,
      relatedId,
      relatedLabel,
      body,
      userId: state.currentUserId,
      system: true,
    }),
  )
  return [...entries.reverse(), ...state.activities].slice(0, MAX_ACTIVITIES)
}

export function recordLabel(state: CrmData, type: RelatedType, id: string): string | undefined {
  if (type === 'contact') {
    const contact = state.contacts.find((c) => c.id === id)
    return contact && contactName(contact)
  }
  if (type === 'company') return state.companies.find((c) => c.id === id)?.name
  return state.deals.find((d) => d.id === id)?.title
}

/** Task events appear on the linked record's timeline when there is one. */
export function taskEvent(state: CrmData, task: Task, type: ActivityType, body: string): HistoryEvent {
  const label = task.relatedType && task.relatedId && recordLabel(state, task.relatedType, task.relatedId)
  return label
    ? [type, task.relatedType!, task.relatedId!, label, body]
    : [type, 'task', task.id, task.title, body]
}

export const unlinkTasks = (tasks: Task[], type: RelatedType, ids: Set<string>): Task[] =>
  tasks.map((t) =>
    t.relatedType === type && t.relatedId && ids.has(t.relatedId)
      ? { ...t, relatedType: undefined, relatedId: undefined, updatedAt: new Date().toISOString() }
      : t,
  )

export const replaceById = <T extends { id: string }>(list: T[], next: T): T[] =>
  list.map((item) => (item.id === next.id ? next : item))
