# HR Demo — Claude Instructions

## Specification sync (mandatory)

`HR_DEMO_SPECIFICATION.md` is the source of truth for this project.

**After every change that adds, removes, or modifies any feature, UI behavior, business logic, modal, field, validation rule, or data model — update `HR_DEMO_SPECIFICATION.md` to reflect it before considering the task done.**

This includes:
- New or removed pages, tabs, or nav items
- New or changed modal fields, labels, or button text
- Changes to state machines or status values
- Changes to calculation formulas
- New or removed user actions or permissions
- Any change to what a role can see or do

<!-- ai-nav bootstrap -->
## AI Navigation System

This project uses `.ai-nav/` for persistent context. At the start of every session:

1. Read `.ai-nav/INDEX.md` — project orientation and nav file health
2. Read `.ai-nav/rules.md` — update protocol (when and how to update nav files)
3. For unfamiliar areas, read `.ai-nav/onboarding.md`
4. Before any refactor/rename, run `ai nav impact <target>`
5. At session end, run `ai nav close` to update changelog and goals

Key nav files:
- `.ai-nav/modules.md` — all pages, components, forms, data models
- `.ai-nav/dataflow.md` — state architecture, no backend
- `.ai-nav/functions.md` — function index
- `.ai-nav/gotchas.md` — traps (337KB App.jsx, hardcoded REPORT_TODAY, VR_ELSE sentinel)
- `.ai-nav/impact-map.md` — feature→file map, import graph
<!-- /ai-nav bootstrap -->
