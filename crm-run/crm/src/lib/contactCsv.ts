import { CONTACT_SOURCES, CONTACT_STATUSES, type Company, type Contact, type ContactInput, type User } from '../types'
import { downloadCsv, parseCsv } from './csv'
import { dayKey } from './format'
import { isEmail, parseTags } from './validate'

const HEADERS = [
  'First Name',
  'Last Name',
  'Email',
  'Phone',
  'Title',
  'Company',
  'Status',
  'Source',
  'Tags',
  'Owner',
  'Last Contacted',
  'Created',
]

export function exportContacts(contacts: Contact[], companies: Company[], users: User[]): void {
  const companyName = new Map(companies.map((c) => [c.id, c.name]))
  const userName = new Map(users.map((u) => [u.id, u.name]))
  downloadCsv(
    `contacts-${dayKey()}.csv`,
    HEADERS,
    contacts.map((c) => [
      c.firstName,
      c.lastName,
      c.email,
      c.phone,
      c.title,
      c.companyId && companyName.get(c.companyId),
      c.status,
      c.source,
      c.tags.join('; '),
      userName.get(c.ownerId),
      c.lastContactedAt?.slice(0, 10),
      c.createdAt.slice(0, 10),
    ]),
  )
}

export function downloadTemplate(): void {
  downloadCsv('contacts-template.csv', HEADERS.slice(0, 10), [
    ['Amara', 'Nwosu', 'amara.nwosu@lakeside.example', '+1 312 555 0144', 'Operations Lead', 'Lakeside Supply', 'Lead', 'Website', 'VIP; Newsletter', ''],
  ])
}

type Column =
  | 'firstName'
  | 'lastName'
  | 'fullName'
  | 'email'
  | 'phone'
  | 'title'
  | 'company'
  | 'status'
  | 'source'
  | 'tags'
  | 'owner'

/** Header text with case, spaces and punctuation removed. */
const ALIASES: Record<string, Column> = {
  firstname: 'firstName',
  first: 'firstName',
  givenname: 'firstName',
  lastname: 'lastName',
  last: 'lastName',
  surname: 'lastName',
  familyname: 'lastName',
  name: 'fullName',
  fullname: 'fullName',
  contactname: 'fullName',
  email: 'email',
  emailaddress: 'email',
  phone: 'phone',
  phonenumber: 'phone',
  mobile: 'phone',
  title: 'title',
  jobtitle: 'title',
  role: 'title',
  company: 'company',
  companyname: 'company',
  organization: 'company',
  account: 'company',
  status: 'status',
  source: 'source',
  leadsource: 'source',
  tags: 'tags',
  tag: 'tags',
  labels: 'tags',
  owner: 'owner',
  accountowner: 'owner',
}

export interface ImportRow {
  input: Omit<ContactInput, 'companyId'>
  /** Matched to an existing company by name, or created when new. */
  companyName: string
}

export interface ImportPreview {
  rows: ImportRow[]
  skipped: { line: number; reason: string }[]
  mapped: string[]
  ignored: string[]
  error?: string
}

const pick = <T extends string>(options: readonly T[], value: string, fallback: T): T =>
  options.find((option) => option.toLowerCase() === value.toLowerCase()) ?? fallback

export function previewImport(
  text: string,
  context: { existing: Contact[]; users: User[]; currentUser: User },
): ImportPreview {
  const preview: ImportPreview = { rows: [], skipped: [], mapped: [], ignored: [] }
  const [header, ...body] = parseCsv(text)
  if (!header) return { ...preview, error: 'This file is empty.' }

  const columns = new Map<Column, number>()
  header.forEach((name, index) => {
    const column = ALIASES[name.toLowerCase().replace(/[^a-z]/g, '')]
    if (column && !columns.has(column)) {
      columns.set(column, index)
      preview.mapped.push(name)
    } else if (name) preview.ignored.push(name)
  })

  if (!columns.has('email') || !(columns.has('firstName') || columns.has('fullName'))) {
    return { ...preview, error: 'The header row needs an "Email" column and a "First Name" or "Name" column.' }
  }

  const seen = new Set(context.existing.map((c) => c.email.toLowerCase()))
  body.forEach((cells, index) => {
    const get = (column: Column) => cells[columns.get(column) ?? -1] ?? ''
    const skip = (reason: string) => preview.skipped.push({ line: index + 2, reason })
    const [fullFirst = '', ...fullRest] = get('fullName').split(/\s+/)
    const firstName = get('firstName') || fullFirst
    const email = get('email')

    if (!firstName) return skip('missing a name')
    if (!isEmail(email)) return skip(email ? `invalid email "${email}"` : 'missing an email')
    if (seen.has(email.toLowerCase())) return skip(`${email} already exists`)
    seen.add(email.toLowerCase())

    const ownerText = get('owner').toLowerCase()
    const owner =
      context.currentUser.role === 'Admin' && ownerText
        ? context.users.find((u) => u.name.toLowerCase() === ownerText || u.email.toLowerCase() === ownerText)
        : undefined

    preview.rows.push({
      companyName: get('company'),
      input: {
        firstName,
        lastName: get('lastName') || fullRest.join(' '),
        email,
        phone: get('phone'),
        title: get('title'),
        status: pick(CONTACT_STATUSES, get('status'), 'Lead'),
        source: pick(CONTACT_SOURCES, get('source'), 'Website'),
        tags: parseTags(get('tags')),
        ownerId: (owner ?? context.currentUser).id,
      },
    })
  })
  if (body.length === 0) preview.error = 'This file has a header row but no contacts.'
  return preview
}
