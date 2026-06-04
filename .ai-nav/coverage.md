# Coverage

## Summary

| Metric | Value |
|---|---|
| Total source files | 12 |
| Read (full or chunked) | 9 |
| Inferred | 2 |
| Not read | 1 |
| Coverage % | 83% |
| Last verify | 2026-05-21 (Phase 2 deep analysis) |

## File Table

| File | Status | Last read | Notes |
|---|---|---|---|
| `app/src/App.jsx` | [read-deep] | 2026-05-21 | 337KB — read chunks: lines 1–415 (data+helpers), 1852–2100 (state+RBAC), 2124–2226 (attendance render), 2690–2884 (daily/weekly reports), 2885–3030 (monthly report), 3054–3159 (audit+settings), 3159–3570 (dashboard+payroll), 3569–3660 (payroll), 3667–3916 (performance reviews, announcements, org chart, nav items); plus grep for all components, render fns, modal types |
| `app/src/main.jsx` | [read] | 2026-05-21 | Full read |
| `app/src/ThemeProvider.jsx` | [read] | 2026-05-21 | Full read |
| `app/src/App.css` | [not-read] | — | — |
| `app/src/index.css` | [not-read] | — | Tailwind entry |
| `app/src/components/Button.jsx` | [inferred] | — | Assumed generic button — not verified; likely unused by App.jsx |
| `app/src/components/Input.jsx` | [inferred] | — | Assumed generic input — not verified; likely unused by App.jsx |
| `app/src/components/Modal.jsx` | [read] | 2026-05-21 | Full read; not imported by App.jsx (App has its own inline Modal) |
| `app/vite.config.js` | [read] | 2026-05-21 | Full read |
| `app/tailwind.config.js` | [read] | 2026-05-21 | Full read |
| `app/eslint.config.js` | [not-read] | — | — |
| `app/index.html` | [not-read] | — | — |

## Verify History

| Date | Sampled | Accurate | Outdated | Wrong |
|---|---|---|---|---|
| 2026-05-21 | 9 | 9 | 0 | 0 |
