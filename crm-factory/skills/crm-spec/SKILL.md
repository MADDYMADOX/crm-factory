---
name: crm-spec
description: The complete product spec for the one-shot CRM - entities, fields, relationships, pages, features and seed data. Read this first whenever building, extending or checking the CRM app.
---

# CRM Product Spec ("Pulse CRM")

A fully working, client-side CRM for a small B2B sales team. Every screen listed here must exist and every button must work. No placeholders, no "coming soon", no fake buttons.

## Tech stack (fixed, do not change)
- Vite + React 18 + TypeScript (strict)
- Tailwind CSS v4 via `@tailwindcss/vite` (one `@import "tailwindcss";` in `src/index.css`, no tailwind.config needed)
- `react-router-dom` v6, `zustand` with `persist` middleware (localStorage), `recharts`, `lucide-react`, `date-fns`, `clsx`
- NO shadcn CLI, NO interactive generators, NO backend. Hand-write small UI primitives.
- Drag-and-drop: native HTML5 drag events (no extra dnd library)

## Entities (TypeScript types in `src/types.ts`)
All entities have `id: string` (crypto.randomUUID), `createdAt: string` (ISO), `updatedAt: string`.

- **Company**: name, industry, website, city, size ("1-10" | "11-50" | "51-200" | "201-1000" | "1000+"), ownerId, notes
- **Contact**: firstName, lastName, email, phone, title, companyId?, ownerId, status ("Lead" | "Prospect" | "Customer" | "Churned"), source ("Website" | "Referral" | "Cold Call" | "Event" | "LinkedIn"), tags: string[], lastContactedAt?
- **Deal**: title, companyId, contactId?, value (number), stage ("Lead" | "Qualified" | "Proposal" | "Negotiation" | "Won" | "Lost"), probability (auto from stage: 10/25/50/75/100/0), expectedCloseDate, ownerId, lostReason?
- **Task**: title, dueDate, priority ("Low" | "Medium" | "High"), done: boolean, relatedType? ("contact" | "company" | "deal"), relatedId?, ownerId
- **Activity**: type ("Call" | "Email" | "Meeting" | "Note" | "StageChange" | "Created"), body, relatedType, relatedId, userId, createdAt
- **User**: name, email, role ("Admin" | "Sales Rep"), avatarColor

## Rules
- Every create, update, delete and stage change also writes an Activity automatically.
- Deleting a company asks for confirmation and unlinks (not deletes) its contacts and deals.
- Moving a deal to Won/Lost sets probability, and Lost asks for a reason.
- Pipeline value = sum of open deals (not Won/Lost); weighted value = sum(value × probability).

## Pages and routes
1. `/` **Dashboard**: KPI cards (Open pipeline value, Weighted forecast, Won this month, Win rate %, New contacts this month, Overdue tasks); charts: Revenue won per month (last 6 months, area), Deals by stage (bar), Leads by source (donut); "My tasks today" list with check-off; recent activity feed (10 items).
2. `/contacts`: searchable, filterable (status, source, owner, tag), sortable, paginated table; bulk select → bulk delete / bulk change status; create/edit in a slide-over panel; CSV export of current filtered view; CSV import (parse with a simple hand-written parser, map by header names).
3. `/contacts/:id`: profile header, info card (inline editable), linked company, deals, tasks, activity timeline, "Log activity" form (Call/Email/Meeting/Note).
4. `/companies` and `/companies/:id`: same pattern; detail shows contacts, deals, total won revenue, open pipeline.
5. `/deals`: **Kanban board** with one column per stage, drag-and-drop to change stage, column count + total value header, quick-add card per column; toggle to table view.
6. `/deals/:id`: details, stage stepper (clickable), linked contact/company, tasks, timeline.
7. `/tasks`: tabs Today / Upcoming / Overdue / Completed; create, edit, check off, delete; link to a record.
8. `/reports`: date-range filter; win rate by owner, revenue by month, pipeline by stage, lead source conversion table; CSV export per report.
9. `/settings`: manage users (add/edit/remove), current-user switcher, theme toggle, "Reset demo data", "Clear all data" (confirm).

## Global features
- Command palette (Ctrl/Cmd+K) searching contacts, companies, deals, tasks and pages, keyboard navigable.
- Global "+ New" button (contact / company / deal / task).
- Toasts for every mutation; confirm dialog for every delete.
- Empty states with icon + call to action on every list.
- Dark mode (class strategy on `<html>`), persisted.
- Current-user switcher; "Sales Rep" role sees only own records in lists (Admin sees all).
- Currency formatted with `Intl.NumberFormat` (default USD, setting allows INR); dates "12 Dec 2026".

## Seed data (`src/data/seed.ts`, loaded when store is empty)
4 users, 15 companies, 40 contacts, 30 deals spread across every stage, 25 tasks (some overdue, some today, some done), 80 activities. Spread dates over the last 6 months so every chart is populated. Realistic names, no "Test 1" / "Lorem ipsum".
