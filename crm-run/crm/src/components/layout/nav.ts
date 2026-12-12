import {
  Building2,
  ChartColumn,
  CircleCheckBig,
  Handshake,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { RelatedType } from '../../types'

export const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/contacts', label: 'Contacts', icon: Users },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/deals', label: 'Deals', icon: Handshake },
  { to: '/tasks', label: 'Tasks', icon: CircleCheckBig },
  { to: '/reports', label: 'Reports', icon: ChartColumn },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export const CREATE_ITEMS: { kind: RelatedType | 'task'; label: string; icon: LucideIcon }[] = [
  { kind: 'contact', label: 'Contact', icon: Users },
  { kind: 'company', label: 'Company', icon: Building2 },
  { kind: 'deal', label: 'Deal', icon: Handshake },
  { kind: 'task', label: 'Task', icon: CircleCheckBig },
]
