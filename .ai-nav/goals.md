# Goals & Decisions

## Current priorities

_No active sprint goals recorded. Add them here as the user shares them._

## Open todos

- [ ] Verify `app/src/components/Button.jsx`, `Input.jsx` — are they imported anywhere or dead code?
- [ ] Read `app/src/index.css` and `App.css` to document any global style overrides

## Architectural decisions

- **Single-file architecture**: entire app in App.jsx. Intentional for demo simplicity — no splitting planned unless explicitly requested.
- **No router**: `activeTab` state string drives page rendering. Changing this would be a major refactor.
- **No backend**: all data in-memory INITIAL_* constants. Adding persistence would require a significant architecture change.
- **`REPORT_TODAY` hardcoded**: line 89 of App.jsx — `'2026-05-19'`. Must be updated manually when demo date needs to advance.

## Past decisions

_None recorded yet._
