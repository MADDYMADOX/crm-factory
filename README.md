# CRM Factory

**A reusable AI agent that one-shots a complete, production-quality CRM from a single prompt, with zero follow-up questions.**

CRM Factory packages everything a coding agent (Claude Code, Cursor, Codex) needs to build a full CRM in one go: a system prompt, four focused skills, and a trigger prompt. The pieces are published to the [Observal](https://flux.observal.io) registry, where they are reviewed, composed into an agent, and traced on every run.

This repo contains both the **factory** (the agent and its skills) and the **output** of a real run: **Pulse CRM**, a working React + TypeScript app built by the agent from one prompt.

---

## What's inside

```
crm-factory/          The agent: prompt, skills and Observal publishing script
  agent/
    AGENTS.md           System prompt for the agent
    crm-factory.yaml    Observal agent definition
  skills/
    crm-spec/           WHAT to build: entities, pages, features, seed data
    crm-ui-system/      HOW it looks: tokens, components, layout rules
    crm-build-workflow/ ORDER and exact commands, anti-stall rules
    crm-qa-gate/        Definition of done: tsc + build + feature checklist
  prompts/build-crm.md  The one-shot trigger prompt
  publish-to-observal.ps1

crm-run/              A ready-to-run workspace for the agent
  CLAUDE.md, AGENTS.md  Agent rules (Claude Code / Cursor / Codex)
  skills/               Same four skills, read locally
  ONE-SHOT-PROMPT.txt   Paste this into the agent
  crm/                  Pulse CRM: the app the agent built

crm-run-observal/     Empty folder for an Observal-installed agent run
```

## Pulse CRM (the result)

A complete sales CRM that runs entirely in the browser, with data saved to local storage.

- **Dashboard** with 6 KPIs, 3 charts, today's tasks and recent activity
- **Contacts** with search, filters, sorting, pagination, bulk actions, CSV import and export
- **Companies** with detail pages showing linked contacts, deals and timeline
- **Deals** drag-and-drop pipeline board, table view, stage stepper and lost-reason capture
- **Tasks** grouped into Today, Upcoming, Overdue and Completed
- **Reports** over any date range, each exportable to CSV
- **Settings** for users and roles (Admin / Sales Rep), theme, currency and data reset
- `Ctrl/Cmd + K` command palette, inline editing, dark mode and mobile layout

**Stack:** React 18, TypeScript (strict), Vite, Tailwind CSS v4, React Router 6, Zustand, Recharts, lucide-react, date-fns.

### Run it

Requires Node.js 20.19 or newer.

```bash
cd crm-run/crm
npm install
npm run dev
```

Open http://localhost:5173. Demo data loads on the first visit. See [`crm-run/crm/README.md`](crm-run/crm/README.md) for all commands and the design decisions the agent recorded.

## Reproduce the one-shot build

### Fastest (no Observal needed)

1. Copy `crm-run/` to a new location and delete its `crm/` folder.
2. Open a terminal there and start your coding agent (for example `claude`).
3. Paste the contents of `ONE-SHOT-PROMPT.txt` and let it run without interrupting.
4. When it finishes: `cd crm && npm run dev`.

The agent reads `CLAUDE.md` (or `AGENTS.md` for Cursor/Codex), which points it to the four skills.

### Through Observal (registry + traces)

```powershell
cd crm-factory
powershell -ExecutionPolicy Bypass -File .\publish-to-observal.ps1
```

This signs you in, enables trace hooks, and submits the four skills and the prompt for review. Then approve them on flux.observal.io, create the agent with `observal agent create`, pull it into `crm-run-observal/`, and run the same one-shot prompt there. Inspect runs with:

```bash
observal ops traces --agent crm-factory --limit 5
```

Full CLI walkthrough and tuning tips: [`crm-factory/README.md`](crm-factory/README.md).

## How the skills work together

| Skill | Role |
| --- | --- |
| `crm-spec` | Defines the product: data model, every page, every feature, and realistic seed data |
| `crm-ui-system` | Defines the look: design tokens, component rules and layout so the UI never looks generic |
| `crm-build-workflow` | Fixes the build order and exact non-interactive commands, with anti-stall rules so the agent never waits on a question |
| `crm-qa-gate` | The definition of done: `tsc --noEmit` and `npm run build` must pass, and every feature box must be checked |

Splitting *what*, *how it looks*, *in what order* and *when it's done* into separate skills keeps each one small, reviewable and easy to tune from traces.
