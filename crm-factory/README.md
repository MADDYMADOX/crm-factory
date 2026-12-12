# CRM Factory: reviewed pieces that one-shot a CRM

```
crm-factory/
  agent/AGENTS.md            system prompt for the agent
  agent/crm-factory.yaml     agent definition (draft schema)
  skills/crm-spec/           WHAT to build (entities, pages, features, seed data)
  skills/crm-ui-system/      HOW it looks (tokens, components, layout rules)
  skills/crm-build-workflow/ ORDER and exact commands, anti-stall rules
  skills/crm-qa-gate/        definition of done (tsc + build + feature checklist)
  prompts/build-crm.md       the one-shot trigger prompt
```

## Run the loop (Observal CLI)
Check exact flags with `observal --help`; the starter pack's commands win if they differ.

```bash
# 1. Connect
observal auth login
observal doctor --patch            # detects Claude Code/Cursor/Codex, installs trace hooks

# 2. Submit every piece to the registry (each goes to review)
observal registry skill submit --from-file skills/crm-spec/SKILL.md
observal registry skill submit --from-file skills/crm-ui-system/SKILL.md
observal registry skill submit --from-file skills/crm-build-workflow/SKILL.md
observal registry skill submit --from-file skills/crm-qa-gate/SKILL.md
observal registry prompt submit --from-file prompts/build-crm.md

# 3. Approve them in the Flux review UI, then compose the agent
observal agent init                # or: observal agent create (interactive)
#    -> paste agent/AGENTS.md as the prompt, attach the 4 skills + build-crm prompt

# 4. Install into your coding agent in an EMPTY folder and run
mkdir crm-run && cd crm-run
observal agent pull crm-factory --ide claude-code --dir .
#    then send the build-crm prompt text to the agent

# 5. Iterate from the trace
observal ops traces --agent crm-factory --limit 5
```

## Tuning from traces
- Agent stalled on a question → add the case to "Anti-stall rules" in crm-build-workflow.
- Build errors it couldn't fix → simplify the spec piece (e.g. drop CSV import) rather than adding more rules.
- UI looked generic → tighten crm-ui-system with a concrete example for that component.
