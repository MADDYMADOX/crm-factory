import { addDays } from 'date-fns'
import { useActions } from '../../hooks/useActions'
import { useForm } from '../../hooks/useForm'
import { useMoney } from '../../hooks/useMoney'
import { useRecordOptions } from '../../hooks/useRecordOptions'
import { cn } from '../../lib/cn'
import { dayKey } from '../../lib/format'
import { moneyRule, required } from '../../lib/validate'
import { useCurrentUser } from '../../store/selectors'
import { useUi } from '../../store/useUi'
import type { DealStage } from '../../types'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/Fields'
import { surface } from '../ui/styles'

/** Short form at the top of a board column. "More fields" carries the values into the full form. */
export function QuickAddDeal({ stage, onClose }: { stage: DealStage; onClose: () => void }) {
  const user = useCurrentUser()
  const { saveDeal } = useActions()
  const { currency } = useMoney()
  const { companies } = useRecordOptions()
  const openPanel = useUi((s) => s.openPanel)
  const form = useForm(
    { title: '', value: '', companyId: '', lostReason: '' },
    {
      title: required('Deal title'),
      value: moneyRule,
      companyId: required('Company'),
      lostReason: (value) => (stage === 'Lost' ? required('Lost reason')(value) : undefined),
    },
  )

  const save = form.onSubmit((v) => {
    saveDeal({
      title: v.title.trim(),
      value: Number(v.value),
      companyId: v.companyId,
      stage,
      lostReason: stage === 'Lost' ? v.lostReason.trim() : undefined,
      expectedCloseDate: dayKey(addDays(new Date(), 30)),
      ownerId: user.id,
    })
    onClose()
  })

  const openFullForm = () => {
    const { title, value, companyId, lostReason } = form.values
    onClose()
    openPanel({
      kind: 'deal',
      defaults: {
        title,
        stage,
        lostReason,
        companyId: companyId || undefined,
        value: value ? Number(value) : undefined,
      },
    })
  }

  return (
    <form
      ref={form.ref}
      onSubmit={save}
      noValidate
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
      className={cn('space-y-3 rounded-lg p-3 shadow-sm', surface)}
    >
      <Field label="Deal title" required error={form.errors.title}>
        {(p) => <Input {...p} {...form.bind('title')} autoFocus autoComplete="off" />}
      </Field>
      <Field label={`Value (${currency})`} required error={form.errors.value}>
        {(p) => <Input {...p} {...form.bind('value')} type="number" min={0} step="any" inputMode="decimal" />}
      </Field>
      <Field label="Company" required error={form.errors.companyId}>
        {(p) => <Select {...p} {...form.bind('companyId')} options={companies} emptyLabel="Choose a company" />}
      </Field>
      {stage === 'Lost' && (
        <Field label="Lost reason" required error={form.errors.lostReason}>
          {(p) => <Input {...p} {...form.bind('lostReason')} autoComplete="off" />}
        </Field>
      )}
      <div className="flex items-center gap-1.5">
        <Button size="sm" variant="ghost" className="mr-auto -ml-2" onClick={openFullForm}>
          More fields
        </Button>
        <Button size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button size="sm" type="submit" variant="primary">
          Add
        </Button>
      </div>
    </form>
  )
}
