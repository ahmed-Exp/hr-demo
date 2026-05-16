# HR Demo App — Project Map

## Project Identity

**Name:** HR Demo (HR Management Dashboard)  
**Type:** Single-page frontend app (demo/prototype)  
**Stack:** React 19 + Vite + TailwindCSS  
**Key Dependencies:** lucide-react (icons)  
**Description:** Interactive HR management dashboard featuring employee records, attendance tracking, leave management, violation/penalty enforcement, and rewards system. All data in-memory (no backend). Includes CSV/HTML export.

---

## Directory Structure

```
app/                          ← Main React app
├── src/
│   ├── App.jsx              ← ENTRY: single monolithic component with full HR logic
│   ├── main.jsx             ← React mount point
│   ├── App.css              ← tailwind + custom styles
│   ├── index.css            ← global styles
│   ├── assets/              ← images (hero.png, react.svg, vite.svg)
├── public/
│   ├── favicon.svg
│   ├── icons.svg            ← icon sprite
├── index.html               ← HTML entry point
├── vite.config.js           ← Vite build config
├── eslint.config.js         ← ESLint rules
├── package.json             ← dependencies + scripts
├── README.md                ← boilerplate Vite docs

.agents/
└── skills/frontend-design/  ← unused AI skill (LICENSE + SKILL.md)

code.txt                      ← export of App.jsx code (reference only)
```

---

## Key Files Quick Reference

| Want | File |
|------|------|
| All HR logic | `app/src/App.jsx` (2000+ lines, monolithic) |
| Styles | `app/src/App.css` |
| Dev server config | `app/vite.config.js` |
| Build/lint/preview scripts | `app/package.json` |

---

## Data Model (In-Memory)

### Users (Employees + Managers + HR)
- Roles: `Employee`, `Team_Leader`, `HR_Admin`
- Fields: id, name, role, department, managerId, status, hireDate, baseSalary, shiftId, bankDetails
- Initial: 9 users (6 employees + 2 team leaders + 1 HR admin)

### Shifts
- Fields: id, name, clockIn, clockOut, days (Mon–Sun), gracePeriod (minutes), isDefault
- Initial: 3 shifts (Standard Day, Early Bird, Weekend)

### Attendance
- Fields: id, userId, date, clockIn, clockOut, status (On Time | Late | Absent), notes, reason
- Tracked per employee per day

### Calendar
- Public holidays + company rest days (e.g., New Year, Winter Break)

### Violation Rules
- Fields: id, name, severity (Minor | Major | Manual), threshold (count before penalty), penaltyDays
- Initial: 4 rules (Late Check-in, Unauthorized Absence, Dress Code, Else/manual)

### Violations
- Fields: id, userId, ruleId, date, status (Open | Penalized), deductionDays, loggedDetails, loggedAttachment
- Linked to users + violation rules

### Leaves
- Fields: id, userId, type (Annual | Sick | etc.), startDate, endDate, status (Pending_Manager | Approved | etc.), days, reason, attachment

### Rewards
- Fields: id, userId, type, category (Automated | Manual Nominated), date, status (Awarded | Pending_HR | etc.), amount, reason

---

## Data Flow & Feature Areas

### 1. **Dashboard / Org View**
- Lists all employees with quick stats
- Shows pending items (violations, leave requests, rewards)
- Role-based UI visibility (HR_Admin sees all; Employee sees self + dependents)

### 2. **Employee Management**
- Add, edit, delete employees
- Manage roles, departments, assigned shifts, bank details

### 3. **Attendance Tracking**
- Manual clock-in/out entry per day
- Grace period enforcement (e.g., 15 min for standard shifts)
- Auto-status (On Time | Late | Absent) based on clock times vs. shift

### 4. **Violations & Penalties**
- Rules trigger auto-penalties when threshold exceeded (e.g., 3 late clock-ins → 0.5-day penalty)
- Manual override for "Else" rule (custom penalty)
- Attachment support (PDFs, images)

### 5. **Leave Management**
- Request, approve, reject leave (Annual, Sick, Unpaid, etc.)
- Tracks days used; linked to calendar holidays

### 6. **Rewards & Bonuses**
- Automated: perfect attendance bonuses (policy-based)
- Manual: spot bonuses (HR nominated, needs approval)

### 7. **Export**
- CSV export: any table (employees, attendance, violations, etc.)
- HTML export: formatted reports with summary stats

### 8. **Shift Management**
- Define working hours, grace periods, assigned days
- Default shift for new employees

---

## Environment & Config

No environment variables or external config. All data hardcoded in App.jsx:
- `INITIAL_USERS`, `INITIAL_SHIFTS`, `INITIAL_CALENDAR`, `INITIAL_VIOLATION_RULES`, `INITIAL_VIOLATIONS`, `INITIAL_ATTENDANCE`, `INITIAL_LEAVES`, `INITIAL_REWARDS`

State management: React `useState` within App component (monolithic).

---

## Testing

No test files. Manual browser testing required.

**Run dev server:**
```bash
cd app
npm run dev
```
Opens http://localhost:5173 (default Vite port).

**Build for production:**
```bash
cd app
npm run build
```

**Lint:**
```bash
cd app
npm run lint
```

---

## UI Navigation

**Sidebar tabs** (left panel):
- Dashboard
- Employees
- Attendance
- Violations
- Leaves
- Rewards
- Shifts
- Calendar
- Settings

**Main panel:** context-specific forms, tables, action buttons.

---

## Important Notes

- **Monolithic**: All 2000+ lines in App.jsx (no components split out yet)
- **In-memory only**: no persistence, no backend API
- **No TypeScript**: pure JSX
- **TailwindCSS**: utility-first, responsive layout
- **Icons**: Lucide React for all UI icons
