# NexusHR Core Demo — Full Product Specification
> Developer handoff document. All functionality, data models, UI, and business logic.

---

## 1. Overview

**NexusHR Core Demo** is a single-page HR management web app. It covers the full HR workflow: attendance tracking, leave management, disciplinary violations, rewards/bonuses, payroll pre-processing, and performance review cycles — across three role tiers.

**Key characteristics:**
- Role-based access control (3 roles: Employee, Team Leader, HR Admin)
- Dark mode support
- Fully responsive to viewport

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 (hooks only — `useState`, `useMemo`, `useEffect`) |
| Build tool | Vite |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"`) |
| Icons | Lucide React |
| Font (body) | Plus Jakarta Sans |
| Font (data/IDs) | JetBrains Mono / Fira Code (monospace) |
| Dark mode | CSS custom properties + `html.dark` class toggle |
| Routing | Single `activeTab` state drives page rendering (no router library) |

**Design tokens (CSS variables):**

```
Light: --bg-primary #ffffff, --bg-secondary #f1f3f8, --accent #5b5bd6
Dark:  --bg-primary #141924, --bg-secondary #0d1017, --sidebar-bg #0a0c12
```

Accent color: **Indigo #5b5bd6** throughout.

---

## 3. Data Models

### 3.1 User

**Fields:** `id, name, role, department, managerId, status, hireDate, baseSalary, shiftId, jobTitle, bankDetails`

- `role`: one of `Employee`, `Team_Leader`, `HR_Admin`
- `managerId`: references another user's `id` (null for HR Admin)
- `shiftId`: references a shift template; falls back to the default shift if unset
- `jobTitle`: free-text string (e.g. `"Frontend Engineer"`, `"Marketing Manager"`); used to auto-match employees to review templates when a cycle activates
- `bankDetails`: `null` by default; set via the Edit Bank Details modal (see Section 7.17)
- `status`: `Active` | `Inactive`

### 3.2 Shift

**Fields:** `id, name, type, clockIn, clockOut, days, gracePeriod, isDefault`

- `type`: `"fixed"` | `"free"` — free-schedule shifts have no set clock-in/clock-out time; employees still clock in and out, but no Late detection applies (no grace period enforcement)
- `clockIn` / `clockOut`: stored as `"HH:MM AM/PM"` strings (e.g., `"09:00 AM"`); used only for fixed shifts
- `days`: array of day abbreviations, e.g. `['Mon', 'Tue', 'Wed', 'Thu', 'Fri']`
- `gracePeriod`: integer, minutes allowed after `clockIn` before marking Late; not applicable for free-schedule shifts
- `isDefault`: boolean; exactly one shift is the fallback for employees with no explicit assignment

### 3.3 Company Calendar Event

**Fields:** `id, name, startDate, endDate, type`

- `type`: `"Public Holiday"` | `"Company Rest Day"`
- Dates: ISO format `YYYY-MM-DD`

### 3.4 Violation Rule

**Fields:** `id, name, severity, threshold, penaltyDays`

- `severity`: `"Minor"` | `"Major"` | `"Manual"`
- `threshold`: integer — number of occurrences before escalation triggers
- `penaltyDays`: number — salary deduction in days (0 = warning only)
- One special rule with id `VR_ELSE` exists as the "Else (manual penalty)" catch-all; its penalty is set manually at enforcement time

### 3.5 Violation

**Fields:** `id, userId, ruleId, date, time, status, deductionDays, loggedDetails, loggedAttachment, customViolationType, excuseText, appealReason`

- `status`: `"Open"` | `"Under_Review"` | `"Penalized"` | `"Excused"`
- `customViolationType`: free text, only used when `ruleId === VR_ELSE`
- `loggedAttachment`: filename string (demo only, no real file storage)
- `excuseText`: set when employee submits excuse
- `deductionDays`: 0 until enforced; then set by HR at enforcement time

### 3.6 Attendance Record

**Fields:** `id, userId, date, clockIn, clockOut, hoursWorked, status, notes, reason, appealStatus, appealReason, shiftId, shiftDays, shiftGrace`

- `status`: `"On Time"` | `"Late"` | `"Excused"` | `"Absent"` | `"No Checkout"`
- `clockIn`: time string or `null` (null = absent or no clock-in recorded)
- `clockOut`: time string or `null` (null = no checkout detected)
- `hoursWorked`: computed from `clockOut − clockIn`; `null` if either is missing
- `appealStatus`: `undefined` (no appeal) | `"Pending"` | `"Approved"` | `"Rejected"`
- `notes`: system-generated context (e.g., "Grace period exceeded (+16m)", "No checkout recorded")
- `reason`: employee-provided explanation
- `shiftId`: snapshot of the employee's shift ID at the time of the record
- `shiftDays`: snapshot array of working day names (e.g., `['Mon','Tue','Wed','Thu','Fri']`) at record creation time; used by attendance reports to prevent retroactive re-evaluation when shifts change
- `shiftGrace`: snapshot of the shift's grace period (minutes) at record creation time
- Attendance reports (`getStatusCellInfo`) prefer `rec.shiftDays` over the current shift's `days` when a record exists, preserving historical accuracy. Editing a record via the EDIT_ATTENDANCE modal preserves these snapshot fields.

### 3.7 Leave Request

**Fields:** `id, userId, type, startDate, endDate, days, status, reason, attachment, rejectionReason, cancelReason, refundedDays, holidayRefundDays`

- `type`: `"Annual"` | `"Sick"` | `"Unpaid"` | `"Maternity_Paternity"` | `"Bereavement"`
- `status`: `"Pending_Manager"` | `"Approved"` | `"Rejected"` | `"Cancelled"`
- `cancelReason`: string — present on all `Cancelled` leaves
- `refundedDays`: number — present on `Cancelled` Annual leaves only; days returned to balance on manual cancellation
- `holidayRefundDays`: number — present on `Approved` Annual leaves when a company holiday is added retroactively and overlaps with the leave; accumulated across multiple holiday additions
- `attachment`: filename string; required for Sick leave > 2 days
- `rejectionReason`: set when manager/HR rejects

### 3.8 Reward / Bonus

**Fields:** `id, userId, type, category, date, status, amount, reason`

- `category`: `"Automated"` | `"Manual Nominated"`
- `status`: `"Pending_HR"` | `"Awarded"`
- `type`: free text (e.g., "Perfect Attendance Bonus", "Spot Bonus")

### 3.9 ReviewTemplate

**Fields:** `id, name, jobTitles, competencies, customFields`

- `name`: free text (e.g., `"Engineering Template"`)
- `jobTitles`: string array — job title values that auto-map to this template when a cycle activates (e.g., `["Frontend Engineer", "Backend Engineer"]`)
- `competencies`: array of `{ id, name }` objects defining what is rated in reviews
- `customFields`: array of `CustomField` objects (see §3.9a); HR Admin configures these per template in the Templates tab

Three default templates ship with seed data: Engineering, Marketing, Management.

### 3.9a CustomField

```
{
  id: string
  label: string
  type: 'text' | 'number' | 'yesno' | 'rating' | 'dropdown'
  options: string[]        // dropdown only; empty for other types
  scope: {
    jobTitles: string[]    // which job titles see this field; empty array = all
  }
  respondents: 'both' | 'self' | 'manager'
}
```

- `type` controls the input rendered in self-assessment and manager review forms:
  - `text` → textarea
  - `number` → numeric input
  - `yesno` → Yes / No toggle
  - `rating` → 1–5 star picker
  - `dropdown` → select from `options[]`
- `scope.jobTitles` filters whether the field appears for a given employee; empty = applies to all job titles in the template
- `respondents` controls which form(s) the field appears in: `'self'` = self-assessment only, `'manager'` = manager review only, `'both'` = both forms

### 3.10 ReviewCycle

**Fields:** `id, name, period, startDate, endDate, status, createdAt`

- `period`: `"Monthly"` | `"Quarterly"` | `"Yearly"`
- `status`: `"Draft"` | `"Active"` | `"Closed"`
- When activated, one `ReviewRecord` is auto-generated per non-HR employee

### 3.11 ReviewRecord

**Fields:** `id, cycleId, employeeId, managerId, templateId, status, selfAssessment, managerReview, hrFeedback, goals, devPlan`

- `status`: `"Pending_Self"` | `"Pending_Manager"` | `"Pending_HR"` | `"Completed"`
- `templateId`: which `ReviewTemplate` was used; HR can change it post-activation if unsubmitted
- `selfAssessment`:
  ```
  {
    ratings: { [competencyId]: 1–5 }
    competencyNotes: { [competencyId]: string }   // required; one note per competency
    customFieldAnswers: { [fieldId]: any }
    comment: string
    submittedAt: ISO string
  }
  ```
  `null` until employee submits. `competencyNotes` is validated before submission — all rated competencies must have a non-empty note.
- `managerReview`:
  ```
  {
    ratings: { [competencyId]: 1–5 }
    competencyNotes: { [competencyId]: string }   // required; one note per competency
    customFieldAnswers: { [fieldId]: any }
    goalResults: { [krId]: 'met' | 'partial' | 'missed' }
    comment: string
    privateNote: string                           // HR Admin only
    submittedAt: ISO string
  }
  ```
  `null` until manager submits. `privateNote` is visible to HR Admin only.
- `hrFeedback`: `{ comment, finalRating: 1–5, submittedAt }` | `null`
- `goals`: `Goal[]` — goals set by the employee during self-assessment (see §3.11a); empty array until set
- `devPlan`: `DevPlan` | `null` — created by manager or HR Admin after the review reaches `Completed` (see §3.11b)

**State machine:**
```
Pending_Self → [employee submits] → Pending_Manager
Pending_Manager → [manager submits] → Pending_HR
Pending_HR → [HR finalizes] → Completed
Completed → [manager/HR creates dev plan] → devPlan populated (status unchanged)
```

**Rating scale:** 1 = Needs Improvement, 2 = Below Expectations, 3 = Meets Expectations, 4 = Exceeds Expectations, 5 = Outstanding

