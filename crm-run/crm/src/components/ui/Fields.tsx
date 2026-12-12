import { Check, ChevronDown, Minus } from 'lucide-react'
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'
import { control, muted } from './styles'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} className={cn(control, 'h-9 px-3', className)} {...rest} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, rows = 3, ...rest },
  ref,
) {
  return <textarea ref={ref} rows={rows} className={cn(control, 'resize-y px-3 py-2 leading-5', className)} {...rest} />
})

export interface Option {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly (Option | string)[]
  /** Adds an empty first choice with this text. */
  emptyLabel?: string
  wrapperClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, emptyLabel, className, wrapperClassName, ...rest },
  ref,
) {
  return (
    <div className={cn('relative', wrapperClassName)}>
      <select ref={ref} className={cn(control, 'h-9 appearance-none truncate pr-8 pl-3', className)} {...rest}>
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((option) => {
          const { value, label } = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={value} value={value}>
              {label}
            </option>
          )
        })}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
    </div>
  )
})

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  indeterminate?: boolean
  round?: boolean
}

export function Checkbox({ indeterminate = false, round = false, className, ...rest }: CheckboxProps) {
  return (
    <span className={cn('relative inline-flex size-4 shrink-0', className)} onClick={(e) => e.stopPropagation()}>
      <input
        type="checkbox"
        ref={(el) => {
          if (el) el.indeterminate = indeterminate
        }}
        className={cn(
          'peer size-4 cursor-pointer appearance-none border border-zinc-300 bg-white transition-colors duration-150 outline-none',
          'checked:border-indigo-600 checked:bg-indigo-600 indeterminate:border-indigo-600 indeterminate:bg-indigo-600',
          'hover:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/40',
          'disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900',
          'dark:checked:bg-indigo-600 dark:indeterminate:bg-indigo-600',
          round ? 'rounded-full' : 'rounded',
        )}
        {...rest}
      />
      {indeterminate ? (
        <Minus className="pointer-events-none absolute inset-0 m-auto size-3 text-white" strokeWidth={3} aria-hidden />
      ) : (
        <Check
          className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100"
          strokeWidth={3}
          aria-hidden
        />
      )}
    </span>
  )
}

interface ControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
  'aria-required'?: true
}

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  children: (props: ControlProps) => ReactNode
}

/** Label above, control, then hint or error. Wires up the ids for assistive tech. */
export function Field({ label, required, error, hint, className, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-600 dark:text-rose-400" aria-hidden>
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? messageId : undefined,
        'aria-required': required || undefined,
      })}
      {(error || hint) && (
        <p id={messageId} className={cn('mt-1.5 text-xs', error ? 'text-rose-600 dark:text-rose-400' : muted)}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
