import { cn } from '../../lib/cn'
import { useCrm } from '../../store/useCrm'
import { Avatar } from '../ui/Avatar'

export function OwnerCell({ userId, avatarOnly = false }: { userId: string; avatarOnly?: boolean }) {
  const user = useCrm((s) => s.users.find((u) => u.id === userId))
  if (!user) return <span className="text-zinc-400">Unassigned</span>
  return (
    <span className="inline-flex max-w-full items-center gap-2">
      <Avatar name={user.name} color={user.avatarColor} size={avatarOnly ? 'sm' : 'xs'} />
      <span className={cn('truncate', avatarOnly && 'sr-only')}>{user.name}</span>
    </span>
  )
}