### 3.11a Goal / KeyResult

```
Goal {
  id: string
  objective: string
  keyResults: KeyResult[]
  setAt: ISO string
  setBy: userId
}

KeyResult {
  id: string
  description: string
  target: number
  unit: string
  current: number
  competencyId: string | null   // optional link to a template competency
}
```

Goals are set by the employee during (or alongside) the self-assessment step. Stored in `record.goals[]`. Manager marks each KR outcome in `managerReview.goalResults{ [krId]: 'met' | 'partial' | 'missed' }`.

### 3.11b DevPlan / DevPlanItem

```
DevPlan {
  items: DevPlanItem[]
  createdAt: ISO string
  createdBy: userId
}

DevPlanItem {
  competencyId: string
  currentRating: number
  targetRating: number
  resources: {
    label: string
    url: string       // optional; empty string if not provided
    note: string      // optional context
  }[]
}
```

Dev plans are created after a review reaches `Completed`. Manager selects which competencies to develop, sets a target rating, and attaches training resources (label + optional URL + optional note). Stored in `record.devPlan`.

---

### 3.10 Audit Log Entry

**Fields:** `id, timestamp, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue`

- `id`: unique string, prefixed `AL` + timestamp + random suffix
- `timestamp`: ISO 8601 UTC string (e.g. `"2026-05-20T14:32:00.000Z"`)
- `actorId`: `id` of the user who performed the action
- `actorName`: display name of the actor at time of action
- `action`: one of `APPROVE_LEAVE`, `REJECT_LEAVE`, `CANCEL_LEAVE`, `ENFORCE_VIOLATION`, `UNDO_ENFORCEMENT`, `RETRACT_ENFORCEMENT`, `WAIVE_ATTENDANCE`, `EDIT_SALARY`, `EDIT_ATTENDANCE`, `EDIT_SHIFT`, `ADD_VIOLATION_RULE`, `DELETE_VIOLATION`, `ADD_BONUS`, `AWARD_BONUS`
- `targetType`: entity type string (e.g. `"Leave"`, `"Violation"`, `"Employee"`, `"Shift"`, `"Attendance"`, `"Bonus"`, `"ViolationRule"`)
- `targetId`: `id` of the affected record, or `null` if not applicable
- `detail`: human-readable one-line description of what happened
- `oldValue`: value before the change (`null` if not applicable or not a scalar change)
- `newValue`: value after the change (`null` if not applicable)

Stored in `auditLog` state array. Entries are prepended (newest first). Initial state is empty (`[]`).

---

## 4. Role-Based Access Control (RBAC)

### 4.1 Roles

| Role | Internal ID | Description |
|---|---|---|
| Employee | `Employee` | Sees own data only |
| Team Leader | `Team_Leader` | Manages their direct reports |
| HR Admin | `HR_Admin` | Full system access |

### 4.2 Sidebar Navigation — Visibility by Role

| Nav Item | Employee | Team Leader | HR Admin |
|---|---|---|---|
| Dashboard | Yes | Yes | Yes |
| Team Time & Leaves | No | Yes | Yes |
| Attendance Reports | No | Yes | Yes |
| Team Performance | No | Yes | Yes |
| Performance Reviews | No | Yes | Yes |
| Announcements | No | Yes | Yes |
| Org Chart | No | Yes | Yes |
| Payroll | No | No | Yes |
| Settings | No | Yes | Yes |
| Audit Log | No | No | Yes |

### 4.3 Active User Context

The current logged-in user drives all RBAC decisions. Every page and modal filters data and available actions based on `currentUser.role` and `currentUser.id`. Team Leaders additionally filter by `managerId` — they only see their direct reports.

---

## 5. Layout

### 5.1 Sidebar

- **Fixed left**, dark background (`#0f1117` light / `#0a0c12` dark)
- **Logo**: "NexusHR" (white text) + "Core Demo" (indigo badge)
- **Nav items**: Icon + label, indigo active state, hover highlight
- **Role switcher**: `<select>` dropdown at the bottom of the sidebar showing all 9 users

### 5.2 Header (top bar)

- **Left**: Current page title (dynamic)
- **Right** (left to right):
  - Notifications bell icon with red badge counter (count of pending items)
  - Theme toggle button (sun/moon icon)
  - Profile dropdown: shows current user's name + role; clicking opens a small dropdown (no functional menu items in demo)

### 5.3 Main Content Area

Scrollable, padded content area right of the sidebar. All pages render here. Sub-tabs rendered at top of content via `SegmentControl` component.

---

## 6. Pages & Features

---

### 6.1 Dashboard

**Visible to:** All roles (content adapts by role)

**Employee Dashboard** (4 sub-tabs via `SegmentControl`):

#### Tab 1: Attendance
- Shows the employee's own attendance records, filtered by a date range
- **Date range selector**: two `<input type="date">` pickers shown in the "My Personal Records" section header, visible only on the Attendance sub-tab
  - Defaults to the current ISO week (Monday–Sunday); initial values: `2026-05-18` to `2026-05-24`
  - Changing either input immediately filters the table
- Table columns: Date, Clock In, Clock Out, Status (badge), Notes, Reason
- Status badge colors: `On Time` → green, `Late` → yellow, `Excused` → blue, `Absent` → red
- Clicking a row opens **VIEW_ATTENDANCE modal** (read-only detail view)
- If the record has an appeal (`appealStatus`):
  - `Pending` → shows "Appeal Pending" badge
  - `Approved` → shows "Appeal Approved" badge
  - Approved appeals change the record status to `Excused`
- Employee can click "Appeal" on eligible records to open **APPEAL_ATTENDANCE modal**

#### Tab 2: Leaves
- Employee's own leave requests
- Table columns: Type, Start Date, End Date, Days, Status (badge), Reason preview
- Status badges: `Pending_Manager` → yellow, `Approved` → green, `Rejected` → red
- Clicking a row opens **VIEW_REASON modal** (shows full reason + rejection reason if rejected)
- "Request Leave" button opens **REQUEST_LEAVE modal**
- **Leave balance tracker** shown above table:
  - Total entitlement: 14 days
  - Used (approved): computed from approved leaves
  - Pending: computed from pending leaves (shown with context: "may reduce balance")
  - Remaining: `14 − approved − pending` displayed as a colored progress-style tracker

#### Tab 3: Violations
- Employee's own violations
- Table columns: Date/Time, Type, Severity (badge), Status (badge), Deduction Days
- Status: `Open` → gray, `Under_Review` → blue/violet, `Penalized` → red, `Excused` → green
- Clicking row opens **VIEW_REASON modal** (shows incident details + status context)
- Employees can submit an excuse for `Open` violations → **ADD_EXCUSE modal**

#### Tab 4: Rewards
- Employee's own rewards/bonuses
- Table columns: Date, Type, Category, Amount, Status
- Status: `Pending_HR` → yellow, `Awarded` → green
- Clicking opens **VIEW_BONUS modal**
- Team Leaders see a bonus nomination for their own direct reports here via the TL view

**HR Admin / Team Leader Dashboard:**
- Stat cards at top (4 cards):
  1. Total Employees (count of non-HR employees)
  2. On Leave Today (count of currently approved leaves overlapping today)
  3. Pending Approvals (total pending leaves + pending bonus nominations)
  4. Active Violations (Open or Under_Review violations count)
- Below stat cards: two `MiniBarChart` components:
  - "Attendance This Week" — bar chart by day (Mon–Fri), value = on-time count
  - "Leave Requests" — bar chart by type (Annual, Sick, Unpaid, etc.), value = count
- Below charts: "Pending Actions" quick-action list
  - Leaves pending manager approval → quick Approve / Reject buttons
  - Violations under review → quick link to review

---

### 6.2 Team Time & Leaves

**Visible to:** Team Leader, HR Admin

One sub-tab: **Leave Requests**

#### Leave Requests Sub-tab

- **Filter**: Employee dropdown
- **Table columns**: Employee, Type, Start Date, End Date, Days, Status (badge), Reason preview
- Clicking row opens leave detail modal showing:
  - All fields + reason
  - For `Pending_Manager` leaves: "Approve" and "Reject" buttons visible to TL/HR
  - "Reject" opens **REJECT_LEAVE modal** (requires rejection reason text)
  - Approved/Rejected leaves show the decision + reason
- "Add Leave Request" button (HR can add for any employee)

**Shifts & Calendar Sub-tab** (appears within Team Time & Leaves for TL/HR):

Two sub-tabs: **Shifts** | **Company Calendar**

##### Shifts Sub-tab

- Table of all shift templates
- Columns: Shift Name, Clock In, Clock Out, Working Days (comma-separated), Grace Period, Default (badge)
- Action buttons per row: Edit (pencil icon) → **EDIT_SHIFT modal**, Delete (trash icon, disabled for default shift)
- "Add Shift" button → **ADD_SHIFT modal**
- Below table: **Employee Shift Assignments** card
  - Table: Employee Name, Department, Assigned Shift (dropdown to change inline)
  - Each row has a shift `<select>` that immediately updates that employee's shift assignment

##### Company Calendar Sub-tab

- Table of holidays/rest days
- Columns: Name, Type (badge: "Public Holiday" blue / "Company Rest Day" gray), Start Date, End Date
- "Add Holiday" button → **ADD_HOLIDAY modal**
- No edit/delete on calendar events in demo

---

### 6.3 Team Performance

**Visible to:** Team Leader, HR Admin

Two sub-tabs: **Disciplinary** | **Rewards**

#### Disciplinary Sub-tab

- **Section 1: Violation Rules Matrix** (HR Admin only)
  - Table columns: Rule Name, Severity (badge), Threshold, Penalty (days), Actions
  - Actions: Edit (pencil) → **EDIT_VIOLATION_RULE modal**, Delete (trash, disabled for `VR_ELSE`)
  - "Add Rule" button → **ADD_VIOLATION_RULE modal**
  - Info text: "Matrix-only rules use automatic penalty on enforce. VR_ELSE uses manual days at enforce time."

