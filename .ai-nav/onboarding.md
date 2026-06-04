# Onboarding

## Entry paths by task type

### "I need to add a new feature/page"
1. Read `App.jsx` around line 4079–4088 to see how tabs are rendered
2. Add a new `renderMyFeature()` function inside the App component
3. Add tab to the nav items array (around line 3920–3950)
4. Add `{activeTab === 'my_tab' && renderMyFeature()}` to the render block
5. Update `HR_DEMO_SPECIFICATION.md` per CLAUDE.md rules

### "I need to add a new form/modal"
1. Find a similar existing form (e.g., `AddBonusForm` at line 1089) for reference pattern
2. Define as a `const MyForm = ({ ...props }) => { ... }` at top level before the `App` component
3. Open it via `setModal({ type: 'my_form', data: ... })` pattern (check how existing modals are opened)
4. Handle it in the modal switch block inside `App`

### "I need to add a new data entity"
1. Add `INITIAL_MY_ENTITY` constant at top of App.jsx
2. Add `const [myEntities, setMyEntities] = useState(INITIAL_MY_ENTITY)` in App component
3. Pass state + setter to relevant render functions
4. Add to `logAudit` calls where mutations happen
5. Add to payroll calculations if it affects salary

### "I need to change business logic for leaves/violations"
- Leave status flow: `Pending_Manager → Approved/Rejected → (Cancelled)` — see renderLeavesContent
- Violation status flow: `Open → Under_Review → Penalized/Excused` — see renderViolationsContent
- Leave balance: calculated via useMemo from `leaves` state — search for `leaveBalance` or `annualUsed`

### "I need to update what a role can see"
- Search for `currentUser.role` or `currentUser?.role` in App.jsx
- Role values: `'Employee'`, `'Team_Leader'`, `'HR_Admin'`
- Payroll/audit/settings gated by: `currentUser?.role !== 'HR_Admin'` check at line ~1904

### "I need to understand the attendance data"
- See `INITIAL_ATTENDANCE` IIFE at line 128 — generated from `2026-04-01` to `REPORT_TODAY`
- `REPORT_TODAY = '2026-05-19'` (hardcoded at line 89)
- Override specific records via the `overrides` object inside the IIFE

## What NOT to touch without understanding

- **The `INITIAL_ATTENDANCE` IIFE** — the seeded PRNG (`_sr`) produces deterministic data; changing seed values will shift all demo data
- **`ELSE_VIOLATION_RULE_ID = 'VR_ELSE'`** — hardcoded sentinel value; changing it breaks the manual penalty path
- **`logAudit` and `pushNotification`** — called in many places; changing signatures requires updating all call sites
- **`HR_DEMO_SPECIFICATION.md`** — must be updated after every feature change (CLAUDE.md requirement)

## Architectural decisions

- Single-file monolith by design (demo app)
- No router — `activeTab` state only
- No backend — all data in-memory
- `REPORT_TODAY` must be manually advanced in source
