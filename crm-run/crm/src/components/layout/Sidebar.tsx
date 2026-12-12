import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useOverlay, usePresence } from '../../hooks/useOverlay'
import { cn } from '../../lib/cn'
import { taskTab, useScoped } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { IconButton } from '../ui/Button'
import { surface } from '../ui/styles'
import { NAV } from './nav'

const Logo = ({ collapsed }: { collapsed: boolean }) => (
  <span className="flex items-center gap-2.5 overflow-hidden">
    <img src="/favicon.svg" alt="" className="size-8 shrink-0" />
    <span className={cn('text-base font-semibold tracking-tight whitespace-nowrap', collapsed && 'sr-only')}>
      Pulse CRM
    </span>
  </span>
)

function NavItems({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { tasks } = useScoped()
  const overdue = tasks.filter((t) => taskTab(t) === 'overdue').length
  return (
    <nav aria-label="Main" className="relative flex-1 space-y-0.5 overflow-y-auto p-3">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            cn(
              'relative flex h-9 items-center gap-3 rounded-lg font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/40',
              collapsed ? 'justify-center' : 'px-3',
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100',
            )
          }
        >
          <Icon className="size-4.5 shrink-0" aria-hidden />
          <span className={collapsed ? 'sr-only' : 'flex-1'}>{label}</span>
          {to === '/tasks' && overdue > 0 && (
            <span
              title={`${overdue} overdue`}
              className={cn(
                'rounded-full bg-rose-100 text-[11px] font-medium text-rose-700 tabular-nums dark:bg-rose-400/15 dark:text-rose-300',
                collapsed ? 'absolute top-0 right-0 px-1' : 'px-1.5 py-px',
              )}
            >
              {overdue}
              <span className="sr-only"> overdue</span>
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export function Sidebar() {
  const collapsed = useCrm((s) => s.sidebarCollapsed)
  const toggle = useCrm((s) => s.toggleSidebar)
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r transition-[width] duration-200 md:flex',
        'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <div
        className={cn(
          'flex h-14 items-center border-b border-zinc-200 dark:border-zinc-800',
          collapsed ? 'justify-center' : 'px-4',
        )}
      >
        <Logo collapsed={collapsed} />
      </div>
      <NavItems collapsed={collapsed} />
      <div
        className={cn('flex border-t border-zinc-200 p-3 dark:border-zinc-800', collapsed ? 'justify-center' : 'justify-end')}
      >
        <IconButton
          icon={collapsed ? PanelLeftOpen : PanelLeftClose}
          label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={toggle}
        />
      </div>
    </aside>
  )
}

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const mounted = usePresence(open)
  useOverlay(open, ref, onClose)
  if (!mounted) return null
  return (
    <div className="fixed inset-0 z-50 overflow-hidden md:hidden">
      <div
        aria-hidden
        onClick={onClose}
        className={cn('absolute inset-0 bg-zinc-950/40 dark:bg-black/60', open ? 'animate-fade-in' : 'animate-fade-out')}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className={cn(
          'absolute inset-y-0 left-0 flex w-64 flex-col border-r',
          surface,
          open ? 'animate-slide-in-left' : 'animate-slide-out-left',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Logo collapsed={false} />
          <IconButton icon={X} label="Close navigation" onClick={onClose} />
        </div>
        <NavItems collapsed={false} onNavigate={onClose} />
      </div>
    </div>
  )
}
