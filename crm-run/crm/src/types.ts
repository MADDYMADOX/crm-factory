export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const
export const CONTACT_STATUSES = ['Lead', 'Prospect', 'Customer', 'Churned'] as const
export const CONTACT_SOURCES = ['Website', 'Referral', 'Cold Call', 'Event', 'LinkedIn'] as const
export const DEAL_STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'] as const
export const OPEN_STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation'] as const
export const PRIORITIES = ['Low', 'Medium', 'High'] as const
export const ROLES = ['Admin', 'Sales Rep'] as const
export const LOG_TYPES = ['Call', 'Email', 'Meeting', 'Note'] as const
export const AVATAR_COLORS = ['indigo', 'violet', 'emerald', 'amber', 'rose', 'sky'] as const

export type CompanySize = (typeof COMPANY_SIZES)[number]
export type ContactStatus = (typeof CONTACT_STATUSES)[number]
export type ContactSource = (typeof CONTACT_SOURCES)[number]
export type DealStage = (typeof DEAL_STAGES)[number]
export type Priority = (typeof PRIORITIES)[number]
export type Role = (typeof ROLES)[number]
export type LogType = (typeof LOG_TYPES)[number]
export type ActivityType = LogType | 'StageChange' | 'Created'
export type AvatarColor = (typeof AVATAR_COLORS)[number]
export type Theme = 'light' | 'dark'
export type Currency = 'USD' | 'INR'

/** Record kinds that own a detail page and a timeline. */
export type RelatedType = 'contact' | 'company' | 'deal'
/** Everything that can be created, changed and deleted. */
export type EntityKind = RelatedType | 'task' | 'user'

interface Base {
  id: string
  /** ISO timestamp */
  createdAt: string
  /** ISO timestamp */
  updatedAt: string
}

export interface Company extends Base {
  name: string
  industry: string
  website: string
  city: string
  size: CompanySize
  ownerId: string
  notes: string
}

export interface Contact extends Base {
  firstName: string
  lastName: string
  email: string
  phone: string
  title: string
  companyId?: string
  ownerId: string
  status: ContactStatus
  source: ContactSource
  tags: string[]
  lastContactedAt?: string
}

export interface Deal extends Base {
  title: string
  /** Required on create; empty only after the linked company was deleted. */
  companyId?: string
  contactId?: string
  value: number
  stage: DealStage
  /** Percent, always derived from the stage. */
  probability: number
  /** yyyy-MM-dd */
  expectedCloseDate: string
  ownerId: string
  lostReason?: string
  /** Set when the deal reaches Won or Lost, cleared when it is reopened. */
  closedAt?: string
}

export interface Task extends Base {
  title: string
  /** yyyy-MM-dd */
  dueDate: string
  priority: Priority
  done: boolean
  relatedType?: RelatedType
  relatedId?: string
  ownerId: string
}

export interface Activity extends Base {
  type: ActivityType
  body: string
  relatedType: EntityKind
  relatedId: string
  /** Name of the record when it happened, so history survives deletion. */
  relatedLabel: string
  userId: string
  /** True for entries the app wrote itself rather than ones a person logged. */
  system: boolean
}

export interface User extends Base {
  name: string
  email: string
  role: Role
  avatarColor: AvatarColor
}

type Draft<T> = Omit<T, keyof Base>

export type CompanyInput = Draft<Company>
export type ContactInput = Draft<Contact>
export type DealInput = Omit<Draft<Deal>, 'probability' | 'closedAt'>
export type TaskInput = Draft<Task>
export type UserInput = Draft<User>

export interface CrmData {
  users: User[]
  companies: Company[]
  contacts: Contact[]
  deals: Deal[]
  tasks: Task[]
  activities: Activity[]
}
