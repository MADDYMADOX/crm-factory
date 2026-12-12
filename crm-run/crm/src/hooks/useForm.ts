import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

type Errors<T> = { [K in keyof T]?: string }
type Rules<T> = { [K in keyof T]?: (value: string, all: T) => string | undefined }

/** String-valued form state. Errors appear on the first submit, then update while typing. */
export function useForm<T extends Record<string, string>>(initial: T, rules: Rules<T>) {
  const [values, setValues] = useState(initial)
  const [attempts, setAttempts] = useState(0)
  const ref = useRef<HTMLFormElement>(null)

  const errors: Errors<T> = {}
  for (const key of Object.keys(rules) as (keyof T)[]) {
    const message = rules[key]?.(values[key], values)
    if (message) errors[key] = message
  }

  useEffect(() => {
    if (attempts > 0) ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempts])

  const set = (patch: Partial<T>) => setValues((current) => ({ ...current, ...patch }))

  return {
    ref,
    values,
    set,
    errors: (attempts > 0 ? errors : {}) as Errors<T>,
    bind: (key: keyof T) => ({
      value: values[key],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        set({ [key]: e.target.value } as Partial<T>),
    }),
    onSubmit: (save: (values: T) => void) => (event: FormEvent) => {
      event.preventDefault()
      if (Object.keys(errors).length > 0) setAttempts((n) => n + 1)
      else save(values)
    },
  }
}
