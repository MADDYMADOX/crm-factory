import type { ChangeEvent } from 'react'
import { useOwnerOptions } from '../../hooks/useRecordOptions'
import { Field, Select } from '../ui/Fields'

interface OwnerFieldProps {
  value: string
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
}

export function OwnerField(props: OwnerFieldProps) {
  const { options, locked } = useOwnerOptions()
  return (
    <Field label="Owner" hint={locked ? 'Only admins can reassign records.' : undefined}>
      {(field) => <Select {...field} {...props} options={options} disabled={locked} />}
    </Field>
  )
}
