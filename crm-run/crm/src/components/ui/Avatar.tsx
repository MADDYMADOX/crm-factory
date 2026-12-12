import { cn } from '../../lib/cn'
import { initials } from '../../lib/format'
import { AVATAR_COLORS, type AvatarColor } from '../../types'

const COLORS: Record<AvatarColor, string> = {
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-300',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-400/20 dark:text-violet-300',
  emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-400/20 dark:text-rose-300',
  sky: 'bg-sky-100 text-sky-800 dark:bg-sky-400/20 dark:text-sky-300',
}

const SIZES = { xs: 'size-5 text-[9px]', sm: 'size-7 text-[11px]', md: 'size-9 text-xs', lg: 'size-14 text-lg' }

/** The same name always gets the same colour. */
function colorFor(name: string): AvatarColor {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

interface AvatarProps {
  name: string
  color?: AvatarColor
  size?: keyof typeof SIZES
  square?: boolean
}

export function Avatar({ name, color, size = 'sm', square = false }: AvatarProps) {
  return (
    <span
      aria-hidden
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold select-none',
        square ? 'rounded-lg' : 'rounded-full',
        SIZES[size],
        COLORS[color ?? colorFor(name)],
      )}
    >
      {initials(name)}
    </span>
  )
}
