import { Building2, CircleCheckBig, Handshake, Mail, Pencil, Phone, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ActivityCard } from '../components/crm/ActivityCard'
import { Breadcrumb, DetailLayout } from '../components/crm/DetailLayout'
import { InlineField } from '../components/crm/InlineField'
import { OwnerCell } from '../components/crm/OwnerCell'
import { DealsCard, TasksCard } from '../components/crm/RelatedCards'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge, StatusBadge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { muted, textLink } from '../components/ui/styles'
import { useActions } from '../hooks/useActions'
import { useOwnerOptions, useRecordOptions } from '../hooks/useRecordOptions'
import { formatDate, relativeTime } from '../lib/format'
import { emailRule, parseTags, required } from '../lib/validate'
import { contactName } from '../store/history'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { CONTACT_SOURCES, CONTACT_STATUSES, type ContactSource, type ContactStatus } from '../types'
import NotFound from './NotFound'

export default function ContactDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const contact = useCrm((s) => s.contacts.find((c) => c.id === id))
  const company = useCrm((s) => s.companies.find((c) => c.id === contact?.companyId))
  const allDeals = useCrm((s) => s.deals)
  const allActivities = useCrm((s) => s.activities)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { patchContact } = useActions()
  const options = useRecordOptions({ companyId: contact?.companyId })
  const owners = useOwnerOptions()

  if (!contact) {
    return (
      <NotFound
        title="Contact not found"
        description="It may have been deleted."
        back={{ to: '/contacts', label: 'Back to contacts' }}
      />
    )
  }

  const name = contactName(contact)
  const deals = allDeals.filter((d) => d.contactId === id)
  const dealIds = new Set(deals.map((d) => d.id))
  const activities = allActivities.filter((a) => a.relatedId === id || dealIds.has(a.relatedId))
  const links = { contactId: id, companyId: contact.companyId }

  return (
    <div key={id}>
      <Breadcrumb to="/contacts" label="Contacts" current={name} />
      <PageHeader
        title={name}
        leading={<Avatar name={name} size="lg" />}
        badge={<StatusBadge value={contact.status} />}
        subtitle={
          <>
            {[contact.title, company?.name].filter(Boolean).join(' at ') || 'No job title'}
            {contact.tags.length > 0 && (
              <span className="mt-1.5 flex flex-wrap gap-1">
                {contact.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </span>
            )}
          </>
        }
        actions={
          <>
            <a href={`mailto:${contact.email}`} className={buttonClass()}>
              <Mail className="size-4" aria-hidden />
              Email
            </a>
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className={buttonClass()}>
                <Phone className="size-4" aria-hidden />
                Call
              </a>
            )}
            <Button icon={Handshake} onClick={() => openPanel({ kind: 'deal', defaults: links })}>
              New deal
            </Button>
            <Button
              icon={CircleCheckBig}
              onClick={() => openPanel({ kind: 'task', defaults: { relatedType: 'contact', relatedId: id } })}
            >
              New task
            </Button>
            <Button icon={Pencil} onClick={() => openPanel({ kind: 'contact', id })}>
              Edit
            </Button>
            <Button
              icon={Trash2}
              onClick={() => askDelete({ kind: 'contact', ids: [id], before: () => navigate('/contacts') })}
            >
              Delete
            </Button>
          </>
        }
      />

      <DetailLayout
        side={
          <>
            <Card title="Details" subtitle="Select a value to edit it">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <InlineField label="First name" value={contact.firstName} validate={required('First name')} onSave={(firstName) => patchContact(id, { firstName })} />
                  <InlineField label="Last name" value={contact.lastName} validate={required('Last name')} onSave={(lastName) => patchContact(id, { lastName })} />
                </div>
                <InlineField label="Email" type="email" value={contact.email} validate={emailRule} onSave={(email) => patchContact(id, { email })} />
                <InlineField label="Phone" type="tel" value={contact.phone} onSave={(phone) => patchContact(id, { phone })} />
                <InlineField label="Job title" value={contact.title} onSave={(title) => patchContact(id, { title })} />
                <InlineField
                  label="Company"
                  type="select"
                  value={contact.companyId ?? ''}
                  display={company?.name}
                  options={options.companies}
                  emptyLabel="No company"
                  onSave={(companyId) => patchContact(id, { companyId: companyId || undefined })}
                />
                <InlineField
                  label="Status"
                  type="select"
                  value={contact.status}
                  display={<StatusBadge value={contact.status} />}
                  options={CONTACT_STATUSES}
                  onSave={(status) => patchContact(id, { status: status as ContactStatus })}
                />
                <InlineField
                  label="Source"
                  type="select"
                  value={contact.source}
                  options={CONTACT_SOURCES}
                  onSave={(source) => patchContact(id, { source: source as ContactSource })}
                />
                <InlineField label="Tags" value={contact.tags.join(', ')} onSave={(tags) => patchContact(id, { tags: parseTags(tags) })} />
                <InlineField
                  label="Owner"
                  type="select"
                  value={contact.ownerId}
                  display={<OwnerCell userId={contact.ownerId} />}
                  options={owners.options}
                  disabled={owners.locked}
                  onSave={(ownerId) => patchContact(id, { ownerId })}
                />
              </div>
              <dl className={`mt-4 space-y-1.5 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800 ${muted}`}>
                <div className="flex justify-between gap-4">
                  <dt>Last contacted</dt>
                  <dd>{relativeTime(contact.lastContactedAt)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Added</dt>
                  <dd>{formatDate(contact.createdAt)}</dd>
                </div>
              </dl>
            </Card>
            <Card title="Company">
              {company ? (
                <div className="flex items-center gap-3">
                  <Avatar name={company.name} size="md" square />
                  <div className="min-w-0">
                    <Link to={`/companies/${company.id}`} className={textLink}>
                      {company.name}
                    </Link>
                    <p className={`truncate text-xs ${muted}`}>
                      {[company.industry, company.city, `${company.size} people`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyState
                  compact
                  icon={Building2}
                  title="No company linked"
                  action={
                    <Button size="sm" onClick={() => openPanel({ kind: 'contact', id })}>
                      Link a company
                    </Button>
                  }
                />
              )}
            </Card>
          </>
        }
      >
        <div className="grid items-start gap-6 2xl:grid-cols-2">
          <DealsCard deals={deals} defaults={links} />
          <TasksCard relatedType="contact" relatedId={id} />
        </div>
        <ActivityCard relatedType="contact" relatedId={id} activities={activities} />
      </DetailLayout>
    </div>
  )
}
