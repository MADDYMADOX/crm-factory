import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { useRecordOptions } from '../../hooks/useRecordOptions'
import { emailRule, parseTags, required } from '../../lib/validate'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import {
  CONTACT_SOURCES,
  CONTACT_STATUSES,
  type ContactInput,
  type ContactSource,
  type ContactStatus,
} from '../../types'
import { Field, Input, Select } from '../ui/Fields'
import { FormShell } from './FormShell'
import { OwnerField } from './OwnerField'

interface Props {
  id?: string
  defaults?: Partial<ContactInput>
  onClose: () => void
}

export function ContactForm({ id, defaults, onClose }: Props) {
  const existing = useCrm((s) => s.contacts.find((c) => c.id === id))
  const currentUser = useCurrentUser()
  const { saveContact } = useActions()
  const start = { ...defaults, ...existing }
  const options = useRecordOptions({ companyId: start.companyId })
  const form = useForm(
    {
      firstName: start.firstName ?? '',
      lastName: start.lastName ?? '',
      email: start.email ?? '',
      phone: start.phone ?? '',
      title: start.title ?? '',
      companyId: start.companyId ?? '',
      status: start.status ?? 'Lead',
      source: start.source ?? 'Website',
      tags: start.tags?.join(', ') ?? '',
      ownerId: start.ownerId ?? currentUser.id,
    },
    { firstName: required('First name'), lastName: required('Last name'), email: emailRule },
  )

  const save = form.onSubmit((v) => {
    saveContact(
      {
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        title: v.title.trim(),
        companyId: v.companyId || undefined,
        status: v.status as ContactStatus,
        source: v.source as ContactSource,
        tags: parseTags(v.tags),
        ownerId: v.ownerId,
        lastContactedAt: existing?.lastContactedAt,
      },
      id,
    )
    onClose()
  })

  return (
    <FormShell formRef={form.ref} onSubmit={save} onCancel={onClose} submitLabel={id ? 'Save contact' : 'Create contact'}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" required error={form.errors.firstName}>
          {(p) => <Input {...p} {...form.bind('firstName')} data-autofocus autoComplete="off" />}
        </Field>
        <Field label="Last name" required error={form.errors.lastName}>
          {(p) => <Input {...p} {...form.bind('lastName')} autoComplete="off" />}
        </Field>
      </div>
      <Field label="Email" required error={form.errors.email}>
        {(p) => <Input {...p} {...form.bind('email')} type="email" autoComplete="off" />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone">{(p) => <Input {...p} {...form.bind('phone')} type="tel" autoComplete="off" />}</Field>
        <Field label="Job title">{(p) => <Input {...p} {...form.bind('title')} autoComplete="off" />}</Field>
      </div>
      <Field label="Company">
        {(p) => <Select {...p} {...form.bind('companyId')} options={options.companies} emptyLabel="No company" />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">{(p) => <Select {...p} {...form.bind('status')} options={CONTACT_STATUSES} />}</Field>
        <Field label="Source">{(p) => <Select {...p} {...form.bind('source')} options={CONTACT_SOURCES} />}</Field>
      </div>
      <Field label="Tags" hint="Separate tags with commas.">
        {(p) => <Input {...p} {...form.bind('tags')} placeholder="VIP, Decision Maker" autoComplete="off" />}
      </Field>
      <OwnerField {...form.bind('ownerId')} />
    </FormShell>
  )
}
