import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { required, websiteRule } from '../../lib/validate'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { COMPANY_SIZES, type CompanyInput, type CompanySize } from '../../types'
import { Field, Input, Select, Textarea } from '../ui/Fields'
import { FormShell } from './FormShell'
import { OwnerField } from './OwnerField'

interface Props {
  id?: string
  defaults?: Partial<CompanyInput>
  onClose: () => void
}

export function CompanyForm({ id, defaults, onClose }: Props) {
  const existing = useCrm((s) => s.companies.find((c) => c.id === id))
  const currentUser = useCurrentUser()
  const { saveCompany } = useActions()
  const start = { ...defaults, ...existing }
  const form = useForm(
    {
      name: start.name ?? '',
      industry: start.industry ?? '',
      website: start.website ?? '',
      city: start.city ?? '',
      size: start.size ?? '11-50',
      ownerId: start.ownerId ?? currentUser.id,
      notes: start.notes ?? '',
    },
    { name: required('Company name'), website: websiteRule },
  )

  const save = form.onSubmit((v) => {
    saveCompany(
      {
        name: v.name.trim(),
        industry: v.industry.trim(),
        website: v.website.trim(),
        city: v.city.trim(),
        size: v.size as CompanySize,
        ownerId: v.ownerId,
        notes: v.notes.trim(),
      },
      id,
    )
    onClose()
  })

  return (
    <FormShell formRef={form.ref} onSubmit={save} onCancel={onClose} submitLabel={id ? 'Save company' : 'Create company'}>
      <Field label="Company name" required error={form.errors.name}>
        {(p) => <Input {...p} {...form.bind('name')} data-autofocus autoComplete="off" />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Industry">{(p) => <Input {...p} {...form.bind('industry')} autoComplete="off" />}</Field>
        <Field label="City">{(p) => <Input {...p} {...form.bind('city')} autoComplete="off" />}</Field>
      </div>
      <Field label="Website" error={form.errors.website}>
        {(p) => <Input {...p} {...form.bind('website')} placeholder="company.com" autoComplete="off" />}
      </Field>
      <Field label="Company size">
        {(p) => (
          <Select
            {...p}
            {...form.bind('size')}
            options={COMPANY_SIZES.map((size) => ({ value: size, label: `${size} people` }))}
          />
        )}
      </Field>
      <OwnerField {...form.bind('ownerId')} />
      <Field label="Notes">{(p) => <Textarea {...p} {...form.bind('notes')} rows={4} />}</Field>
    </FormShell>
  )
}