- **Section 2: Active Violations**
  - "Log Violation" button → **ADD_VIOLATION modal** (TL can only log for their direct reports; HR can log for all)
  - **Under Review** violations appear first (sorted chronologically), then all others
  - Table columns: Date/Time, Employee, Type, Severity (badge), Status (badge), Deduction Days
  - Clicking a row opens **violation review modal** (varies by role and violation status):
    - **HR Admin view**: shows all fields; buttons: "Edit" → **EDIT_VIOLATION modal**, "Delete" → confirm delete, "Enforce" → **ENFORCE_VIOLATION modal** (if `Open` or `Under_Review`), "Undo Enforcement" (if `Penalized`)
    - **Team Leader view**: can review employee excuses; can "Escalate to HR" or mark as resolved
    - **Employee view** (own violations): can submit excuse if `Open`
  - Excused violations show in green, Penalized in red

#### Rewards Sub-tab

- All bonuses/rewards across team
- Table columns: Employee, Type, Category (Automated / Manual Nominated), Date, Amount, Status (badge)
- Status: `Pending_HR` → yellow, `Awarded` → green
- "Nominate Bonus" button (TL/HR) → **ADD_BONUS modal**
- HR Admin can "Award" pending bonuses directly from the table row or modal
- Clicking row → **VIEW_BONUS modal** (shows all fields; HR sees Approve/Reject buttons)

---

### 6.4 Payroll

**Visible to:** HR Admin only

**Title**: "Payroll Pre-Processing Engine"

**Info box** (yellow/amber): "End-of-Month Synthesis Matrix" explaining the formula:
```
Net Ledger = Base Salary − (Violation Deduction Days × Daily Rate) + Total Bonuses
Daily Rate = Base Salary ÷ 30
```

**Export buttons**: "Export CSV" + "Export HTML" (top right)
- CSV: `Payroll_Frozen_Ledger.csv`, columns: Employee_ID, Employee_Name, Base_Salary, Violations_Deduction_Amount, Total_Deduction_Days, Bonus_Addition_Amount, Net_Pay, Bank_Transfer_Type, Bank_Full_Name, Bank_Name, Account_No (masked — last 4 digits visible), IBAN
- HTML: `Payroll_Frozen_Ledger.html`, styled report with same columns + generated timestamp
- Employees without bank details show `Bank_Transfer_Type = "Not Set"` and empty string for remaining bank fields
- Account numbers are masked via `maskAccountNo()` — all digits except the last 4 are replaced with bullets

**Table columns**: Employee, Base Salary (+ Edit inline button), Violations (Deduct), Bonuses (Add), Net Ledger

**Net Ledger cell logic:**
- If `net < 0`: shows "⚠ Deficit — deductions exceed base salary" in red text + "Deficit" red badge
- Normal: shows formatted currency value

**Edit base salary**: pencil icon in the Base Salary column → **EDIT_SALARY modal**

**Clicking any row** → **VIEW_RECORD modal** showing:
- Employee (name)
- Employee ID
- Base Salary
- Violation Deduction Days (sum of all `Penalized` violation `deductionDays` for that employee)
- Violation Deduction Amount (computed: `days × baseSalary/30`)
- Bonuses Amount (sum of all `Awarded` rewards for that employee)
- Net Ledger (computed)
- If deficit: warning message in red
- "Edit base salary" button inside modal

---

### 6.5 Settings

**Visible to:** Team Leader, HR Admin

Settings page contains configuration panels:

#### Panel 1: Violation Rules (HR Admin only)
- Same rule matrix table as in Team Performance > Disciplinary
- Add / Edit / Delete rules

#### Panel 2: Shift Templates
- Same shift table as in Team Time & Leaves > Shifts
- Add / Edit / Delete shifts
- Employee shift assignment table below

#### Panel 3: Company Calendar
- Holiday/rest day list
- Add holiday button

#### Panel 4: Bank Details (per employee, visible to the employee themselves or HR)
- Shows payment method summary for current user
- "Edit Bank Details" button → **EDIT_BANK_DETAILS modal**

---

### 6.6 Performance Reviews

**Visible to:** Team Leader, HR Admin (nav page); Employee (Dashboard → Reviews sub-tab)

Four sub-tabs via `SegmentControl`: **Cycles** | **Reviews** | **Analytics** | **Templates**

Tab visibility by role:
- **Templates**: HR Admin only
- **Cycles**: HR Admin only
- **Reviews**: Team Leader + HR Admin
- **Analytics**: HR Admin only

#### Templates Sub-tab (HR Admin only)
- Table: Template Name, Job Titles (indigo tag pills), Competencies (comma-separated), Custom Fields (count badge), Actions
- Actions: Edit (pencil) → **EDIT_REVIEW_TEMPLATE modal**, Delete (trash)
- "New Template" button → **ADD_REVIEW_TEMPLATE modal**
- Templates now include `customFields[]`; the edit/add modals expose a Custom Fields section (see §7.28 / §7.29)

#### Cycles Sub-tab (HR Admin only)
- Table: Cycle Name, Period, Dates, Status badge, Employee count, Actions
- Status badges: `Draft` → gray, `Active` → green, `Closed` → blue
- Actions:
  - Draft cycles: "Activate" button → **ACTIVATE_CYCLE modal**, "Delete" button → confirm
  - Active cycles: "Close" button → **CLOSE_CYCLE modal**
- "New Cycle" button → **ADD_REVIEW_CYCLE modal**
- Clicking a row opens **VIEW_CYCLE** (read-only detail)

#### Reviews Sub-tab (TL + HR)
- RBAC filter: TL sees direct reports only; HR sees all
- Table: Employee, Job Title, Cycle, Status badge, Self Avg (color-coded), Manager Avg, Final Rating, Actions
- Avg scores use `RATING_COLORS`: rose/orange/amber/emerald/indigo for 1–5
- Actions column:
  - `Pending_Manager` + viewer is manager or HR → "Review" button → **MANAGER_REVIEW modal**
  - `Pending_HR` + viewer is HR → "Finalize" button → **HR_FINALIZE modal**
- Clicking a row → **VIEW_REVIEW modal**

#### Analytics Sub-tab (HR Admin only)
- Cycle filter dropdown at top: "All Cycles" or a specific cycle name
- Four widgets displayed below the filter:

  **Rating Distribution** (bar chart)
  - X-axis: ratings 1–5; Y-axis: employee count
  - Shows how many employees received each final rating across the selected cycle(s)

  **Avg Rating by Cycle** (line chart)
  - X-axis: cycle name; Y-axis: average final rating (1.0–5.0)
  - Plots the org-wide average `hrFeedback.finalRating` per cycle over time

  **Competency Gaps — Lowest 5** (ranked list)
  - Lists the 5 competencies with the lowest average manager rating across the org (filtered by cycle)
  - Shown as a ranked card list with competency name + avg score badge

  **Goal Achievement Rate** (stacked progress bar)
  - Shows the percentage breakdown of KR outcomes: Met / Partial / Missed
  - Calculated from all `managerReview.goalResults` entries in the selected cycle(s)

#### Employee Dashboard: Reviews Sub-tab
- Shows employee's own `ReviewRecord`s
- Table: Cycle, Period, Template, Status, Self Avg, Final Rating (with label), Action
- `Pending_Self` rows: "Start Assessment" button → **SELF_ASSESSMENT modal**
- All other rows: "View" button → **VIEW_REVIEW modal**
- Empty state shown if no records exist

---

### 6.7 Announcements Page

**Visible to:** Team Leader, HR Admin (nav page); Employee (Dashboard → Announcements sub-tab)  
**Nav label:** "Announcements" (Megaphone icon); positioned after Performance Reviews in sidebar.

#### HR / Team Leader page
- Header: "Announcements" + "New Announcement" button → **ADD_ANNOUNCEMENT modal**
- Table columns: Title (with body preview truncated to 60 chars), Priority (colored badge), Audience, Posted (date), Reads (count badge), Actions (delete button → confirm)
- Sorted newest-first
- Read count = number of `AnnouncementRead` records for that announcement ID

#### Employee dashboard sub-tab
- Added as 6th tab in Dashboard → My Personal Records SegmentControl: **Announcements**
- Shows announcements targeted at the employee (audience filter below)
- Sorted newest-first
- Unread items have a highlighted background (`bg-indigo-50/40`) and a "● New" label
- Each item shows: priority badge, date, title, body, "Mark as Read" button (unread) or "✓ Read" label (read)
- Clicking "Mark as Read" creates an `AnnouncementRead` record and clears the unread state

#### Data model
```
Announcement: { id, title, body, priority: 'info'|'important'|'urgent', audience: 'all'|<department>|'team:<managerId>', authorId, createdAt }
AnnouncementRead: { announcementId, userId, readAt }
```

#### Audience filter logic
- `audience === 'all'` → matches every employee
- `audience === user.department` → matches employees in that department
- `audience === 'team:<managerId>'` → matches employees whose `user.managerId === managerId`

#### Priority badge colors
- `info` → blue (`bg-blue-50 text-blue-700`)
- `important` → amber (`bg-amber-50 text-amber-700`)
- `urgent` → rose (`bg-rose-50 text-rose-700`)

#### Seed data
Three seed announcements:
1. "Office Closed – Public Holiday" — priority: `info`, audience: `all` (2026-05-15)
2. "Engineering Sprint Planning – Mandatory Attendance" — priority: `important`, audience: `Engineering` (2026-05-18)
3. "Urgent: Payroll Data Submission Deadline" — priority: `urgent`, audience: `all` (2026-05-20)

---

### 6.X Attendance Reports Page

**Visible to:** Team Leader, HR Admin  
**Nav label:** "Attendance Reports" (BarChart3 icon)  
**Data scope:** Same RBAC filtering as all other team pages — Team Leaders see their direct reports + themselves; HR Admins see all employees.

Four sub-tabs via SegmentControl: **Daily Report** | **Weekly Heatmap** | **Monthly Report** | **Attendance Logs**

#### Sub-tab 1: Daily Report

