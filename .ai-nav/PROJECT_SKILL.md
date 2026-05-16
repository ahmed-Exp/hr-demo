---
name: HR-Demo-Project
description: HR management dashboard — React + Vite, single-component app with employee, attendance, violations, leaves, rewards, shifts, calendar management
---

# HR Demo — Project Skill

## What Is This?

HR management dashboard prototype. React + Vite, single-page app. **All code in `app/src/App.jsx`** (~2000 lines, monolithic). In-memory data (no backend). Role-based UI (HR_Admin, Team_Leader, Employee).

## Stack

- **React 19** + **Vite 8** + **TailwindCSS 4**
- **lucide-react** for icons
- No TypeScript, no components extracted (yet)
- No tests, no backend API

## One-File Monolith: app/src/App.jsx

Entry point. Manages:
- 9 initial users (6 employees + 2 team leaders + 1 HR admin)
- Shifts (Standard Day, Early Bird, Weekend)
- Attendance records
- Violation rules + violations
- Leaves + rewards
- Calendar (holidays)
- All state via `useState` (no Redux/Context)

## Data Structures (all in-memory)

```
Users: { id, name, role, department, managerId, status, hireDate, baseSalary, shiftId, bankDetails }
Shifts: { id, name, clockIn, clockOut, days[], gracePeriod, isDefault }
Attendance: { id, userId, date, clockIn, clockOut, status, notes, reason }
Violations: { id, userId, ruleId, date, status, deductionDays, loggedDetails, loggedAttachment }
ViolationRules: { id, name, severity, threshold, penaltyDays }
Leaves: { id, userId, type, startDate, endDate, status, days, reason, attachment }
Rewards: { id, userId, type, category, date, status, amount, reason }
Calendar: { id, startDate, endDate, name, type }
```

No relations — all join via IDs (userId, ruleId, shiftId, managerId).

## Feature Checklist

- ✓ Employee CRUD
- ✓ Shift management
- ✓ Attendance tracking (manual clock-in/out + grace period enforcement)
- ✓ Violation tracking + penalty matrix (auto-penalties on threshold; manual override)
- ✓ Leave requests (Annual, Sick, Unpaid)
- ✓ Rewards (automated perfect-attendance; manual spot bonuses)
- ✓ Calendar (holidays, company rest)
- ✓ CSV/HTML export (all tables)
- ✓ Dashboard with pending items + summary stats
- ✓ Role-based visibility (HR admin sees all; employees see self/dependents)

## Run Locally

```bash
cd app
npm install          # if needed
npm run dev          # http://localhost:5173
npm run build        # production build
npm run lint         # ESLint check
```

## Adding Features / Fixing Bugs

**Location:** Always `app/src/App.jsx`. No separate components yet.

**State pattern:**
```jsx
const [users, setUsers] = useState(INITIAL_USERS);
const [attendence, setAttendance] = useState(INITIAL_ATTENDANCE);
// ... add new array state as needed
```

**UI pattern:** Sidebar nav → tab-specific forms/tables. Check `currentTab` state to render correct content.

**Export helper:** `exportToCSV(filename, rows)` and `exportToHTML(filename, title, rows)` already in place.

**Violation penalties:** Matrix-based auto-trigger on `enforceViolations()` — counts violations by ruleId/userId, applies penalty if threshold exceeded. Manual "Else" rule for custom penalties.

## Key Functions (grep in App.jsx)

- `exportToCSV()` — convert any array to CSV, trigger download
- `exportToHTML()` — render table as formatted HTML doc
- `addUser()`, `editUser()`, `deleteUser()` — employee CRUD
- `addAttendance()`, `editAttendance()` — clock tracking
- `enforceViolations()` — auto-penalty trigger (threshold logic)
- `addViolation()`, `editViolation()` — manual violation logging
- `addLeave()`, `approveLeave()`, `rejectLeave()` — leave workflow
- `addReward()`, `approveReward()` — reward workflow

All state handlers inline; no external action dispatchers.

## Next Steps (Refactoring)

If expanding:
1. **Extract components:** EmployeeForm, AttendanceTable, ViolationMatrix, etc.
2. **Add TypeScript:** prevents typos in data flow
3. **Move data → backend API:** replace `useState` with `useEffect` + fetch
4. **Add tests:** unit tests for penalty logic, leave approval rules
5. **Routing:** multi-page app (currently SPA with tabs)

For now: Edit `app/src/App.jsx`, test in browser (`npm run dev`), commit.

---

## Useful Patterns

**Finding a section:** `grep -n "const \[currentTab\]"` or `grep -n "function addUser"` in App.jsx.

**State updates:** Always `setState(prev => ({ ...prev, newKey: newVal }))` pattern, or direct `setArray([...array, newItem])` for lists.

**Conditional render:** `{ currentTab === 'Employees' && <EmployeePanel /> }` throughout.

**Export trigger:** CSV/HTML export funcs already bound; call `exportToCSV('employees.csv', users)` from button onClick.

**Validation:** Minimal — mostly form field checks before setState. Add more as needed.

## Caveats

- **No persistence:** page refresh loses all changes
- **Single-user mode:** no real login, UI faked by role buttons
- **No error handling:** forms assume valid input
- **Hardcoded data:** `INITIAL_*` arrays at top of App.jsx
- **Performance:** large employee lists (1000+) will lag (no virtualization); consider if scaling

