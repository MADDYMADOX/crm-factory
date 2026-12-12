import { CircleDollarSign, ExternalLink, Handshake, Pencil, Trash2, Trophy, UserPlus } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ActivityCard } from '../components/crm/ActivityCard'
import { Breadcrumb, DetailLayout } from '../components/crm/DetailLayout'
import { InlineField } from '../components/crm/InlineField'
import { OwnerCell } from '../components/crm/OwnerCell'
import { ContactsCard, DealsCard, TasksCard } from '../components/crm/RelatedCards'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Button, buttonClass } from '../components/ui/Button'
import { Card, KpiCard } from '../components/ui/Card'
import { muted } from '../components/ui/styles'
import { useActions } from '../hooks/useActions'
import { useMoney } from '../hooks/useMoney'
import { useOwnerOptions } from '../hooks/useRecordOptions'
import { formatDate, plural } from '../lib/format'
import { isOpen, sumValue } from '../lib/stages'
import { required, safeUrl, websiteRule } from '../lib/validate'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import { COMPANY_SIZES, type CompanySize } from '../types'
import NotFound from './NotFound'

export default function CompanyDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const company = useCrm((s) => s.companies.find((c) => c.id === id))
  const allContacts = useCrm((s) => s.contacts)
  const allDeals = useCrm((s) => s.deals)
  const allActivities = useCrm((s) => s.activities)
  const openPanel = useUi((s) => s.openPanel)
  const askDelete = useUi((s) => s.askDelete)
  const { patchCompany } = useActions()
  const { money } = useMoney()
  const owners = useOwnerOptions()

  if (!company) {
    return (
      <NotFound
        title="Company not found"
        description="It may have been deleted."
        back={{ to: '/companies', label: 'Back to companies' }}
      />
    )
  }

  const contacts = allContacts.filter((c) => c.companyId === id)
  const deals = allDeals.filter((d) => d.companyId === id)
  const open = deals.filter(isOpen)
  const won = deals.filter((d) => d.stage === 'Won')
  const linked = new Set([id, ...contacts.map((c) => c.id), ...deals.map((d) => d.id)])
  const activities = allActivities.filter((a) => linked.has(a.relatedId))
  const url = safeUrl(company.website)

  return (
    <div key={id}>
      <Breadcrumb to="/companies" label="Companies" current={company.name} />
      <PageHeader
        title={company.name}
        leading={<Avatar name={company.name} size="lg" square />}
        subtitle={[company.industry, company.city].filter(Boolean).join(' · ') || 'No industry or city yet'}
        actions={
          <>
            {url && (
              <a href={url} target="_blank" rel="noreferrer noopener" className={buttonClass()}>
                <ExternalLink className="size-4" aria-hidden />
                Website
              </a>
            )}
            <Button icon={UserPlus} onClick={() => openPanel({ kind: 'contact', defaults: { companyId: id } })}>
              New contact
            </Button>
            <Button icon={Handshake} onClick={() => openPanel({ kind: 'deal', defaults: { companyId: id } })}>
              New deal
            </Button>
            <Button icon={Pencil} onClick={() => openPanel({ kind: 'company', id })}>
              Edit
            </Button>
            <Button
              icon={Trash2}
              onClick={() => askDelete({ kind: 'company', ids: [id], before: () => navigate('/companies') })}
            >
              Delete
            </Button>
          </>
        }
      />

      <DetailLayout
        side={
          <Card title="Details" subtitle="Select a value to edit it">
            <div className="space-y-3">
              <InlineField label="Company name" value={company.name} validate={required('Company name')} onSave={(name) => patchCompany(id, { name })} />
              <InlineField label="Industry" value={company.industry} onSave={(industry) => patchCompany(id, { industry })} />
              <InlineField label="Website" value={company.website} validate={websiteRule} onSave={(website) => patchCompany(id, { website })} />
              <InlineField label="City" value={company.city} onSave={(city) => patchCompany(id, { city })} />
              <InlineField
                label="Company size"
                type="select"
                value={company.size}
                display={`${company.size} people`}
                options={COMPANY_SIZES}
                onSave={(size) => patchCompany(id, { size: size as CompanySize })}
              />
              <InlineField
                label="Owner"
                type="select"
                value={company.ownerId}
                display={<OwnerCell userId={company.ownerId} />}
                options={owners.options}
                disabled={owners.locked}
                onSave={(ownerId) => patchCompany(id, { ownerId })}
              />
              <InlineField label="Notes" type="textarea" value={company.notes} onSave={(notes) => patchCompany(id, { notes })} />
            </div>
            <p className={`mt-4 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800 ${muted}`}>
              Added {formatDate(company.createdAt)}
            </p>
          </Card>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <KpiCard label="Total won revenue" value={money(sumValue(won))} icon={Trophy} hint={plural(won.length, 'won deal')} />
          <KpiCard label="Open pipeline" value={money(sumValue(open))} icon={CircleDollarSign} hint={plural(open.length, 'open deal')} />
        </div>
        <div className="grid items-start gap-6 2xl:grid-cols-2">
          <ContactsCard contacts={contacts} defaults={{ companyId: id }} />
          <DealsCard deals={deals} defaults={{ companyId: id }} />
        </div>
        <TasksCard relatedType="company" relatedId={id} />
        <ActivityCard relatedType="company" relatedId={id} activities={activities} />
      </DetailLayout>
    </div>
  )
}