- **Date picker** (top-right): selects the report date, defaults to today (`2026-05-19`).
- **Summary stat cards** (5): Scheduled, Present, Late, Absent, On Leave. Each shows count with color-coded background (slate/emerald/amber/rose/sky).
- **Attendance Log table**:
  - Columns: Employee (name + ID), Department, Shift (name + grace period), Scheduled (clock-in–clock-out), Clock In, Clock Out, Hours (calculated), Status (badge), Notes
  - Status is derived from the attendance record OR from shift + leave + calendar data:
    - Not a working day for this shift → **Day Off** (row still shown)
    - Date falls within a calendar holiday or company rest day → **Day Off**
    - Approved leave spans the date → **On Leave**
    - No record on a working day (and not a holiday) → **Absent**
    - Record with `status: 'Late'` → **Late**
    - Otherwise → **On Time**
  - Alternating row shading; hover highlight.

#### Sub-tab 2: Weekly Heatmap

- **Week navigator**: Prev (ChevronLeft) / date range label / Next (ChevronRight). Week always starts **Saturday**, ends **Friday**. Defaults to current week.
- **Summary stat cards** (4): Team Attendance %, Total Late, Total Absent, Hours Logged.
- **Heatmap table**:
  - Rows: one per visible employee.
  - Columns: 7 day columns (Sat→Fri), then Total Hrs, Attend %.
  - Each day cell is a colored block (12×9 rounded): emerald = On Time, amber = Late, rose = Absent, sky = On Leave, slate = Day Off, transparent dashed = Future.
  - Cell label: hours worked (1 decimal) for present/late; "ABS" for absent; "LVE" for leave; empty for off/future.
  - **Hover tooltip** on each non-off/non-future cell: employee name, full date, shift name + scheduled times, Clock In, Clock Out, Hours (color-coded emerald), late note if any.
  - Attend % column color: ≥80% emerald, ≥60% amber, <60% rose.
- **Legend** below table: On Time / Late / Absent / On Leave / Day Off swatches.

#### Sub-tab 3: Monthly Report

- **Month navigator**: Prev / month-year label / Next. Defaults to current month (May 2026).
- **Summary stat cards** (4): Avg Attendance %, Total Late Days, Total Absent Days, Total Hours.
- **Monthly Summary table**: one row per employee, columns: Employee, Shift, Sched. Days, Present, Late, Absent, On Leave, Total Hours, Attend %. Attend % color-coded: ≥90% emerald, ≥75% amber, <75% rose.
- **Day-by-Day Heatmap**: compact grid, employee name sticky-left column, one column per calendar day (1–31). Cells are 16×16px colored squares with hover tooltip (same data as weekly tooltip). Day-of-week initial + day number shown in header. Future days shown as faded.
- **Legend** below heatmap.

#### Sub-tab 4: Attendance Logs

- **Date range filter** (above the card): two `<input type="date">` fields — "From" and "To". Defaults to the current week (Monday 2026-05-18 → Sunday 2026-05-24).
- Filters the attendance table to records whose `date` falls within [start, end] inclusive. The date range is applied on top of the existing RBAC filter (Team Leaders see their direct reports; HR Admins see all).
- **Card title**: "Time & Attendance Tracking"
- **Export buttons** (HR/TL only, top-right of card): Weekly CSV, Weekly HTML, Monthly CSV, Monthly HTML.
- **Table columns**: Date, Employee, Clock In, Clock Out, Status (badge), Actions
  - Actions (TL/HR): Edit (pencil icon) → **EDIT_ATTENDANCE modal**; "Waive" button for Late records → **WAIVE_ATTENDANCE modal**
  - Actions (Employee): Submit Excuse / Appeal / Under Review / View Rejection buttons — same logic as the attendance tab previously in Team Time & Leaves
- Clicking a row opens **VIEW_ATTENDANCE modal**.

#### Demo Data

