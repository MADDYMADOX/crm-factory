import { Building2, CircleCheckBig, Handshake, Plus } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMoney } from '../../hooks/useMoney'
import { formatDate } from '../../lib/format'
import { contactName } from '../../store/history'
import { taskTab, useScoped } from '../../store/selectors'
import { useUi } from '../../store/useUi'
import { Avatar } from '../ui/Avatar'
import { CommandPalette, type Command } from '../ui/CommandPalette'
import { CREATE_ITEMS, NAV } from './nav'

const closePalette = () => useUi.setState({ paletteOpen: false })

/** Ctrl/Cmd+K search over everything the current user can see. */
export function GlobalPalette() {
  const open = useUi((s) => s.paletteOpen)
  const openPanel = useUi((s) => s.openPanel)
  const data = useScoped()
  const navigate = useNavigate()
  const { money } = useMoney()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        useUi.setState((s) => ({ paletteOpen: !s.paletteOpen }))
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const commands = useMemo((): Command[] => {
    const companyName = new Map(data.companies.map((c) => [c.id, c.name]))
    const companyOf = (id?: string) => (id ? companyName.get(id) : undefined)
    return [
      ...NAV.map(({ to, label, icon: Icon }) => ({
        id: `page-${label}`,
        group: 'Pages',
        label,
        icon: <Icon className="size-4" aria-hidden />,
        pinned: true,
        run: () => navigate(to),
      })),
      ...data.contacts.map((c) => ({
        id: c.id,
        group: 'Contacts',
        label: contactName(c),
        detail: companyOf(c.companyId) ?? c.email,
        keywords: `${c.email} ${c.title} ${c.phone} ${c.tags.join(' ')}`,
        icon: <Avatar name={contactName(c)} />,
        run: () => navigate(`/contacts/${c.id}`),
      })),
      ...data.companies.map((c) => ({
        id: c.id,
        group: 'Companies',
        label: c.name,
        detail: c.industry,
        keywords: `${c.city} ${c.website}`,
        icon: <Building2 className="size-4" aria-hidden />,
        run: () => navigate(`/companies/${c.id}`),
      })),
      ...data.deals.map((d) => ({
        id: d.id,
        group: 'Deals',
        label: d.title,
        detail: `${d.stage}, ${money(d.value)}`,
        keywords: companyOf(d.companyId),
        icon: <Handshake className="size-4" aria-hidden />,
        run: () => navigate(`/deals/${d.id}`),
      })),
      ...data.tasks.map((t) => ({
        id: t.id,
        group: 'Tasks',
        label: t.title,
        detail: t.done ? 'Completed' : `Due ${formatDate(t.dueDate)}`,
        keywords: t.priority,
        icon: <CircleCheckBig className="size-4" aria-hidden />,
        run: () => {
          navigate(`/tasks?tab=${taskTab(t)}`)
          openPanel({ kind: 'task', id: t.id })
        },
      })),
      ...CREATE_ITEMS.map(({ kind, label }) => ({
        id: `create-${kind}`,
        group: 'Create',
        label: `New ${label.toLowerCase()}`,
        keywords: 'add create',
        icon: <Plus className="size-4" aria-hidden />,
        pinned: true,
        run: () => openPanel({ kind }),
      })),
    ]
  }, [data, money, navigate, openPanel])

  return <CommandPalette open={open} onClose={closePalette} commands={commands} />
}
