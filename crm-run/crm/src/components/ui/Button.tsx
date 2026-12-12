import { LoaderCircle, type LucideIcon } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { focusRing } from './styles'

const VARIANTS = {
  primary: 'border-transparent bg-indigo-600 text-white shadow-sm not-disabled:hover:bg-indigo-700',
  secondary:
    'border-zinc-200 bg-white text-zinc-700 shadow-sm not-disabled:hover:bg-zinc-50 not-disabled:hover:text-zinc-900 ' +
    'dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:not-disabled:hover:bg-zinc-800 dark:not-disabled:hover:text-white',
  ghost:
    'border-transparent text-zinc-600 not-disabled:hover:bg-zinc-100 not-disabled:hover:text-zinc-900 ' +
    'dark:text-zinc-400 dark:not-disabled:hover:bg-zinc-800 dark:not-disabled:hover:text-zinc-100',
  danger: 'border-transparent bg-rose-600 text-white shadow-sm not-disabled:hover:bg-rose-700',
}

const SIZES = { sm: 'h-8 px-2.5 text-xs', md: 'h-9 px-3.5 text-sm' }
const ICON_SIZES = { sm: 'h-8 w-8', md: 'h-9 w-9' }

const base =
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border font-medium whitespace-nowrap ' +
  'transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  loading?: boolean
  icon?: LucideIcon
}

/** Same look for links that act like buttons. */
export const buttonClass = (variant: keyof typeof VARIANTS = 'secondary', size: keyof typeof SIZES = 'md') =>
  cn(base, focusRing, VARIANTS[variant], SIZES[size])

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', loading = false, icon: Icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, focusRing, VARIANTS[variant], children ? SIZES[size] : ICON_SIZES[size], className)}
      {...rest}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" /> : Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </button>
  )
})

interface IconButtonProps extends Omit<ButtonProps, 'children' | 'icon'> {
  icon: LucideIcon
  /** Read by screen readers and shown as the tooltip. */
  label: string
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = 'ghost', size = 'sm', ...rest },
  ref,
) {
  return <Button ref={ref} variant={variant} size={size} aria-label={label} title={label} {...rest} />
})
