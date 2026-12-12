import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { useRecordOptions } from '../../hooks/useRecordOptions'
import { dayKey } from '../../lib/format'
import { required } from '../../lib/validate'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { PRIORITIES, type Priority, type RelatedType, type TaskInput } from '../../types'
import { Checkbox, Field, Input, Select } from '../ui/Fields'
import { FormShell } from './FormShell'
import { OwnerField } from './OwnerField'

interface Props {
  id?: string
  defaults?: Partial<TaskInput>
  onClose: () => void
}

const RELATED_TYPES = [
  { value: 'contact', label: 'Contact' },
  { value: 'company', label: 'Company' },
  { value: 'deal', label: 'Deal' },
]

export function TaskForm({ id, defaults, onClose }: Props) {
  const existing = useCrm((s) => s.tasks.find((t) => t.id === id))
  const currentUser = useCurrentUser()
  const { saveTask } = useActions()
  const start = { ...defaults, ...existing }
  const options = useRecordOptions({
    companyId: start.relatedType === 'company' ? start.relatedId : undefined,
    contactId: start.relatedType === 'contact' ? start.relatedId : undefined,
    dealId: start.relatedType === 'deal' ? start.relatedId : undefined,
  })
  const form = useForm(
    {
      title: start.title ?? '',
      dueDate: start.dueDate ?? dayKey(),
      priority: start.priority ?? 'Medium',
      relatedType: start.relatedType ?? '',
      relatedId: start.relatedId ?? '',
      ownerId: start.ownerId ?? currentUser.id,
      done: start.done ? 'yes' : '',
    },
    {
      title: required('Task title'),
      dueDate: required('Due date'),
      relatedId: (value, all) => (all.relatedType && !value ? `Choose a ${all.relatedType} or set "Link to" to nothing` : undefined),
    },
  )
  const { relatedType, done } = form.values
  const records = { contact: options.contacts, company: options.companies, deal: options.deals, '': [] }[
    relatedType as RelatedType | ''
  ]

  const save = form.onSubmit((v) => {
    saveTask(
      {
        title: v.title.trim(),
        dueDate: v.dueDate,
        priority: v.priority as Priority,
        done: v.done === 'yes',
        relatedType: (v.relatedType as RelatedType) || undefined,
        relatedId: v.relatedType ? v.relatedId : undefined,
        ownerId: v.ownerId,
      },
      id,
    )
    onClose()
  })

  return (
    <FormShell formRef={form.ref} onSubmit={save} onCancel={onClose} submitLabel={id ? 'Save task' : 'Create task'}>
      <Field label="Task title" required error={form.errors.title}>
        {(p) => <Input {...p} {...form.bind('title')} data-autofocus autoComplete="off" />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Due date" required error={form.errors.dueDate}>
          {(p) => <Input {...p} {...form.bind('dueDate')} type="date" />}
        </Field>
        <Field label="Priority">{(p) => <Select {...p} {...form.bind('priority')} options={PRIORITIES} />}</Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Link to">
          {(p) => (
            <Select
              {...p}
              value={relatedType}
              options={RELATED_TYPES}
              emptyLabel="Nothing"
              onChange={(e) => form.set({ relatedType: e.target.value, relatedId: '' })}
            />
          )}
        </Field>
        <Field label="Record" required={Boolean(relatedType)} error={form.errors.relatedId}>
          {(p) => (
            <Select
              {...p}
              {...form.bind('relatedId')}
              options={records}
              emptyLabel={relatedType ? `Choose a ${relatedType}` : 'Not linked'}
              disabled={!relatedType}
            />
          )}
        </Field>
      </div>
      <OwnerField {...form.bind('ownerId')} />
      {id && (
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
          <Checkbox checked={done === 'yes'} onChange={(e) => form.set({ done: e.target.checked ? 'yes' : '' })} />
          Completed
        </label>
      )}
    </FormShell>
  )
}
