---
name: crm-ui-system
description: Visual design system and reusable component list for the CRM so the UI looks like a polished modern SaaS product. Read before writing any page or component.
---

# CRM UI System

Target look: Linear / Attio / HubSpot. Clean, calm, dense but breathable.

## Tokens
- Font: Inter (load from Google Fonts in index.html), base 14px, `antialiased`.
- Neutral: zinc scale. Light bg `zinc-50`, surfaces `white`, borders `zinc-200`. Dark bg `zinc-950`, surfaces `zinc-900`, borders `zinc-800`.
- Accent: indigo-600 (hover indigo-700); focus ring `ring-2 ring-indigo-500/40`.
- Radius: `rounded-lg` controls, `rounded-xl` cards. Shadows: `shadow-sm` only.
- Spacing: page padding `p-6`, card padding `p-5`, gap `gap-4`/`gap-6`.
- Motion: `transition-colors duration-150`; slide-over and dialogs fade/slide 200ms.

## Status colors (use everywhere, via one `StatusBadge` map)
Lead slate · Prospect/Qualified blue · Proposal violet · Negotiation amber · Customer/Won emerald · Churned/Lost rose · High priority rose · Medium amber · Low slate. Badges: `px-2 py-0.5 text-xs font-medium rounded-full` with tinted bg + darker text, dark-mode variants.

## Layout
- `AppShell`: fixed left sidebar (w-60, collapsible to w-16 icon rail, drawer on < md) with logo, nav (Dashboard, Contacts, Companies, Deals, Tasks, Reports, Settings) with lucide icons and active state; top bar with search trigger (shows ⌘K hint), "+ New" dropdown, theme toggle, user avatar menu.
- `PageHeader`: title, subtitle/count, right-side actions.

## Components to build once in `src/components/ui/` and reuse
Button (primary/secondary/ghost/danger, sm/md, loading), Input, Textarea, Select, Checkbox, Badge/StatusBadge, Card, KpiCard (label, value, delta, icon), Avatar (initials + color), DataTable (columns config, sort, select, pagination, empty state), SlideOver, Dialog, ConfirmDialog, Toast system (context + `useToast`), Tabs, DropdownMenu, EmptyState, Skeleton, CommandPalette, Tooltip (title attr ok).

## Rules
- Every interactive element has hover, focus-visible and disabled states.
- Tables: sticky header, row hover, row click opens detail, numbers right-aligned, tabular-nums.
- Forms: labels above inputs, required asterisk, inline error text in rose-600, primary action bottom-right.
- Charts: Recharts with `ResponsiveContainer`, accent palette (indigo, violet, emerald, amber, rose, sky), muted grid, custom tooltip card matching surfaces, readable in dark mode.
- Responsive: works at 375px (tables scroll horizontally, kanban scrolls sideways) and 1440px.
- Never ship raw unstyled HTML elements, default browser buttons or alert()/confirm().
