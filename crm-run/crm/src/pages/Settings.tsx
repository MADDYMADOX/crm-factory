import { Moon, Pencil, Plus, RotateCcw, Sun, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge, StatusBadge } from '../components/ui/Badge'
import { Button, IconButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Select } from '../components/ui/Fields'
import { ConfirmDialog } from '../components/ui/Overlay'
import { muted } from '../components/ui/styles'
import { Tabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { useActions } from '../hooks/useActions'
import { useMoney } from '../hooks/useMoney'
import { plural } from '../lib/format'
import { useCurrentUser } from '../store/selectors'
import { useCrm } from '../store/useCrm'
import { useUi } from '../store/useUi'
import type { Currency, User } from '../types'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const
const CURRENCIES = [
  { value: 'USD', label: 'US dollar (USD)' },
  { value: 'INR', label: 'Indian rupee (INR)' },
]

export default function Settings() {
  const { users, contacts, companies, deals, tasks, activities, theme, setTheme, currency, setCurrency } = useCrm()
  const current = useCurrentUser()
  const isAdmin = current.role === 'Admin'
  const openPanel = useUi((s) => s.openPanel)
  const { switchUser, removeUser, resetDemo, clearAll } = useActions()
  const { money } = useMoney()
  const toast = useToast()
  const [removing, setRemoving] = useState<User | null>(null)
  const [heir, setHeir] = useState('')
  const [dataAction, setDataAction] = useState<'reset' | 'clear' | null>(null)

  const owned = (id: string) =>
    [...contacts, ...companies, ...deals, ...tasks].filter((record) => record.ownerId === id).length
  const adminOnly = isAdmin ? undefined : 'Switch to an admin to change this.'
  const records = [
    plural(contacts.length, 'contact'),
    plural(companies.length, 'company', 'companies'),
    plural(deals.length, 'deal'),
    plural(tasks.length, 'task'),
    plural(activities.length, 'activity', 'activities'),
  ].join(', ')

  return (
    <>
      <PageHeader title="Settings" subtitle="Team, display and data" />
      <div className="max-w-4xl space-y-6">
        <Card title="Current user" subtitle="Sales Reps only see records they own. Admins see everything.">
          <div className="flex flex-wrap items-end gap-4">
            <Field label="View as" className="w-full sm:w-72">
              {(p) => (
                <Select
                  {...p}
                  value={current.id}
                  onChange={(e) => switchUser(e.target.value)}
                  options={users.map((u) => ({ value: u.id, label: `${u.name} (${u.role})` }))}
                />
              )}
            </Field>
            <div className="flex h-9 items-center gap-3">
              <Avatar name={current.name} color={current.avatarColor} />
              <StatusBadge value={current.role} />
            </div>
          </div>
        </Card>

        <Card title="Display">
          <div className="flex flex-wrap items-start gap-x-10 gap-y-5">
            <div>
              <p className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">Theme</p>
              <Tabs variant="pill" label="Theme" items={THEMES} value={theme} onChange={setTheme} />
            </div>
            <Field
              label="Currency"
              hint={`Example: ${money(125000)}. Amounts are relabelled, not converted.`}
              className="w-full sm:w-72"
            >
              {(p) => (
                <Select
                  {...p}
                  value={currency}
                  options={CURRENCIES}
                  onChange={(e) => {
                    setCurrency(e.target.value as Currency)
                    toast({ title: `Currency set to ${e.target.value}` })
                  }}
                />
              )}
            </Field>
          </div>
        </Card>

        <Card
          title="Team"
          subtitle={adminOnly ?? plural(users.length, 'user')}
          actions={
            <Button size="sm" icon={Plus} disabled={!isAdmin} onClick={() => openPanel({ kind: 'user' })}>
              Add user
            </Button>
          }
        >
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {users.map((u) => {
              const you = u.id === current.id
              return (
                <li key={u.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={u.name} color={u.avatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                      {u.name}
                      {you && <Badge>You</Badge>}
                    </p>
                    <p className={`truncate text-xs ${muted}`}>
                      {plural(owned(u.id), 'record')} · {u.email}
                    </p>
                  </div>
                  <StatusBadge value={u.role} />
                  <div className="flex">
                    <IconButton
                      icon={Pencil}
                      label={`Edit ${u.name}`}
                      disabled={!isAdmin}
                      onClick={() => openPanel({ kind: 'user', id: u.id })}
                    />
                    <IconButton
                      icon={Trash2}
                      label={you ? 'You cannot remove yourself' : `Remove ${u.name}`}
                      disabled={!isAdmin || you}
                      onClick={() => {
                        setHeir(current.id)
                        setRemoving(u)
                      }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Data" subtitle={adminOnly ?? `Saved in this browser: ${records}`}>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
              <div className="max-w-md">
                <p className="font-medium">Reset demo data</p>
                <p className={`mt-0.5 text-xs ${muted}`}>
                  Replaces everything, including the team, with the original sample records.
                </p>
              </div>
              <Button icon={RotateCcw} disabled={!isAdmin} onClick={() => setDataAction('reset')}>
                Reset demo data
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <div className="max-w-md">
                <p className="font-medium">Clear all data</p>
                <p className={`mt-0.5 text-xs ${muted}`}>
                  Deletes every contact, company, deal, task and activity. The team and display settings stay.
                </p>
              </div>
              <Button variant="danger" icon={Trash2} disabled={!isAdmin} onClick={() => setDataAction('clear')}>
                Clear all data
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={removing !== null}
        title={`Remove ${removing?.name ?? 'user'}?`}
        description={`Their ${plural(removing ? owned(removing.id) : 0, 'record')} will move to the person you choose. This cannot be undone.`}
        actionLabel="Remove user"
        disabled={!heir}
        onClose={() => setRemoving(null)}
        onAccept={() => {
          if (removing) removeUser(removing.id, heir)
          setRemoving(null)
        }}
      >
        <Field label="Move records to" required>
          {(p) => (
            <Select
              {...p}
              value={heir}
              onChange={(e) => setHeir(e.target.value)}
              options={users.filter((u) => u.id !== removing?.id).map((u) => ({ value: u.id, label: u.name }))}
            />
          )}
        </Field>
      </ConfirmDialog>
      <ConfirmDialog
        open={dataAction !== null}
        title={dataAction === 'clear' ? 'Clear all data?' : 'Reset demo data?'}
        description={
          dataAction === 'clear'
            ? `This deletes ${records}. It cannot be undone.`
            : 'Everything you added or changed will be replaced with the sample records. It cannot be undone.'
        }
        actionLabel={dataAction === 'clear' ? 'Clear all data' : 'Reset demo data'}
        onClose={() => setDataAction(null)}
        onAccept={() => {
          if (dataAction === 'clear') clearAll()
          else resetDemo()
          setDataAction(null)
        }}
      />
    </>
  )
}
