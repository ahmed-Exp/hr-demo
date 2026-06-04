# NexusHR Core Demo — AI Nav Index

**Project:** NexusHR Core Demo  
**Description:** Single-page HR management web app with role-based access (Employee / Team Leader / HR Admin)  
**Last updated:** 2026-05-21  
**Last session note:** Initial quick scan — project fully mapped, 12 source files discovered.

---

## Quick orientation

- Single giant component: `app/src/App.jsx` (337 KB, ~4100 lines) — all pages, state, and logic live here
- Entry: `app/src/main.jsx` → `<App />` wrapped in `<ThemeProvider>`
- Routing: `activeTab` state string switches render functions (no router library)
- Data: all state initialized from `INITIAL_*` constants at top of App.jsx; no backend / API calls

---

## Nav File Health

| File | Last updated | Confidence |
|---|---|---|
| INDEX.md | 2026-05-21 | high |
| structure.md | 2026-05-21 | high |
| stack.md | 2026-05-21 | high |
| modules.md | 2026-05-21 | high |
| dataflow.md | 2026-05-21 (Phase 2) | high |
| functions.md | 2026-05-21 (Phase 2) | high |
| impact-map.md | 2026-05-21 | high |
| coverage.md | 2026-05-21 | high |
| goals.md | 2026-05-21 | — |
| onboarding.md | 2026-05-21 | high |
| gotchas.md | 2026-05-21 | — |
| changelog.md | 2026-05-21 | high |
| rules.md | 2026-05-21 | high |

---

## Key entry points

| File | Purpose |
|---|---|
| `app/src/main.jsx` | React root mount |
| `app/src/App.jsx` | Entire application (all state, all pages, all components) |
| `app/src/ThemeProvider.jsx` | Dark mode context + toggle |
| `app/index.html` | HTML shell |
| `app/vite.config.js` | Build config |
