# Runtime Protocol

This file tells every future Claude session how to use `.ai-nav/`. Read it once per session before starting work.

## Session startup

1. Read `INDEX.md` — orientation and nav health.
2. Check nav file health dates. If any Layer 2/3 file is older than ~2 weeks of active development, treat as potentially stale.
3. Read `onboarding.md` if the task is in an unfamiliar area.
4. Run `ai nav impact <target>` before any rename, move, or refactor of a shared function/file.

## Per-event update checklist

| Event | Files to update |
|---|---|
| New page / tab added | `modules.md` (pages table), `impact-map.md` (feature map), `onboarding.md` (entry path), `INDEX.md` (health) |
| New component or form added | `modules.md` (components table) |
| New data model / INITIAL_* added | `modules.md` (shared types), `dataflow.md` (state variables) |
| New utility function added | `functions.md` (search index) |
| New import added | `impact-map.md` (file dependencies) |
| Bug fixed or gotcha discovered | `gotchas.md` |
| Architectural decision made | `goals.md` (past decisions) + `onboarding.md` if affects entry paths |
| Session ends | `changelog.md` (prepend entry), `INDEX.md` (last updated + last session note), `goals.md` (check off completed items) |

## Updating nav files

- Mark `[read]` in `coverage.md` when you open a source file.
- Mark `[inferred]` for anything you describe without reading the source.
- Mark `[needs-verify]` for entries you suspect are stale.
- Never log env variable values — keys only in `stack.md`.
- Never put implementation code in nav files.

## Changelog format

```
## [YYYY-MM-DD] Session: <one-line summary>
- file.md: what changed and why (one line per nav file touched)
```

## Changelog rollover

Keep last 15 detailed entries in `changelog.md`. When entry 16 is added, move entry 16+ to `changelog-archive.md` (create lazily). Add a monthly digest line in `changelog.md` for each archived month: `## [YYYY-MM] Monthly digest: N sessions, key changes summary`.

## Confidence levels

- **high**: file was read directly this session or recently verified
- **medium**: file was read but some sections were inferred
- **low**: entirely inferred, not verified against source
- **stale**: last read was long ago, likely outdated

## Special notes for this project

- `App.jsx` is 337KB. Read in chunks with `offset` + `limit`. See `gotchas.md` for line landmarks.
- `REPORT_TODAY` at App.jsx:89 controls the "today" for attendance — it's hardcoded, not `new Date()`.
- `HR_DEMO_SPECIFICATION.md` is the source of truth for features. Must be updated after every feature change.
- All state is in-memory. No backend. No API calls.
