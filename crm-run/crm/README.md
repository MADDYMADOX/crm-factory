# Pulse CRM

A complete sales CRM that runs in the browser: contacts, companies, a deal pipeline, tasks, activity history and reports. There is no server. Data is saved in the browser's local storage.

## Run it

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. Demo data loads on the first visit.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npx tsc --noEmit` | Type-check only |
| `npm run lint` | Run oxlint (advisory) |

## Features

- **Dashboard**: 6 KPIs, 3 charts, today's tasks and recent activity, all computed from live data
- **Contacts**: search, filters, sorting, pagination, bulk status change and delete, CSV import and export
- **Companies**: list, plus a detail page with linked contacts, deals and timeline
- **Deals**: drag-and-drop board with column totals, quick add, table view, stage stepper and a required reason for lost deals
- **Tasks**: Today, Upcoming, Overdue and Completed tabs
- **Reports**: four reports over any date range, each with CSV export
- **Settings**: switch user, manage the team, theme, currency, reset or clear data
- **Everywhere**: `Ctrl/Cmd + K` search, "+ New" menu, inline editing on detail pages, dark mode, mobile layout

## Roles

Switch user in Settings. Admins see every record. Sales Reps see only the records they own and cannot reassign owners or use the team and data controls. This is a demo of role-based views, not a security boundary, because all data is already in the browser.

## Stack

React 18, TypeScript (strict), Vite, Tailwind CSS v4, React Router 6, Zustand, Recharts, lucide-react, date-fns and clsx.

```
src/
  components/   ui (design system), layout, forms, crm, charts
  data/         demo data
  hooks/        actions, filters, forms, formatting
  lib/          formatting, validation, CSV, pipeline stages
  pages/        one file per route
  store/        data store, history, selectors, UI state
```

## Decisions

Choices made where the spec was silent.

**Data**
- Deals store an optional `closedAt`, so revenue is reported in the month a deal was actually closed. Reopening a deal clears it.
- Activities store the name of the record they describe, so history still reads correctly after a delete. They can also refer to tasks and users.
- Creates, edits and deletes are logged automatically. Edits and deletes appear as system notes. History keeps the latest 2,000 entries.
- Deleting a company or contact keeps the linked records and removes the link.
- Removing a user reassigns their records to someone else. The last admin, and the user you are viewing as, cannot be removed.
- "Clear all data" keeps the team and settings and does not reload demo data. "Reset demo data" restores the original set. Neither writes an activity, since both replace the history.
- Demo dates are relative to the first run, so there is always work due today. Demo emails use the reserved `.example` domain.

**Behaviour**
- The weighted forecast counts open deals only.
- Reports use the close date for revenue and win rate, and the created date for pipeline and lead sources.
- Changing currency relabels amounts. It does not convert them.
- Sales Rep filtering covers lists, dashboard, reports and search. Detail pages still open from a direct link.
- CSV import skips rows with an invalid or already used email, and creates companies that do not exist yet.
- Board cards also have a stage menu, for touch and keyboard users.
- The theme follows the system setting until you choose one.

**Dependencies**
- React 18 and React Router 6 are pinned because the spec names them. `npm audit` reports open advisories against React Router 6 that are only fixed in version 7. They cover server rendering, redirects to untrusted URLs, and slow matching of specially crafted URLs. This app has no server rendering and never redirects to a URL from user input, and a crafted URL could only slow down the tab that opened it. Upgrade to version 7 before adding a server.
