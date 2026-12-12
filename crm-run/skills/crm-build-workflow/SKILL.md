---
name: crm-build-workflow
description: Exact step-by-step order to one-shot the CRM without stalling - scaffold, install, types, store, UI kit, pages, wiring, verification. Follow this whenever asked to build the CRM.
---

# CRM One-Shot Build Workflow

Work autonomously. Never ask the user questions; make the sensible choice and note it in README. Use non-interactive commands only.

## Step 1: Scaffold (non-interactive)
```bash
npm create vite@latest crm -- --template react-ts
cd crm
npm install
npm install react-router-dom zustand recharts lucide-react date-fns clsx
npm install -D tailwindcss @tailwindcss/vite
```
Add `tailwindcss()` to `vite.config.ts` plugins. Replace `src/index.css` with `@import "tailwindcss";` plus `@custom-variant dark (&:where(.dark, .dark *));` and base styles. Delete Vite boilerplate (App.css, logos, counter).

## Step 2: Foundations (in this order)
1. `src/types.ts`: all entity types from the `crm-spec` skill.
2. `src/lib/`: `format.ts` (currency, date, relative time), `csv.ts` (export + import parser), `id.ts`, `cn.ts`.
3. `src/data/seed.ts`: deterministic seed generator matching the spec counts.
4. `src/store/useCrm.ts`: one zustand store with `persist`; CRUD actions per entity that also append Activities; selectors for KPIs; `resetDemo()`, `clearAll()`.
5. `src/components/ui/*`: the full component list from the `crm-ui-system` skill.
6. `src/components/layout/AppShell.tsx` + router in `App.tsx` with all routes and a 404 page.

## Step 3: Pages
Build in this order, each complete before moving on: Dashboard → Contacts list + detail → Companies list + detail → Deals kanban + table + detail → Tasks → Reports → Settings → Command palette + global "+ New".

## Step 4: Wire cross-entity flows
- Create deal from contact/company pages pre-fills links.
- Kanban drop → store update → activity → toast → dashboard KPIs update.
- Role switch filters lists; theme persists; reset demo data works.

## Step 5: Verify (mandatory, loop until clean)
```bash
npx tsc --noEmit
npm run build
```
Fix every error and re-run until both pass with zero errors. Then run the `crm-qa-gate` skill checklist and fix anything failing.

## Step 6: Finish
Write `README.md` (features, how to run: `npm install && npm run dev`, tech stack, decisions made). Report a short summary of what was built.

## Anti-stall rules
- Don't install packages not listed here. Don't use shadcn CLI or any prompt-driven generator.
- Write complete files, never `// TODO` or `...rest of code`.
- If a file gets long, split into components instead of truncating.
- If a step fails twice, choose a simpler implementation and move on.
