import { useEffect, useState } from 'react'
import { useActions } from '../../hooks/useActions'
import { cn } from '../../lib/cn'
import { plural } from '../../lib/format'
import { contactName } from '../../store/history'
import { useCrm } from '../../store/useCrm'
import { useUi, type Deletion } from '../../store/useUi'
import type { CrmData } from '../../types'
import { CompanyForm } from '../forms/CompanyForm'
import { ContactForm } from '../forms/ContactForm'
import { DealForm } from '../forms/DealForm'
import { TaskForm } from '../forms/TaskForm'
import { UserForm } from '../forms/UserForm'
import { Button } from '../ui/Button'
import { Field, Textarea } from '../ui/Fields'
import { ConfirmDialog, Dialog, SlideOver } from '../ui/Overlay'
import { focusRing } from '../ui/styles'

function FormPanel() {
  const panel = useUi((s) => s.panel)
  const onClose = useUi((s) => s.closePanel)
  const title = panel ? `${panel.id ? 'Edit' : 'New'} ${panel.kind}` : ''
  return (
    <SlideOver open={panel !== null} onClose={onClose} title={title}>
      {panel?.kind === 'contact' && (
        <ContactForm key={panel.nonce} id={panel.id} defaults={panel.defaults} onClose={onClose} />
      )}
      {panel?.kind === 'company' && (
        <CompanyForm key={panel.nonce} id={panel.id} defaults={panel.defaults} onClose={onClose} />
      )}
      {panel?.kind === 'deal' && (
        <DealForm key={panel.nonce} id={panel.id} defaults={panel.defaults} onClose={onClose} />
      )}
      {panel?.kind === 'task' && (
        <TaskForm key={panel.nonce} id={panel.id} defaults={panel.defaults} onClose={onClose} />
      )}
      {panel?.kind === 'user' && <UserForm key={panel.nonce} id={panel.id} onClose={onClose} />}
    </SlideOver>
  )
}

/** Says exactly what goes and what stays. */
function describeDeletion({ kind, ids }: Deletion, data: CrmData): { title: string; description: string } {
  const many = ids.length > 1
  const id = ids[0]
  if (kind === 'contact') {
    const contact = data.contacts.find((c) => c.id === id)
    return {
      title: many ? `Delete ${ids.length} contacts?` : `Delete ${contact ? contactName(contact) : 'contact'}?`,
      description: `This cannot be undone. Linked deals and tasks stay, without ${many ? 'these contacts' : 'this contact'}.`,
    }
  }
  if (kind === 'company') {
    const contacts = data.contacts.filter((c) => c.companyId && ids.includes(c.companyId)).length
    const deals = data.deals.filter((d) => d.companyId && ids.includes(d.companyId)).length
    const linked =
      contacts + deals > 0
        ? `${plural(contacts, 'contact')} and ${plural(deals, 'deal')} will be unlinked, not deleted.`
        : 'It has no linked contacts or deals.'
    return {
      title: `Delete ${data.companies.find((c) => c.id === id)?.name ?? 'company'}?`,
      description: `This cannot be undone. ${linked}`,
    }
  }
  if (kind === 'deal') {
    return {
      title: `Delete ${data.deals.find((d) => d.id === id)?.title ?? 'deal'}?`,
      description: 'This cannot be undone. Its value leaves the pipeline and reports. Linked tasks stay.',
    }
  }
  return {
    title: 'Delete task?',
    description: `"${data.tasks.find((t) => t.id === id)?.title ?? ''}" will be removed. This cannot be undone.`,
  }
}

function DeletionDialog() {
  const deletion = useUi((s) => s.deletion)
  const { remove } = useActions()
  const close = () => useUi.setState({ deletion: null })
  const text = deletion ? describeDeletion(deletion, useCrm.getState()) : { title: '', description: '' }
  return (
    <ConfirmDialog
      open={deletion !== null}
      {...text}
      actionLabel="Delete"
      onClose={close}
      onAccept={() => {
        if (deletion) remove(deletion)
        close()
      }}
    />
  )
}

const COMMON_REASONS = ['Price too high', 'Chose a competitor', 'No budget', 'Bad timing', 'No response']

function LostReasonDialog() {
  const dealId = useUi((s) => s.losingDealId)
  const deal = useCrm((s) => s.deals.find((d) => d.id === dealId))
  const { moveDeal } = useActions()
  const [reason, setReason] = useState('')
  const [tried, setTried] = useState(false)
  const close = () => useUi.setState({ losingDealId: null })

  useEffect(() => {
    if (dealId) {
      setReason('')
      setTried(false)
    }
  }, [dealId])

  const submit = () => {
    if (!dealId) return
    if (!reason.trim()) return setTried(true)
    moveDeal(dealId, 'Lost', reason.trim())
    close()
  }

  return (
    <Dialog
      open={dealId !== null}
      onClose={close}
      title="Why was this deal lost?"
      description={deal?.title}
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" onClick={submit}>
            Mark as lost
          </Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {COMMON_REASONS.map((text) => (
          <button
            key={text}
            type="button"
            aria-pressed={reason === text}
            onClick={() => setReason(text)}
            className={cn(
              'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
              focusRing,
              reason === text
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-400/10 dark:text-indigo-300'
                : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800',
            )}
          >
            {text}
          </button>
        ))}
      </div>
      <Field label="Reason" required error={tried && !reason.trim() ? 'Reason is required' : undefined}>
        {(p) => <Textarea {...p} data-autofocus value={reason} onChange={(e) => setReason(e.target.value)} />}
      </Field>
    </Dialog>
  )
}

export const GlobalOverlays = () => (
  <>
    <FormPanel />
    <LostReasonDialog />
    <DeletionDialog />
  </>
)
