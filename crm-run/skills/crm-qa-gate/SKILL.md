---
name: crm-qa-gate
description: Final quality gate for the CRM - build checks plus a feature checklist that must all pass before the agent says it is done. Use at the end of every CRM build or change.
---

# CRM QA Gate

The build is NOT done until every box below is true. Check by reading the code paths (and running commands); fix failures, then re-check.

## Build
- [ ] `npx tsc --noEmit` passes with 0 errors
- [ ] `npm run build` passes
- [ ] No `TODO`, `FIXME`, `lorem`, `coming soon`, `alert(`, `confirm(` in `src/` (bash: `grep -rniE "todo|fixme|lorem|coming soon|alert\(|confirm\(" src`; Windows PowerShell: `Get-ChildItem src -Recurse | Select-String -Pattern "todo","fixme","lorem","coming soon","alert\(","confirm\("`)
- [ ] No unused Vite boilerplate left

## Data and persistence
- [ ] Seed data loads on first run with the counts from `crm-spec`
- [ ] Create / edit / delete works for contacts, companies, deals, tasks, users, and survives refresh
- [ ] Every mutation writes an Activity and shows a toast
- [ ] Delete always uses ConfirmDialog
- [ ] Reset demo data and Clear all data work

## Features
- [ ] Dashboard: 6 KPIs, 3 charts, today's tasks, activity feed, all computed from store
- [ ] Contacts: search, filters, sort, pagination, bulk actions, CSV export and import
- [ ] Detail pages for contact, company, deal with timelines and "Log activity"
- [ ] Deals kanban drag-and-drop changes stage, updates column totals, Lost asks reason; table view toggle
- [ ] Tasks tabs Today / Upcoming / Overdue / Completed are correct by date
- [ ] Reports respect the date range and export CSV
- [ ] Cmd/Ctrl+K palette searches all entities and navigates
- [ ] Global "+ New" creates every entity type
- [ ] Role switcher filters Sales Rep views; dark mode persists
- [ ] Every route has an empty state; unknown routes show 404

## UI
- [ ] Consistent zinc + indigo system, StatusBadge colors match spec
- [ ] Layout works at 375px and 1440px; sidebar collapses / becomes drawer
- [ ] Charts readable in dark mode
