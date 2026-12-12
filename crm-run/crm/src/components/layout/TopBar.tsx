import { Menu, Moon, Plus, Search, Settings, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useActions } from '../../hooks/useActions'
import { cn } from '../../lib/cn'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { useUi } from '../../store/useUi'
import { Avatar } from '../ui/Avatar'
import { Button, IconButton } from '../ui/Button'
import { DropdownMenu } from '../ui/DropdownMenu'
import { focusRing, muted } from '../ui/styles'
import { CREATE_ITEMS } from './nav'

const isMac = /mac|iphone|ipad/i.test(navigator.userAgent)

export function TopBar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate()
  const user = useCurrentUser()
  const users = useCrm((s) => s.users)
  const theme = useCrm((s) => s.theme)
  const setTheme = useCrm((s) => s.setTheme)
  const openPanel = useUi((s) => s.openPanel)
  const { switchUser } = useActions()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-zinc-200 bg-white px-4 sm:gap-3 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900">
      <IconButton icon={Menu} label="Open navigation" className="-ml-2 md:hidden" onClick={onMenu} />
      <button
        type="button"
        onClick={() => useUi.setState({ paletteOpen: true })}
        className={cn(
          'flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left transition-colors duration-150 sm:max-w-sm',
          'hover:border-zinc-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-600 dark:hover:bg-zinc-950',
          focusRing,
          muted,
        )}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate">Search</span>
        <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 font-sans text-[11px] sm:inline dark:border-zinc-700 dark:bg-zinc-900">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <DropdownMenu
          label="Create a record"
          className="w-44"
          trigger={(props) => (
            <Button variant="primary" icon={Plus} aria-label="New record" className="max-sm:w-9 max-sm:px-0" {...props}>
              <span className="max-sm:hidden">New</span>
            </Button>
          )}
          groups={[
            {
              items: CREATE_ITEMS.map(({ kind, label, icon }) => ({ label, icon, onSelect: () => openPanel({ kind }) })),
            },
          ]}
        />
        <IconButton
          size="md"
          icon={theme === 'dark' ? Sun : Moon}
          label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        />
        <DropdownMenu
          label="Account"
          className="w-64"
          trigger={(props) => (
            <button
              type="button"
              aria-label={`Account menu for ${user.name}`}
              className={cn('flex rounded-full border border-transparent', focusRing)}
              {...props}
            >
              <Avatar name={user.name} color={user.avatarColor} size="md" />
            </button>
          )}
          header={
            <div className="px-2.5 py-2">
              <p className="truncate font-medium">{user.name}</p>
              <p className={cn('truncate text-xs', muted)}>{user.email}</p>
            </div>
          }
          groups={[
            {
              heading: 'View as',
              items: users.map((u) => ({
                key: u.id,
                label: u.name,
                description: u.role,
                leading: <Avatar name={u.name} color={u.avatarColor} />,
                checked: u.id === user.id,
                onSelect: () => {
                  if (u.id !== user.id) switchUser(u.id)
                },
              })),
            },
            { items: [{ label: 'Settings', icon: Settings, onSelect: () => navigate('/settings') }] },
          ]}
        />
      </div>
    </header>
  )
}