Attendance records are generated programmatically at startup for all 9 employees spanning **2026-04-01 → 2026-05-19** (working days only per each employee's shift; public holidays and company rest days are excluded — no absent record is generated on those dates). Employee-specific attendance profiles control absent/late rates:
- E002 (John Smith): highest late rate (~28%). Includes forced override: Late on 2026-05-07 (+16m, linked to V1 violation).
- E001 (Sarah Connor): forced Absent on 2026-04-15 (linked to V2 violation).
- E005 (Miles Dyson): near-perfect attendance (~2% absent, ~4% late).

**Leave seed data** covers the same reporting window (April–May 2026). The following approved leaves are pre-loaded and surface as "On Leave" in all three report sub-tabs (Daily Report status badge, Weekly Heatmap sky cell with "LVE" label, Monthly Report heatmap and summary table):

| ID | Employee | Type | Dates | Days |
|----|----------|------|-------|------|
| L3 | E003 | Annual | 2026-04-07 – 2026-04-09 | 3 |
| L4 | E005 | Sick | 2026-04-14 | 1 |
| L9 | E002 | Annual | 2026-04-17 | 1 |
| L5 | E006 | Annual | 2026-04-21 – 2026-04-23 | 3 |
| L6 | E001 | Sick | 2026-04-28 | 1 |
| L7 | TL01 | Annual | 2026-05-05 – 2026-05-07 | 3 |
| L10 | TL02 | Sick | 2026-05-08 – 2026-05-09 | 2 |
| L8 | E004 | Sick | 2026-05-12 – 2026-05-13 | 2 |

The status derivation order in all reports is: off-day → holiday → **approved leave** → absent → late → present.

### 6.8 Org Chart

**Roles:** Team Leader, HR Admin only.

Visual top-down reporting hierarchy. Pure CSS — no SVG, no canvas, no third-party chart libraries.

**Tree builder:** `buildTree(users)` pure function. Root = user with `managerId === null`. Each node: `{ user, children[] }`.

**OrgNode component** (module-level, before `App`):
- Card: `w-40`, `rounded-xl`, white/slate-800 bg, left-border accent (violet = HR Admin, indigo = Team Leader, slate = Employee).
- Card content: avatar initial circle, name, job title, department, role badge.
- Click opens a popover: avatar, name, job title, department, email stub, hire date, direct reports count.

**Connector lines:** Injected `<style>` block using `li::before`/`li::after` pseudo-elements for horizontal brackets and `ul ul::before` for vertical connectors. Light: `#cbd5e1`; dark: `#475569`.

**Legend:** Row of color-coded dots above the tree card (HR Admin / Team Leader / Employee).

---

### 6.10 Audit Log Page

**Route id:** `audit_log`  
**Access:** HR Admin only  
**Nav icon:** ShieldCheck

Displays a chronological (newest-first) table of every mutating HR action recorded in the session.

#### Layout

Single Card with title "Audit Log" and description. Header action area contains:
- Start date input (`type="date"`)
- End date input (`type="date"`)
- Export CSV button (indigo, Download icon)

#### Table columns

| Column | Content |
|---|---|
| Timestamp | ISO timestamp truncated to seconds, `font-mono text-xs` |
| Actor | Actor's display name |
| Action | Badge using action-to-color map (see §8.9) |
| Target | `targetType · targetId` (targetId omitted if null) |
| Detail | Human-readable description, truncated with `max-w-xs truncate` |
| Change | `oldValue → newValue` in monospace; `—` if both null |

Change cell: old value in rose-500, arrow in slate-400, new value in emerald-600.

#### Empty state

Centered icon + text: "No audit entries yet." with a subline describing what triggers entries. Shown when filtered result is empty.

#### Date range filter

Filters entries where `timestamp.slice(0, 10)` falls within `[start, end]` inclusive. Either bound is optional.

#### Export CSV

Generates a CSV with header `Timestamp,Actor,Action,Target Type,Target ID,Detail,Old Value,New Value` and one row per filtered entry. Triggers a browser download as `audit_log.csv`.

---

## 7. Modals (Complete List)

All modals share: centered overlay with `backdrop-blur`, max-width 448px, 90vh max-height, scroll inside, pop-in animation (scale + translateY from 0.95 → 1).

### 7.1 ADD_VIOLATION_RULE
**Title**: "Add Violation Rule"  
**Fields**:
- Rule Name (text input, required)
- Severity (select: Minor / Major)
- Threshold limit (number, min 1)
- Escalation Penalty — Days Deducted (number, min 0, step 0.1)
- Helper text: "This penalty is automatically suggested when the employee hits the threshold limit. Set to 0 for a warning."

**Buttons**: Cancel | Add Rule (indigo)

### 7.2 EDIT_VIOLATION_RULE
**Title**: "Edit Violation Rule"  
**Fields**: Same as ADD_VIOLATION_RULE, pre-filled  
**Buttons**: Cancel | Save Changes (indigo)

### 7.3 ADD_VIOLATION
**Title**: "Log Violation"  
**Fields**:
- Employee (select, filtered to logged-in TL's direct reports or all for HR)
- Violation Type (select from rules; `VR_ELSE` shows as "Else (manual penalty) — custom label & manual days at enforce")
- Custom Violation Type (text input, only shown when `VR_ELSE` selected, required)
- Incident details (textarea, required, red focus ring)
- Photo / screenshot (file input, `image/*`, stores filename only)
- Helper text: "Matrix rules use admin threshold and automatic penalty. Else: you name the incident, add details/photo, then set deduction when enforcing."

**Buttons**: Cancel | Log Violation (red/rose)

### 7.4 VIOLATION_ALERT
Shown after logging a violation when it hits the threshold. Shows: "Threshold Reached" header, employee name, violation count, rule name, automatic penalty days suggested. Simulates Slack/WhatsApp notification dispatch (displayed as text confirmation in modal).  
**Buttons**: Dismiss | Enforce Now (triggers ENFORCE_VIOLATION)

### 7.5 EDIT_VIOLATION
**Title**: "Edit Violation"  
**Fields**: Violation Type (select), Incident Details (textarea)  
**Buttons**: Cancel | Save Changes

### 7.6 DELETE_VIOLATION
Confirm dialog. "Are you sure you want to delete this violation? This cannot be undone."  
**Buttons**: Cancel | Delete (red)

### 7.7 ENFORCE_VIOLATION
**Title**: "Enforce Violation"  
**Shows**: Employee name, violation type, incident details  
- For matrix rules: auto-calculated penalty days shown, read-only  
- For `VR_ELSE`: manual input field "Deduction Days" (number, min 0, step 0.5)  
**Effect**: Sets violation status to `Penalized`, sets `deductionDays`  
**Buttons**: Cancel | Confirm Enforcement (red)

### 7.8 ADD_SHIFT
**Title**: "Add Shift"  
**Fields**:
- Shift Name (text)
- Working Days (7 toggle buttons: Mon Tue Wed Thu Fri Sat Sun; active = indigo filled)
- Clock In Time (time input)
- Clock Out Time (time input)
- Grace Period in Minutes (number, min 0)

**Buttons**: Cancel | Add Shift (disabled if no days selected)

### 7.9 EDIT_SHIFT
Same as ADD_SHIFT, pre-filled. Converts stored "09:00 AM" format to HH:MM for `<input type="time">`.  
**Buttons**: Cancel | Save Changes

### 7.10 ADD_HOLIDAY
**Title**: "Add Company Event"  
**Fields**:
- Event Name (text)
- Type (select: Public Holiday / Company Rest Day)
- Start Date (date input)
- End Date (date input)

**Buttons**: Cancel | Add Event

### 7.11 REQUEST_LEAVE
**Title**: "Request Leave"  
**Fields**:
- Leave Type (select: Annual / Sick / Unpaid / Maternity_Paternity / Bereavement)
- Start Date (date)
- End Date (date)
- Reason (textarea)
- Doctor's Note (file input, `image/*,application/pdf`) — conditionally required for Sick leave if days > 2

**Days preview**: displayed dynamically as dates are entered. Counts only the employee's shift working days within the range, excluding company holidays. Off-days and holidays show as 0 deduction.

**Past-date validation**: Start Date and End Date inputs have `min` set to today; submission is also blocked server-side if start date is before today. Shows inline error: "Start date cannot be in the past."

**Overlap validation**: prevents submission if dates overlap with any existing non-rejected leave for same employee. Shows inline error: "This request overlaps with an existing leave."

**Buttons**: Cancel | Submit Request

### 7.12 REJECT_LEAVE
**Title**: "Reject Leave Request"  
**Shows**: Employee name, leave type, dates  
**Fields**: Rejection Reason (textarea, required)  
**Buttons**: Cancel | Reject (red)

**CANCEL_LEAVE modal**
**Shows**: Read-only leave summary (employee, type, dates, days). For Annual leaves: refund selector (Full refund / Partial refund) with days-to-refund input (min 1, max days−1) when partial is chosen, and a helper line showing days returned vs. still deducted. Reason textarea (required for all leave types).
**Effect**: Sets leave `status` to `Cancelled`, stores `cancelReason`. For Annual leaves, stores `refundedDays` (= `leave.days` for full, user-entered value for partial).
**Visible to**: TL and HR_Admin only, on `Approved` leaves
**Buttons**: Cancel | Confirm Cancellation (red)

### 7.13 VIEW_RECORD (Leave)
**Title**: "Leave request"  
**Triggered by**: clicking a leave row anywhere in the app  
**Shows fields** (empty values hidden):
- Employee
- Type
- Start date
- End date
- Days
- Refunded days — shown only when `holidayRefundDays > 0`; displays the count of days refunded due to company holiday overlap
- Refund reason — shown only when `holidayRefundDays > 0`; auto-labeled "Company holiday overlap"
- State
- Reason
- Rejection reason
- Attachment

**Actions** (TL / HR Admin only):
- View rejection button (when rejection reason exists)
- Approve / Reject buttons (when status is Pending)
- Cancel leave button (when status is Approved)

### 7.14 ADD_EXCUSE
**Title**: "Submit Excuse"  
**Shows**: Violation details  
**Fields**: Excuse / explanation (textarea, required)  
**Effect**: Sets violation `status` to `Under_Review`, stores `excuseText`  
**Buttons**: Cancel | Submit Excuse

### 7.15 APPEAL_VIOLATION
**Title**: "Appeal Violation"  
**Shows**: Violation details, current status  
**Fields**: Appeal reason (textarea)  
**Effect**: Sets violation status to `Under_Review`  
**Buttons**: Cancel | Submit Appeal

### 7.16 APPEAL_ATTENDANCE
**Title**: "Appeal Attendance Record"  
**Shows**: Attendance date, status  
**Fields**: Appeal reason (textarea, required)  
**Effect**: Sets `appealStatus: 'Pending'`, stores `appealReason` on the attendance record  
**Buttons**: Cancel | Submit Appeal

### 7.17 ADD_BONUS
**Title**: "Nominate Bonus"  
**Fields**:
- Employee (select)
- Bonus Type (text, e.g. "Spot Bonus", "Project Completion Bonus")
- Amount (number, min 0)
- Reason / justification (textarea)

**Effect**: Creates reward with `status: 'Pending_HR'`, `category: 'Manual Nominated'`  
**Buttons**: Cancel | Submit Nomination

### 7.18 EDIT_BANK_DETAILS
**Title**: "Edit Bank Details"  
**Fields**:
- Transfer Type (select: Internal Transfer (Saudi Bank) / International Transfer / Western Union Pick-up)

**Internal Transfer fields**: Full Name, Bank Name, Account No., IBAN  
**International Transfer fields**: Full Name, Country, Bank Name, Swift Code, IBAN  
**Western Union fields**: Full Name, Document Type (select: National ID / Passport / Iqama), Document ID No., Nationality, Age, Country of Pick-up  

**Buttons**: Cancel | Save

### 7.19 EDIT_SALARY
**Title**: "Edit Base Salary"  
**Shows**: Employee name, current salary  
**Fields**: New base salary (number input)  
**Buttons**: Cancel | Save

### 7.20 EDIT_ATTENDANCE
**Title**: "Edit Attendance Record" (or "Log Attendance" for new)  
**Fields**: Employee (select), Date, Clock In (time), Clock Out (time), Status (select: On Time / Late / Excused / Absent), Notes  
**Buttons**: Cancel | Save

### 7.21 WAIVE_ATTENDANCE
**Title**: "Waive Record as Excused"  
**Shows**: Record summary  
**Fields**: Reason for waiver (textarea)  
**Effect**: Sets status to `Excused`  
**Buttons**: Cancel | Confirm Waiver

### 7.22 EXPORT_SUCCESS
**Title**: "Export Complete"  
Simple confirmation: "Your file has been downloaded."  
**Button**: Close

### 7.23 VIEW_BONUS
**Title**: Bonus type as title  
**Fields (read-only)**: Employee, Category, Date, Amount, Status, Reason  
HR Admin sees "Award" button if status is `Pending_HR`  
**Button**: Close (+ Award if eligible)

### 7.24 VIEW_ATTENDANCE
**Title**: "Attendance Record"  
**Fields**: Employee, Date, Clock In, Clock Out, Status (badge), Notes, Reason  
If appeal exists: Appeal Status (badge), Appeal Reason  
TL/HR action buttons: "Edit Record", "Waive as Excused"  
TL can approve/reject pending attendance appeals from here  
**Button**: Close

### 7.25 VIEW_RECORD (Payroll)
**Title**: Employee name  
**Fields**: Employee, Employee ID, Base Salary, Violation Deduction Days, Violation Deduction Amount, Bonuses Amount, Net Ledger  
Deficit warning if `net < 0`: red alert banner  
"Edit base salary" button  
**Button**: Close

### 7.26 VIEW_REASON
**Title**: Context-dependent (e.g., "Leave Details", "Violation Details")  
Shows full reason text, rejection reason if rejected, status badge  
**Button**: Close

### 7.27 CONFIRM
Generic confirmation dialog. Takes: `title`, `message`, `confirmLabel`, `confirmVariant` (red/indigo), `onConfirm` callback.  
**Buttons**: Cancel | [confirmLabel]

### 7.28 NOTIFICATIONS
**Title**: "Notifications"  
**Width**: wide (max-w-2xl)  
Persistent inbox — notifications stored in `notifications` state as `Notification[]` scoped to the current session (in-memory).

**Notification data model**:  
`{ id, userId, type, title, body, timestamp (ISO), read: bool, link: { tab, modalType, modalData } | null }`

**Types**: `leave_approved` | `leave_rejected` | `violation_logged` | `violation_enforced` | `bonus_awarded` | `attendance_appeal_result` | `review_ready` | `payroll_exported`

**UI**:
- Tabs: **All** | **Unread (N)** — filtered to `currentUser.id`; sorted newest first
- “Mark all read” button (top-right, visible when unread > 0)
- Scrollable card list (max-h 420px); each card: type icon (color per type), bold title, body preview (2-line clamp), relative timestamp; indigo dot + tinted background for unread
- Clicking a card marks it read; if `link` present, navigates to linked tab + opens modal
- Empty state: green checkmark + “All caught up!” (Unread) or “No notifications yet” (All)

**Relative timestamp**: `< 1 min → "just now"` | `< 60 min → "X min ago"` | `< 24h → "X hours ago"` | else → `"MMM D, YYYY"`

**`pushNotification(setNotifications, userId, type, title, body, link)`** helper called by action handlers:
- Leave approved → notify `leave.userId` (`leave_approved`)
- Leave rejected → notify `leave.userId` (`leave_rejected`)
- Violation enforced → notify `violation.userId` (`violation_enforced`)
- Bonus final-approved → notify `reward.userId` (`bonus_awarded`)
- Attendance appeal approved/rejected → notify `log.userId` (`attendance_appeal_result`)

**Seed data**: 8 `INITIAL_NOTIFICATIONS` spanning E001, E002, E003, E004, TL01, HR01 with mixed read/unread state.

### 7.28 ADD_REVIEW_TEMPLATE
**Title**: "New Review Template"
**Fields**:
- Template Name (text, required)
- Job Titles (tag editor — type + Enter to add, click × to remove)
- Competencies (dynamic list with add/remove/rename; pre-filled from DEFAULT_COMPETENCIES preset)
- **Custom Fields** section: dynamic list of `CustomField` entries. Each field row has:
  - Label (text input, required)
  - Type (select: Text / Number / Yes–No / Rating / Dropdown)
  - Options (tag editor, visible only when type = Dropdown)
  - Scope — Job Titles (tag editor; empty = all job titles in this template)
  - Respondents (toggle: Both / Self only / Manager only)
  - Remove button (trash icon)
  - "Add Custom Field" button appends a new blank row

**Buttons**: Cancel | Save Template (disabled if name, jobTitles, or competencies empty)

### 7.29 EDIT_REVIEW_TEMPLATE
Same as ADD_REVIEW_TEMPLATE, pre-filled with existing template data including any existing custom fields.
**Buttons**: Cancel | Save Template

### 7.38 CREATE_DEV_PLAN
**Title**: "Create Development Plan"
**Shows**: Employee name, cycle name in indigo banner
**Fields** (dynamic list of `DevPlanItem`s):
- Competency selector (dropdown of template competencies, required)
- Current Rating (read-only — pulled from `managerReview.ratings[competencyId]`)
- Target Rating (star picker 1–5, must be > current rating)
- Training Resources (dynamic sub-list per item):
  - Label (text, required)
  - URL (text, optional)
  - Note (text, optional)
  - Remove resource button
  - "Add Resource" button
- Remove competency item button
- "Add Competency" button appends a new item row

**Validation**: At least one competency item required; each item needs a target rating and at least one resource with a label.
**Effect**: Sets `record.devPlan` (`{ items[], createdAt, createdBy: currentUser.id }`)
**Buttons**: Cancel | Save Development Plan (indigo, disabled until validation passes)

### 7.30 ADD_REVIEW_CYCLE
**Title**: "New Review Cycle"
**Fields**:
- Cycle Name (text)
- Period (toggle: Monthly / Quarterly / Yearly) — selecting a period auto-fills Start/End Date
- Start Date / End Date (date pickers, editable after auto-fill)

**Buttons**: Cancel | Create Draft (creates cycle with `status: "Draft"`)

### 7.31 ACTIVATE_CYCLE
**Title**: `"Activate: <cycle name>"`
**Logic**: Scans all non-HR employees. For each, checks if `user.jobTitle` matches any template's `jobTitles[]`. Auto-assigns matched templates.
**Shows**:
- Amber warning banner if any employees are unmatched
- Emerald success banner if all matched
- Table: Employee, Job Title, Assigned Template (dropdown — editable for all rows)
- Unmatched rows highlighted amber

**Activate button** disabled until all employees have a template assigned.
**Effect**: Sets cycle `status → "Active"`, generates one `ReviewRecord` per non-HR employee.
**Buttons**: Cancel | Activate Cycle (emerald, disabled until all resolved)

### 7.32 CLOSE_CYCLE
**Title**: "Close Review Cycle"
Confirmation dialog. Warns that in-progress reviews remain in their current state.
**Effect**: Sets cycle `status → "Closed"`.
**Buttons**: Cancel | Close Cycle

### 7.33 SELF_ASSESSMENT
**Title**: "Self-Assessment"
**Shows**: Employee name + template name in indigo info banner
**Fields**:
- **Goals section** (before or alongside competency ratings): employee sets one or more Goals, each with an Objective (text) and one or more Key Results. Per KR: Description (text), Target (number), Unit (text), Current value (number), optional Competency link (dropdown from template competencies). Add/remove goal and KR rows dynamically.
- **Per-competency ratings**: star picker (1–5) with competency label + required Note textarea below each rating. Note is validated on submit — all competencies must have a non-empty note.
- **Custom field answers** (if template has custom fields scoped to this employee's job title with `respondents: 'self'` or `'both'`): rendered below competency ratings, one input per field using the field's `type`.
- **Overall Comments** (textarea)

**Validation**: Submit blocked until all competencies are rated AND all competency notes are filled.
**Effect**: Sets `record.selfAssessment` (including `competencyNotes`, `customFieldAnswers`), sets `record.goals[]`, advances status `Pending_Self → Pending_Manager`
**Buttons**: Cancel | Submit Self-Assessment (disabled until validation passes)

### 7.34 MANAGER_REVIEW
**Title**: "Manager Review"
**Shows**: Employee name + template name in indigo info banner
**Fields**:
- **Per-competency ratings**: for each competency, the employee's self-rating is shown as a read-only reference above the manager's star picker (1–5). A required Note textarea appears below each rating — all notes must be filled before submission.
- **Goals review** (if `record.goals[]` is non-empty): shows each Goal with its Key Results. For each KR, manager selects an outcome: `Met` (green) / `Partial` (amber) / `Missed` (rose). All KRs must be marked before submission.
- **Custom field answers** (if template has custom fields scoped to this employee's job title with `respondents: 'manager'` or `'both'`): rendered after competency ratings, one input per field.
- **Feedback for Employee** (textarea)
- **Private Note — HR only** (textarea, dashed border, slate bg)

**Validation**: Submit blocked until all competencies are rated, all competency notes are filled, and all KR outcomes are marked (if goals exist).
**Effect**: Sets `record.managerReview` (including `competencyNotes`, `customFieldAnswers`, `goalResults`), advances status `Pending_Manager → Pending_HR`
**Buttons**: Cancel | Submit Review (disabled until validation passes)

### 7.35 HR_FINALIZE
**Title**: "Finalize Review"
**Shows**: Employee name in indigo banner; Self Avg + Manager Avg as large colored numbers in a 2-column grid; Manager's Private Note in amber box (if present)
**Fields**: Final Overall Rating (1–5 stars); HR Comment (textarea)
**Effect**: Sets `record.hrFeedback`, advances status `Pending_HR → Completed`
**Buttons**: Cancel | Finalize Review (emerald, disabled until final rating selected)

### 7.36 VIEW_REVIEW
**Title**: "Performance Review"
**Shows** (role-filtered):
- Employee name, job title, cycle name + period, status badge
- **Competency scores table**: Competency | Self | Manager (star ratings, read-only). Below each competency's rating row: self-assessment note (indigo-tinted) and/or manager note (slate-tinted), shown once the respective step is submitted.
- **Goals & Key Results** (if `record.goals[]` non-empty): each Goal shows its Objective and KR list. Each KR shows description, target, unit, and — if manager review submitted — the outcome badge: `Met` (green) / `Partial` (amber) / `Missed` (rose).
- **Custom field answers** (if any): self-assessment answers and manager review answers shown in labeled sections, grouped by step.
- **Employee Comment** (if self-assessment submitted)
- **Manager Feedback** (if manager review submitted)
- **Manager Private Note** (amber box, HR Admin only)
- **HR Finalization block**: Final Rating + HR comment (if completed)
- **Development Plan** (if `record.devPlan` exists): shown as a card below the finalization block. Lists each `DevPlanItem` with competency name, current rating → target rating, and training resources (label, URL link if provided, note).
- **"Create Dev Plan" button**: visible to manager (own direct report) and HR Admin when status is `Completed` and `record.devPlan === null`. Opens **CREATE_DEV_PLAN modal**.
- Action buttons at bottom: "Submit Review" (TL/HR if `Pending_Manager`), "Finalize" (HR if `Pending_HR`)

**Button**: Close

---

### 7.37 ADD_ANNOUNCEMENT
**Title**: "New Announcement"  
**Fields**:
- Title (text input, required)
- Body (textarea, 4 rows, required)
- Priority toggle: `info` (blue) | `important` (amber) | `urgent` (rose) — active state shows colored badge style
- Audience select: All Employees / Engineering / Marketing / Engineering Team (TL01) / Marketing Team (TL02)

**Buttons**: Cancel | Post Announcement (disabled until title + body filled)  
**On save**: creates Announcement record, sets `authorId = currentUser.id`, `createdAt = today`.

---

## 8. Business Logic

### 8.1 Attendance Tracking & Auto-Detection

The system automatically evaluates each employee's attendance at the end of each workday and logs the following:

| Signal | Logged as |
|---|---|
| Clock-in within grace period | `On Time` |
| Clock-in after grace period | `Late` |
| No clock-in on a scheduled workday (excluding public holidays and company rest days) | `Absent` |
| Clock-in present but no clock-out | `No Checkout` |
| Manually waived or appeal approved | `Excused` |

**Hours worked**: computed as `clockOut − clockIn`. Displayed on attendance records. `null` if clock-in or clock-out is missing.

**Free-schedule employees**: still required to clock in and out. `Absent` and `No Checkout` detection still applies. Only `Late` detection is skipped — there is no expected clock-in time to compare against. Hours worked are computed normally from actual clock-in/clock-out times.

Grace period is per-shift and configurable. Example: a shift starting at 09:00 AM with 15-min grace marks any clock-in after 09:15 AM as Late.

### 8.2 Automatic Violation Generation

Certain violation types are generated automatically by the system — no manual logging required:

| Trigger | Rule | Applies to |
|---|---|---|
| Attendance status = `Late` | Late Check-in rule | Fixed-schedule employees only |
| Attendance status = `Absent` | Unauthorized Absence rule | All employees |
| Attendance status = `No Checkout` | No Checkout rule | All employees |

When auto-generating a violation, the system:
1. Creates the violation record with `status: "Penalized"` immediately (enforced by default)
2. Checks if the new occurrence count meets `rule.threshold`
3. If threshold met: applies `rule.penaltyDays` as `deductionDays` and fires the VIOLATION_ALERT notification
4. If below threshold: sets `penaltyDays: 0` — treated as a warning; violation still recorded as `Penalized` but with 0 deduction

**Below-threshold behavior**: occurrences still count toward the threshold. Example — Late Check-in rule with threshold 3 and penalty 0.5 days: occurrences 1 and 2 are warnings (Penalized, 0 deduction days); occurrence 3 triggers the 0.5-day deduction.

**Manual violations** (via "Log Violation" button) follow the same threshold logic but start with `status: "Open"` and require HR to explicitly enforce.

### 8.3 Violation State Machine

```
-- Auto-generated violations --
Penalized (default) → Excused (waived by admin/TL after appeal)
                    → Open (retracted by HR to correct an error)

-- Manually logged violations --
Open → Under_Review (employee submits excuse)
     → Penalized (HR enforces)
     → Excused (HR excuses after review)
Penalized → Open (HR undoes enforcement — "Retract")
```

**Waiving a violation**: HR Admin or Team Leader can waive any `Penalized` violation (auto or manual) — sets status to `Excused` and removes the salary deduction. Requires a waiver reason. Can be triggered by an approved employee appeal or by admin action directly.

**Threshold logic**: occurrence count = all violations for same employee + same rule regardless of current status (including Excused). Waiving does not decrement the count.

**Deduction calculation**: `deductionDays × (baseSalary / 30) = deductionAmount`

### 8.4 Leave State Machine

```
Pending_Manager → Approved   (TL/HR approves)
               → Rejected   (TL/HR rejects, reason required)
Approved        → Cancelled  (TL/HR cancels, reason required)
```

**Leave balance calculation**:
- Total entitlement: 14 days (Annual only)
- Used: sum of `(days − holidayRefundDays)` for `status === 'Approved'` Annual leaves
- Cancelled used: sum of `(days − refundedDays)` for `status === 'Cancelled'` Annual leaves
- Pending: sum of `days` for `status === 'Pending_Manager'` Annual leaves
- Remaining: `14 − used − cancelledUsed − pending`
- Full cancel stores `refundedDays = leave.days` (zero net deduction)
- Partial cancel stores `refundedDays = N` where `1 ≤ N < leave.days`

**Days counting**: `days` is the number of working days in the leave date range — calendar days that fall on the employee's shift working days AND are not company holidays. Off-days (per the employee's shift) and company holidays do not count toward the leave balance.

**Retroactive holiday refund**: When a company holiday is added and its date range overlaps with an existing `Approved` Annual leave, the system automatically computes how many working days (per that employee's shift) fall on the new holiday within the leave range, and adds them to `holidayRefundDays` on the leave record. Subsequent holiday additions accumulate on the same field. Only Annual leaves are affected.

**Overlap detection**: On submitting a new leave request, check all existing leaves for same employee that are NOT `Rejected`. If any date range overlaps with the new request, block submission with inline error message.
Cancelled leaves are excluded from overlap detection (same behaviour as Rejected).

**Doctor's note**: Sick leave requests where `(endDate − startDate) > 2 days` require a file attachment.

### 8.5 Payroll Calculation

For each employee:
```
violationDeductionDays = sum of deductionDays for all Penalized violations
violationDeductionAmount = violationDeductionDays × (baseSalary / 30)
bonusesAmount = sum of amount for all Awarded rewards
net = baseSalary − violationDeductionAmount + bonusesAmount
```

If `net < 0`: flagged as deficit.

### 8.6 Violation "Else" Rule (VR_ELSE)

- When logging: logger must provide a custom incident label (free text)
- When enforcing: HR manually inputs deduction days (not auto-calculated from rule)
- Display: shows the custom label in the type column, not the rule name

### 8.7 Reward/Bonus Logic

- **Automated**: Generated by system (e.g., Perfect Attendance Bonus), status starts as `Awarded`
- **Manual Nominated**: TL or HR nominates, status starts as `Pending_HR`; HR Admin can then Award or Reject
- Team Leaders can see bonuses for their direct reports only
- HR Admin sees all

### 8.8 Notification Badge Count

`bellCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length`

Shown as a red dot on the bell icon when `bellCount > 0`. Clicking the bell opens the NOTIFICATIONS modal (section 7.28).

Note: badge no longer aggregates pending-leave/violation/appeal counts directly. Those are reflected via `pushNotification` calls that add records to the persistent inbox.

### 8.9 Performance Review Cycle Logic

**Cycle activation:**
1. HR creates a cycle (status: `Draft`) via ADD_REVIEW_CYCLE modal.
2. HR clicks "Activate" → ACTIVATE_CYCLE modal scans all non-HR employees.
3. Each employee is auto-matched to a template via `user.jobTitle ∈ template.jobTitles[]`.
4. Unmatched employees block activation — HR must assign a template manually in the conflict table.
5. On confirm: cycle status → `Active`; one `ReviewRecord` generated per non-HR employee with `status: "Pending_Self"`.

**Review pipeline:**
```
Pending_Self   → employee submits SELF_ASSESSMENT       → Pending_Manager
Pending_Manager → manager submits MANAGER_REVIEW         → Pending_HR
Pending_HR     → HR submits HR_FINALIZE                 → Completed
```

**Score calculation:**
- `selfAvg = average of all competency ratings in selfAssessment.ratings`
- `mgrAvg = average of all competency ratings in managerReview.ratings`
- `finalRating` = HR-set integer 1–5 (not auto-calculated)
- Color coding: 1 → rose, 2 → orange, 3 → amber, 4 → emerald, 5 → indigo

**Template assignment after activation:** HR can change a record's `templateId` via CHANGE_TEMPLATE modal as long as the record has not yet been submitted (i.e. `status === "Pending_Self"`).

**Cycle closure:** HR clicks "Close" on any Active cycle. Status → `Closed`. In-progress records remain in their current state — no automatic resolution.

**RBAC summary:**
| Action | Employee | Team Leader | HR Admin |
|---|---|---|---|
| Submit self-assessment (own record) | Yes | Yes (own) | — |
| Submit manager review | — | Yes (direct reports) | Yes (all) |
| Finalize review | — | — | Yes |
| Create / activate / close cycles | — | — | Yes |
| Manage templates | — | — | Yes |
| View own completed review | Yes | Yes | Yes |
| View team reviews | — | Yes (direct reports) | Yes (all) |
| See manager private notes | — | — | Yes |
| Set own goals (during self-assessment) | Yes | Yes (own) | No |
| View own goals | Yes | Yes | Yes |
| Mark KR results (goalResults) | No | Yes (direct reports) | Yes |
| Create development plan | No | Yes (direct reports) | Yes |
| View development plan | Yes (own) | Yes (direct reports) | Yes |
| Configure custom fields (template) | No | No | Yes |
| View Analytics tab | No | No | Yes |

### 8.9a Goals & OKR Logic

Goals are created by the employee during the `Pending_Self` step (SELF_ASSESSMENT modal). An employee may set multiple Goals, each with one or more Key Results.

- Goals are stored on the record (`record.goals[]`) separately from `selfAssessment` so they are visible independently of whether the self-assessment comment has been written.
- Each KR optionally links to a template competency via `competencyId`; this link is informational only — it does not affect rating calculations.
- During manager review, the manager marks each KR as `met`, `partial`, or `missed` via `managerReview.goalResults{ [krId]: outcome }`. All KRs must be marked before the manager review can be submitted.
- KR outcomes are displayed as colored badges in VIEW_REVIEW: `Met` → green, `Partial` → amber, `Missed` → rose.
- The Analytics tab aggregates `goalResults` across the selected cycle(s) to compute the **Goal Achievement Rate** (% Met / % Partial / % Missed).

### 8.9b Per-Competency Notes Logic

Both SELF_ASSESSMENT and MANAGER_REVIEW require a text note for every competency that receives a rating.

- Notes are distinct from the overall comment/feedback textarea; they are specific to each competency row.
- Stored in `selfAssessment.competencyNotes{ [competencyId]: string }` and `managerReview.competencyNotes{ [competencyId]: string }`.
- Submit is blocked (button disabled) until every competency has both a rating and a non-empty note.
- Notes are displayed in VIEW_REVIEW below each competency's rating row: self note in an indigo-tinted block, manager note in a slate-tinted block.

### 8.9c Custom Form Fields Logic

HR Admin adds `CustomField` entries to a template in ADD/EDIT_REVIEW_TEMPLATE. Fields appear in the appropriate review forms based on their configuration:

- **Scope filtering**: if `scope.jobTitles` is non-empty, the field is only rendered for employees whose `user.jobTitle` is in that list. Empty scope = all employees using this template see the field.
- **Respondent filtering**: `'self'` → appears in SELF_ASSESSMENT only; `'manager'` → appears in MANAGER_REVIEW only; `'both'` → appears in both.
- Answers are stored in `selfAssessment.customFieldAnswers{ [fieldId]: any }` and `managerReview.customFieldAnswers{ [fieldId]: any }`.
- Custom field answers are shown in VIEW_REVIEW in labeled sections, grouped by step (Self / Manager).
- Custom fields are not required for submission — validation does not block submit on missing custom field answers.

### 8.9d Development Plan Logic

After a review reaches `Completed`, the manager (for their own direct reports) or HR Admin can create a development plan via **CREATE_DEV_PLAN modal**.

- The "Create Dev Plan" button appears in VIEW_REVIEW only when `record.status === 'Completed'` and `record.devPlan === null`.
- Creating a plan sets `record.devPlan` with `createdAt` (ISO timestamp) and `createdBy` (current user's id).
- Each `DevPlanItem` selects a competency, sets a target rating higher than the current manager rating, and includes at least one training resource.
- Once created, `record.devPlan` is shown in VIEW_REVIEW for the employee, their manager, and HR Admin. The "Create Dev Plan" button no longer appears once a plan exists.
- Development plans cannot be deleted or edited in the demo; they are append-only.

---

### 8.10 Audit Log Logic

#### Trigger points

`logAudit` is called inside every onSave / onConfirm callback that mutates HR data. Read-only actions (view modals, excuse submission by employees, appeal submission by employees) do not generate entries.

| Action constant | Trigger | oldValue | newValue |
|---|---|---|---|
| `APPROVE_LEAVE` | HR/TL approves a pending leave | previous leave status | `"Approved"` |
| `REJECT_LEAVE` | HR/TL rejects a leave request | `"Pending"` | `"Rejected"` |
| `CANCEL_LEAVE` | HR/TL cancels an approved leave | `"Approved"` | `"Cancelled"` |
| `ENFORCE_VIOLATION` | HR enforces a violation penalty | violation status before | `"Penalized (Nd)"` |
| `UNDO_ENFORCEMENT` | HR undoes an enforcement (no appeal) | `"Penalized"` | `"Open"` |
| `RETRACT_ENFORCEMENT` | HR retracts enforcement (under review) | `"Under_Review"` | `"Open"` |
| `WAIVE_ATTENDANCE` | HR/TL waives a late penalty | attendance status before | `"Excused"` |
| `EDIT_SALARY` | HR edits an employee's base salary | old salary (number) | new salary (number) |
| `EDIT_ATTENDANCE` | HR/TL edits an attendance record | old status string | new status string |
| `EDIT_SHIFT` | HR/TL edits a shift schedule | `"oldIn–oldOut"` | `"newIn–newOut"` |
| `ADD_VIOLATION_RULE` | HR adds a new violation rule | `null` | rule name |
| `DELETE_VIOLATION` | HR deletes a violation record | `null` | `null` |
| `ADD_BONUS` | TL/HR nominates a bonus | `null` | amount |
| `AWARD_BONUS` | HR final-approves a bonus | `"Pending_HR"` | `"Awarded"` |

#### Action badge color mapping

| Action | Badge variant |
|---|---|
| `APPROVE_LEAVE`, `WAIVE_ATTENDANCE`, `ADD_BONUS`, `AWARD_BONUS` | green |
| `REJECT_LEAVE`, `CANCEL_LEAVE`, `ENFORCE_VIOLATION`, `DELETE_VIOLATION` | red |
| `UNDO_ENFORCEMENT`, `RETRACT_ENFORCEMENT` | yellow |
| `EDIT_SALARY`, `EDIT_ATTENDANCE`, `EDIT_SHIFT` | blue |
| `ADD_VIOLATION_RULE` | gray |

#### Helper function signature

```js
logAudit(setAuditLog, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue)
```

Defined at module level (outside the App component). Prepends a new entry to the `auditLog` array using `setAuditLog(prev => [newEntry, ...prev])`.

---

## 9. UI Components Reference

### Badge
```
Variants: green, red, yellow, blue, purple, gray
Renders: pill-shaped, colored bg + ring
Sizes: fixed (px-2.5 py-0.5, text-xs)
```

**Status → variant mapping:**
- `On Time`, `Approved`, `Awarded`, `Active` → green
- `Late`, `Rejected`, `Penalized`, `Deficit`, `Major` → red
- `Pending_Manager`, `Pending_HR`, `Open`, `Minor` → yellow
- `Under_Review`, `Appeal Pending` → blue/purple
- `Excused`, `Appeal Approved` → blue
- `Manual`, default → gray

### Card
Container with rounded-2xl border, white/slate-900 bg. Optional: `title`, `icon` (Lucide), `description`, `action` (rendered top-right of header bar).

### ClickableRow
`<tr>` with `role="button"`, `tabIndex={0}`, hover:bg-indigo-50/50, keyboard-accessible (Enter/Space triggers click).

### EmptyState
Centered icon + message. Icon in a small rounded box. Used in all tables when no data matches.

### Modal
Centered overlay. Dark backdrop with blur. Rounded-2xl card, max-w-md, max-h-[90vh] with internal scroll. Title bar with X close button. Pop-in animation (scale + translateY).

### MiniBarChart
Displays a bar chart for up to 5 items. Fixed height 128px. Bars are proportional to max value. On hover: value tooltip appears above bar (absolute positioned, white bg pill).

### SegmentControl
Tab-style navigation. Bottom-border highlight for active tab. Indigo color for active. Scrollable horizontally on overflow. Used for switching between sub-tabs within a page.

### Table Structure
All tables:
- Header row: `text-xs uppercase tracking-wider text-slate-500`
- Body rows: ClickableRow with indigo hover
- Empty state: EmptyState component spanning all columns
- Overflow: `overflow-x-auto` wrapper

---

## 10. Export System

Two export formats triggered by buttons:

### CSV Export
- Downloads file directly via Blob + anchor click
- Proper comma/quote escaping
- First row = field names

### HTML Export
- Downloads standalone `.html` file
- Styled with inline CSS: system font, indigo heading, slate table borders, hover rows
- Header shows: Report title + "Generated on: [timestamp]"

**Reports available:**
| Report | Filename | Source |
|---|---|---|
| Attendance | `attendance-report.csv/.html` | Filtered attendance records |
| Payroll Ledger | `payroll-report.csv/.html` | All employees' payroll calculations |

---

## 11. Dark Mode

Toggle button in header (sun icon in light, moon icon in dark).

Implementation:
- `ThemeProvider` component wraps entire app
- Toggles `html.dark` class on the `<html>` element
- CSS custom properties change under `.dark` selector
- All Tailwind classes use `dark:` variants throughout
- Transition: 0.3s on background-color and color for smooth switching
- Scrollbar thumb color also switches (lighter in light, darker in dark)

---

## 12. Data Validation Rules

| Field | Rule |
|---|---|
| Violation penalty days | `>= 0`, step 0.1 (add) / 0.5 (edit) |
| Shift grace period | `>= 0` minutes |
| Base salary | Positive number |
| Leave dates | End >= Start; no overlap with existing |
| Doctor's note | Required if sick leave > 2 days |
| Custom violation label | Required when `VR_ELSE` rule selected |
| Bonus amount | `>= 0` |
| Threshold | `>= 1` (integer) |
| Self-assessment competency notes | All rated competencies must have a non-empty note; blocks submit |
| Manager review competency notes | All rated competencies must have a non-empty note; blocks submit |
| Manager review KR outcomes | All KRs in `record.goals[]` must be marked met/partial/missed; blocks submit |
| Dev plan target rating | Must be greater than the competency's current manager rating |
| Dev plan resources | Each `DevPlanItem` requires at least one resource with a non-empty label |
| Dev plan items | At least one `DevPlanItem` required before saving |
| Custom field options | Required (at least one option) when custom field type is `dropdown` |

---

## 13. External Integration Hooks

When a violation crosses its threshold, the VIOLATION_ALERT modal displays a notification dispatch confirmation (Slack message to the employee's channel + WhatsApp notification). These are the integration points where real notification APIs would connect.

---

## 14. Accessibility

- All clickable table rows: `role="button"`, `tabIndex={0}`, keyboard handler for Enter/Space
- Form labels: `<label>` with uppercase tracking style consistently applied
- Button states: `disabled:opacity-50 disabled:cursor-not-allowed` for disabled states
- Focus rings: `focus:ring-2 focus:ring-indigo-500/40` on all inputs
- Modal: keyboard accessible, X button always visible

---

## 15. Key User Flows

### Flow 1: Team Leader logs a violation and enforces it
1. Go to Team Performance → Disciplinary
2. Click "Log Violation" — select employee, rule, fill incident details
3. If this occurrence meets the threshold → VIOLATION_ALERT modal fires automatically
4. Click "Enforce Now" → ENFORCE_VIOLATION modal → confirm → violation becomes `Penalized`

### Flow 2: Employee appeals an attendance record
1. Employee: Dashboard → Attendance tab → click a Late record → VIEW_ATTENDANCE modal → "Appeal"
2. Fill APPEAL_ATTENDANCE modal → submit
3. Team Leader: Attendance Reports → Attendance Logs → click the record → approve appeal
4. Record status changes to `Excused`

### Flow 3: HR processes payroll
1. Go to Payroll
2. Review table — check for any Deficit warnings (red)
3. Click a row → VIEW_RECORD modal shows full breakdown
4. Edit base salary if needed
5. "Export CSV" or "Export HTML" to download the ledger

### Flow 4: Employee requests annual leave
1. Employee: Dashboard → Leaves tab → "Request Leave" → select Annual, pick dates, enter reason
2. System checks for date overlap — blocks if conflict found
3. Manager: Team Time & Leaves → Leaves → find the request → Approve or Reject
4. Employee's leave balance updates: Pending days move to Used on approval

### Flow 5: Full performance review cycle with Goals, Notes, and Dev Plan
1. HR Admin creates a cycle (Draft), then clicks "Activate" — ACTIVATE_CYCLE assigns templates; one `ReviewRecord` per non-HR employee is generated.
2. Employee: Dashboard → Reviews → "Start Assessment":
   - Sets Goals: adds objectives + key results (description, target, unit, optional competency link).
   - Rates each competency (1–5 stars) + writes a required note per competency.
   - Fills any custom fields scoped to their job title.
   - Submits → status moves to `Pending_Manager`.
3. Team Leader: Performance Reviews → Reviews → "Review" for a direct report:
   - Sees employee's self-ratings as read-only reference.
   - Rates each competency + writes a required note per competency.
   - Marks each KR as Met / Partial / Missed.
   - Fills manager-scoped custom fields.
   - Adds feedback + optional private note.
   - Submits → status moves to `Pending_HR`.
4. HR Admin: Performance Reviews → Reviews → "Finalize":
   - Sees self avg, manager avg, and private note.
   - Sets final overall rating (1–5) + HR comment.
   - Submits → status moves to `Completed`.
5. Team Leader or HR Admin: opens VIEW_REVIEW for the completed record → clicks "Create Dev Plan":
   - Selects competencies to develop, sets target ratings, adds training resources.
   - Saves → `record.devPlan` is set; plan visible to employee, manager, and HR.
6. HR Admin: Performance Reviews → Analytics tab:
   - Selects a cycle from the filter.
   - Reviews Rating Distribution, Avg Rating by Cycle, Competency Gaps, and Goal Achievement Rate.

### Flow 6: HR Admin configures custom fields for a template
1. Performance Reviews → Templates → Edit (pencil) on a template → EDIT_REVIEW_TEMPLATE modal.
2. Scroll to Custom Fields section → "Add Custom Field".
3. Fill label, select type (e.g. Rating), set respondents (e.g. Both), optionally scope to specific job titles.
4. Save Template.
5. Next time an employee in a matching job title opens SELF_ASSESSMENT or a manager opens MANAGER_REVIEW, the custom field appears filtered by scope and respondents.

---

*End of specification.*
