import { Building2, CircleCheckBig, Pencil, Trash2, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ActivityCard } from '../components/crm/ActivityCard'
import { Breadcrumb, DetailLayout } from '../components/crm/DetailLayout'
import { InlineField } from '../components/crm/InlineField'
import { OwnerCell } from '../components/crm/OwnerCell'
import { TasksCard } from '../components/crm/RelatedCards'
import { StageStepper } from '../components/crm/StageStepper'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { StatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { muted, textLink } from '../components/ui/styles'
import { useActions } from '../hooks/useActions'
import { useMoney } from '../hooks/useMoney'
import { useOwnerOptions, useRecordOptions } from '../hooks/useRecordOptions'
import { formatDate, percent } from '../lib/format'
import { moneyRule, required } from '../lib/validate'
import { contactName } from '../store/history'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import NotFound from './NotFound'

interface LinkedRecordProps {
  to: string
  name: string
  detail: string
  avatar: ReactNode
}

const LinkedRecord = ({ to, name, detail, avatar }: LinkedRecordProps) => (
  <div className="flex items-center gap-3">
    {avatar}
    <div className="min-w-0">
      <Link to={to} className={textLink}>
        {name}
      </Link>
      <p className={`truncate text-xs ${muted}`}>{detail}</p>
    </div>
  </div>
)

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex justify-between gap-4">
    <dt>{label}</dt>
    <dd className="tabular-nums">{children}</dd>
  </div>
)

export default function DealDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const deal = useCrm((s) => s.deals.find((d) => d.id === id))
  const company = useCrm((s) => s.companies.find((c) => c.id === deal?.companyId))
  const contact = useCrm((s) => s.contacts.find((c) => c.id === deal?.contactId))
  const allActivities = useCrm((s) => s.activities)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { patchDeal, moveDeal } = useActions()
  const { money, currency } = useMoney()
  const options = useRecordOptions({ companyId: deal?.companyId, contactId: deal?.contactId })
  const owners = useOwnerOptions()

  if (!deal) {
    return (
      <NotFound
        title="Deal not found"
        description="It may have been deleted."
        back={{ to: '/deals', label: 'Back to deals' }}
      />
    )
  }

  const edit = () => openPanel({ kind: 'deal', id })
  const contacts = options.contacts.filter(
    (c) => !deal.companyId || c.companyId === deal.companyId || c.value === deal.contactId,
  )

  return (
    <div key={id}>
      <Breadcrumb to="/deals" label="Deals" current={deal.title} />
      <PageHeader
        title={deal.title}
        badge={<StatusBadge value={deal.stage} />}
        subtitle={
          <>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{money(deal.value)}</span>
            {company && ` · ${company.name}`}
          </>
        }
        actions={
          <>
            <Button
              icon={CircleCheckBig}
              onClick={() => openPanel({ kind: 'task', defaults: { relatedType: 'deal', relatedId: id } })}
            >
              New task
            </Button>
            <Button icon={Pencil} onClick={edit}>
              Edit
            </Button>
            <Button
              icon={Trash2}
              onClick={() => askDelete({ kind: 'deal', ids: [id], before: () => navigate('/deals') })}
            >
              Delete
            </Button>
          </>
        }
      />

      <Card className="mb-6" bodyClassName="p-3">
        <StageStepper stage={deal.stage} onSelect={(stage) => moveDeal(id, stage)} />
      </Card>

      <DetailLayout
        side={
          <>
            <Card title="Details" subtitle="Select a value to edit it">
              <div className="space-y-3">
                <InlineField
                  label="Deal title"
                  value={deal.title}
                  validate={required('Deal title')}
                  onSave={(title) => patchDeal(id, { title })}
                />
                <InlineField
                  label={`Value (${currency})`}
                  type="number"
                  value={String(deal.value)}
                  display={money(deal.value)}
                  validate={moneyRule}
                  onSave={(value) => patchDeal(id, { value: Number(value) })}
                />
                <InlineField
                  label="Expected close date"
                  type="date"
                  value={deal.expectedCloseDate}
                  display={formatDate(deal.expectedCloseDate)}
                  validate={required('Expected close date')}
                  onSave={(expectedCloseDate) => patchDeal(id, { expectedCloseDate })}
                />
                <InlineField
                  label="Company"
                  type="select"
                  value={deal.companyId ?? ''}
                  display={company?.name}
                  options={options.companies}
                  emptyLabel={deal.companyId ? undefined : 'Choose a company'}
                  onSave={(companyId) =>
                    patchDeal(id, {
                      companyId,
                      contactId: contact?.companyId === companyId ? deal.contactId : undefined,
                    })
                  }
                />
                <InlineField
                  label="Contact"
                  type="select"
                  value={deal.contactId ?? ''}
                  display={contact && contactName(contact)}
                  options={contacts}
                  emptyLabel="No contact"
                  onSave={(contactId) => patchDeal(id, { contactId: contactId || undefined })}
                />
                <InlineField
                  label="Owner"
                  type="select"
                  value={deal.ownerId}
                  display={<OwnerCell userId={deal.ownerId} />}
                  options={owners.options}
                  disabled={owners.locked}
                  onSave={(ownerId) => patchDeal(id, { ownerId })}
                />
                {deal.stage === 'Lost' && (
                  <InlineField
                    label="Lost reason"
                    type="textarea"
                    value={deal.lostReason ?? ''}
                    validate={required('Lost reason')}
                    onSave={(lostReason) => patchDeal(id, { lostReason })}
                  />
                )}
              </div>
              <dl className={`mt-4 space-y-1.5 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800 ${muted}`}>
                <Fact label="Probability">{percent(deal.probability)}</Fact>
                <Fact label="Weighted value">{money((deal.value * deal.probability) / 100)}</Fact>
                <Fact label="Added">{formatDate(deal.createdAt)}</Fact>
                {deal.closedAt && <Fact label="Closed">{formatDate(deal.closedAt)}</Fact>}
              </dl>
            </Card>
            <Card title="Company and contact" bodyClassName="space-y-4 px-5 pb-5">
              {!company && !contact && (
                <EmptyState
                  compact
                  icon={Building2}
                  title="Nothing linked"
                  description="Link a company or contact to this deal."
                  action={
                    <Button size="sm" onClick={edit}>
                      Edit links
                    </Button>
                  }
                />
              )}
              {company && (
                <LinkedRecord
                  to={`/companies/${company.id}`}
                  name={company.name}
                  detail={[company.industry, company.city].filter(Boolean).join(' · ') || 'Company'}
                  avatar={<Avatar name={company.name} size="md" square />}
                />
              )}
              {contact && (
                <LinkedRecord
                  to={`/contacts/${contact.id}`}
                  name={contactName(contact)}
                  detail={contact.title || contact.email}
                  avatar={<Avatar name={contactName(contact)} size="md" />}
                />
              )}
              {company && !contact && (
                <Button size="sm" icon={User} onClick={edit}>
                  Link a contact
                </Button>
              )}
            </Card>
          </>
        }
      >
        <TasksCard relatedType="deal" relatedId={id} />
        <ActivityCard
          relatedType="deal"
          relatedId={id}
          activities={allActivities.filter((a) => a.relatedId === id)}
        />
      </DetailLayout>
    </div>
  )
}
