import { addDays } from 'date-fns'
import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { useMoney } from '../../hooks/useMoney'
import { useRecordOptions } from '../../hooks/useRecordOptions'
import { dayKey } from '../../lib/format'
import { STAGE_PROBABILITY } from '../../lib/stages'
import { moneyRule, required } from '../../lib/validate'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { useUi } from '../../store/useUi'
import { DEAL_STAGES, type DealInput, type DealStage } from '../../types'
import { Button } from '../ui/Button'
import { Field, Input, Select, Textarea } from '../ui/Fields'
import { FormShell } from './FormShell'
import { OwnerField } from './OwnerField'

interface Props {
  id?: string
  defaults?: Partial<DealInput>
  onClose: () => void
}

export function DealForm({ id, defaults, onClose }: Props) {
  const existing = useCrm((s) => s.deals.find((d) => d.id === id))
  const currentUser = useCurrentUser()
  const { saveDeal } = useActions()
  const { currency } = useMoney()
  const openPanel = useUi((s) => s.openPanel)
  const start = { ...defaults, ...existing }
  const options = useRecordOptions({ companyId: start.companyId, contactId: start.contactId })
  const form = useForm(
    {
      title: start.title ?? '',
      companyId: start.companyId ?? '',
      contactId: start.contactId ?? '',
      value: start.value === undefined ? '' : String(start.value),
      stage: start.stage ?? 'Lead',
      expectedCloseDate: start.expectedCloseDate ?? dayKey(addDays(new Date(), 30)),
      ownerId: start.ownerId ?? currentUser.id,
      lostReason: start.lostReason ?? '',
    },
    {
      title: required('Deal title'),
      companyId: required('Company'),
      value: moneyRule,
      expectedCloseDate: required('Expected close date'),
      lostReason: (value, all) => (all.stage === 'Lost' ? required('Lost reason')(value) : undefined),
    },
  )
  const { companyId, contactId, stage } = form.values
  const contacts = options.contacts.filter((c) => !companyId || c.companyId === companyId || c.value === contactId)

  const save = form.onSubmit((v) => {
    saveDeal(
      {
        title: v.title.trim(),
        companyId: v.companyId,
        contactId: v.contactId || undefined,
        value: Number(v.value),
        stage: v.stage as DealStage,
        expectedCloseDate: v.expectedCloseDate,
        ownerId: v.ownerId,
        lostReason: v.stage === 'Lost' ? v.lostReason.trim() : undefined,
      },
      id,
    )
    onClose()
  })

  return (
    <FormShell formRef={form.ref} onSubmit={save} onCancel={onClose} submitLabel={id ? 'Save deal' : 'Create deal'}>
      <Field label="Deal title" required error={form.errors.title}>
        {(p) => <Input {...p} {...form.bind('title')} data-autofocus autoComplete="off" />}
      </Field>
      <Field label="Company" required error={form.errors.companyId}>
        {(p) => (
          <Select
            {...p}
            value={companyId}
            options={options.companies}
            emptyLabel="Choose a company"
            onChange={(e) => {
              const next = e.target.value
              const contact = options.contacts.find((c) => c.value === contactId)
              form.set({ companyId: next, contactId: contact && contact.companyId === next ? contactId : '' })
            }}
          />
        )}
      </Field>
      {options.companies.length === 0 && (
        <Button size="sm" onClick={() => openPanel({ kind: 'company' })}>
          Create a company first
        </Button>
      )}
      <Field label="Contact">
        {(p) => (
          <Select
            {...p}
            value={contactId}
            options={contacts}
            emptyLabel="No contact"
            onChange={(e) => {
              const contact = options.contacts.find((c) => c.value === e.target.value)
              form.set({ contactId: e.target.value, companyId: companyId || contact?.companyId || '' })
            }}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Value (${currency})`} required error={form.errors.value}>
          {(p) => <Input {...p} {...form.bind('value')} type="number" min={0} step="any" inputMode="decimal" />}
        </Field>
        <Field label="Expected close date" required error={form.errors.expectedCloseDate}>
          {(p) => <Input {...p} {...form.bind('expectedCloseDate')} type="date" />}
        </Field>
      </div>
      <Field label="Stage" hint={`Win probability: ${STAGE_PROBABILITY[stage as DealStage]}%`}>
        {(p) => <Select {...p} {...form.bind('stage')} options={DEAL_STAGES} />}
      </Field>
      {stage === 'Lost' && (
        <Field label="Lost reason" required error={form.errors.lostReason}>
          {(p) => <Textarea {...p} {...form.bind('lostReason')} rows={2} />}
        </Field>
      )}
      <OwnerField {...form.bind('ownerId')} />
    </FormShell>
  )
}
