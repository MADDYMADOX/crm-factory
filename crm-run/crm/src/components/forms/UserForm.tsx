import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { cn } from '../../lib/cn'
import { emailRule, required } from '../../lib/validate'
import { useCrm } from '../../store/useCrm'
import { AVATAR_COLORS, ROLES, type AvatarColor, type Role } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Field, Input, Select } from '../ui/Fields'
import { FormShell } from './FormShell'

export function UserForm({ id, onClose }: { id?: string; onClose: () => void }) {
  const users = useCrm((s) => s.users)
  const existing = users.find((u) => u.id === id)
  const { saveUser } = useActions()
  const lastAdmin = existing?.role === 'Admin' && users.filter((u) => u.role === 'Admin').length === 1
  const form = useForm(
    {
      name: existing?.name ?? '',
      email: existing?.email ?? '',
      role: existing?.role ?? 'Sales Rep',
      avatarColor: existing?.avatarColor ?? AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    },
    {
      name: required('Name'),
      email: (value) =>
        emailRule(value) ??
        (users.some((u) => u.id !== id && u.email.toLowerCase() === value.trim().toLowerCase())
          ? 'Another user already has this email'
          : undefined),
    },
  )

  const save = form.onSubmit((v) => {
    saveUser(
      { name: v.name.trim(), email: v.email.trim(), role: v.role as Role, avatarColor: v.avatarColor as AvatarColor },
      id,
    )
    onClose()
  })

  return (
    <FormShell formRef={form.ref} onSubmit={save} onCancel={onClose} submitLabel={id ? 'Save user' : 'Add user'}>
      <Field label="Name" required error={form.errors.name}>
        {(p) => <Input {...p} {...form.bind('name')} data-autofocus autoComplete="off" />}
      </Field>
      <Field label="Email" required error={form.errors.email}>
        {(p) => <Input {...p} {...form.bind('email')} type="email" autoComplete="off" />}
      </Field>
      <Field
        label="Role"
        hint={lastAdmin ? 'The team needs at least one admin.' : 'Sales Reps only see records they own.'}
      >
        {(p) => <Select {...p} {...form.bind('role')} options={ROLES} disabled={lastAdmin} />}
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">Avatar colour</legend>
        <div className="flex flex-wrap gap-2">
          {AVATAR_COLORS.map((color) => (
            <label
              key={color}
              title={color}
              className={cn(
                'cursor-pointer rounded-full p-0.5 ring-2 transition-colors duration-150 has-focus-visible:ring-indigo-500/40',
                form.values.avatarColor === color ? 'ring-indigo-600 dark:ring-indigo-400' : 'ring-transparent',
              )}
            >
              <input type="radio" className="sr-only" name="avatarColor" aria-label={color} {...form.bind('avatarColor')} value={color} checked={form.values.avatarColor === color} />
              <Avatar name={form.values.name || 'New User'} color={color} size="md" />
            </label>
          ))}
        </div>
      </fieldset>
    </FormShell>
  )
}
