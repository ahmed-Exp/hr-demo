# Gotchas

## Known constraints and traps

### App.jsx is 337KB — can't be read in one call
Read in chunks using `offset` + `limit`. Key landmarks:
- Lines 1–250: INITIAL_* data constants
- Lines 250–415: helper functions (logAudit, pushNotification, exportToCSV, etc.)
- Lines 416–1780: UI components and form components
- Lines 1781–1851: NotificationsInbox
- Lines 1852+: App component (state, useMemo, render functions)
- Lines 4079–4088: tab routing block
- Lines 3920–3955: nav items definition

### `components/Modal.jsx` is likely dead code
App.jsx defines its own `Modal` component inline (line 478). The `components/Modal.jsx` was probably created separately and may not be imported. Verify before editing either.

### `REPORT_TODAY` is hardcoded
`const REPORT_TODAY = '2026-05-19'` at line 89. All attendance data generation and "today" comparisons use this. The real `new Date()` is only used for notification timestamps and audit log timestamps.

### Leave cancellation excludes cancelled leaves from overlap detection
Commit 16d0691 — cancelled leaves must not block new requests for the same dates.

### Leave balance progress bar width includes cancelled days bug (fixed)
Commit f89d861 — cancelled leave days were being counted in the balance progress bar. Now excluded.

### Violation `VR_ELSE` is a special sentinel
`ELSE_VIOLATION_RULE_ID = 'VR_ELSE'` marks the "Else (manual penalty)" rule. The penalty days for this rule are entered manually at enforcement time, not from the rule definition. Code checks `ruleId === ELSE_VIOLATION_RULE_ID` in multiple places.

### Modal state is a single slot

`modalConfig = { isOpen, type, data }` — only one modal open at a time. Chaining modals (close → open) is done explicitly with `closeModal()` followed by `openModal()`. Never assume `openModal` stacks.

### subTab is an object, not a string

`subTab` state holds sub-tab IDs for multiple pages: `{ employee_dashboard, time_leaves, scheduling, performance, reports, performance_reviews }`. Update with spread: `setSubTab(prev => ({ ...prev, performance: 'rewards' }))`. Never replace the whole object.

### currentUser derived from usersData.find

`currentUser = usersData.find(u => u.id === currentUserId)` — not stored in its own state. Changing `usersData` (e.g., editing salary) will reactively update `currentUser` if the current user's record changed.

### Seeded PRNG for demo data
`_sr(seed)` produces deterministic "random" attendance. Changing the seed values or date range shifts all demo attendance data.
