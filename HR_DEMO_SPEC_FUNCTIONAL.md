# NexusHR Core Demo — Functional Specification
> Implementation reference. Organized by function domain, not by page. Each section contains all data models, business logic, UI, modals, and RBAC for that domain.

---

## 0. Foundation

### 0.1 Tech Stack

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

**Design tokens:**
```
Light: --bg-primary #ffffff, --bg-secondary #f1f3f8, --accent #5b5bd6
Dark:  --bg-primary #141924, --bg-secondary #0d1017, --sidebar-bg #0a0c12
Accent color: Indigo #5b5bd6
```

### 0.2 Shared UI Components

**Badge** — pill, colored bg + ring, `text-xs`
- `green`: On Time, Approved, Awarded, Active
- `red`: Late, Rejected, Penalized, Deficit, Major
- `yellow`: Pending_Manager, Pending_HR, Open, Minor
- `blue/purple`: Under_Review, Appeal Pending
- `blue`: Excused, Appeal Approved
- `gray`: Manual, default

**Card** — `rounded-2xl` border, white/slate-900 bg. Props: `title`, `icon`, `description`, `action`.

**Modal** — centered overlay, backdrop-blur, `rounded-2xl`, `max-w-md`, `max-h-[90vh]`, internal scroll, pop-in animation (scale + translateY 0.95→1), X close button.

**ClickableRow** — `<tr role="button" tabIndex={0}>`, hover:`bg-indigo-50/50`, Enter/Space triggers click.

**EmptyState** — centered icon + message, shown when table has no data.

**SegmentControl** — tab-style navigation, indigo bottom-border on active tab, scrollable horizontally.

**MiniBarChart** — up to 5 items, 128px fixed height, proportional bars, hover tooltip.

**Table structure** — header `text-xs uppercase tracking-wider text-slate-500`; rows use ClickableRow; empty state spans all columns; `overflow-x-auto` wrapper.

**CONFIRM modal** — generic confirm dialog. Props: `title`, `message`, `confirmLabel`, `confirmVariant` (red/indigo), `onConfirm`. Buttons: Cancel | [confirmLabel].

### 0.3 Export Utilities

Two reusable export formats:

**CSV export** — Blob + anchor click download, comma/quote escaped, first row = headers.

**HTML export** — standalone `.html` file, inline CSS (system font, indigo heading, slate table borders, hover rows), header shows report title + "Generated on: [timestamp]".

### 0.4 Dark Mode

- `ThemeProvider` wraps entire app; toggles `html.dark` on `<html>`
- All Tailwind classes use `dark:` variants
- CSS custom properties change under `.dark`
- Transition: 0.3s on `background-color` and `color`
- Scrollbar thumb switches color

### 0.5 Accessibility

- All clickable rows: `role="button"`, `tabIndex={0}`, keyboard handler for Enter/Space
- Form `<label>` elements: uppercase tracking style
- Disabled states: `disabled:opacity-50 disabled:cursor-not-allowed`
- Focus rings: `focus:ring-2 focus:ring-indigo-500/40`

---

## 1. Authentication & RBAC

### 1.1 Roles

| Role | Internal ID | Description |
|---|---|---|
| Employee | `Employee` | Sees own data only |
| Team Leader | `Team_Leader` | Manages their direct reports |
| HR Admin | `HR_Admin` | Full system access |

### 1.2 Active User Context

Single `currentUser` state. All RBAC decisions derive from `currentUser.role` and `currentUser.id`. Team Leaders additionally filter by `managerId` — they only see direct reports.

### 1.3 Role Switcher

`<select>` dropdown at the bottom of the sidebar listing all 9 seed users. Selecting a user sets `currentUser` — simulates login switch for demo purposes.

### 1.4 Navigation Visibility by Role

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

### 1.5 User Data Model

**Fields:** `id, name, role, department, managerId, status, hireDate, baseSalary, shiftId, jobTitle, bankDetails`

- `role`: `Employee` | `Team_Leader` | `HR_Admin`
- `managerId`: references another user's `id`; null for HR Admin
- `shiftId`: references a shift template; falls back to default shift if unset
- `jobTitle`: free-text string; used to auto-match employees to review templates on cycle activation
- `bankDetails`: null by default; set via EDIT_BANK_DETAILS modal
- `status`: `Active` | `Inactive`

---

## 2. Layout & Shell

### 2.1 Sidebar

- Fixed left, dark background (`#0f1117` light / `#0a0c12` dark)
- Logo: "NexusHR" (white text) + "Core Demo" (indigo badge)
- Nav items: icon + label, indigo active state, hover highlight
- Role switcher at bottom (see §1.3)

### 2.2 Header (top bar)

- Left: current page title (dynamic)
- Right (left to right):
  - Notifications bell — red badge showing unread count; click opens NOTIFICATIONS modal
  - Theme toggle (sun/moon icon)
  - Profile dropdown — current user name + role; no functional menu items in demo

### 2.3 Main Content Area

Scrollable, padded, right of sidebar. All pages render here. Sub-tabs via SegmentControl at top of content.

---

## 3. Attendance

### 3.1 Data Model

**AttendanceRecord fields:** `id, userId, date, clockIn, clockOut, hoursWorked, status, notes, reason, appealStatus, appealReason, shiftId, shiftDays, shiftGrace`

- `status`: `"On Time"` | `"Late"` | `"Excused"` | `"Absent"` | `"No Checkout"`
- `clockIn` / `clockOut`: time string or null
- `hoursWorked`: `clockOut − clockIn`; null if either missing
- `appealStatus`: undefined | `"Pending"` | `"Approved"` | `"Rejected"`
- `notes`: system-generated (e.g. "Grace period exceeded (+16m)", "No checkout recorded")
- `reason`: employee-entered explanation
- `shiftId`, `shiftDays`, `shiftGrace`: snapshots at record creation — preserve historical accuracy when shift later changes

### 3.2 Auto-Detection Logic

At end of each workday, the system evaluates each employee:

| Signal | Status logged |
|---|---|
| Clock-in within grace period | `On Time` |
| Clock-in after grace period | `Late` |
| No clock-in on scheduled workday (not holiday) | `Absent` |
| Clock-in present, no clock-out | `No Checkout` |
| Manually waived or appeal approved | `Excused` |

**Free-schedule shifts**: clock-in/out still required; Absent and No Checkout detection applies; Late detection skipped (no expected clock-in time). Hours computed normally.

**Grace period**: per-shift, configurable. Example: shift starts 09:00 AM, 15 min grace → Late if clock-in after 09:15 AM.

**Hours worked**: displayed on all attendance records; null if clock-in or clock-out missing.

### 3.3 Status Derivation Order (Reports)

When building report cells, evaluate in this order:
1. Not a working day for this shift → **Day Off**
2. Date is a company holiday or rest day → **Day Off**
3. Approved leave spans the date → **On Leave**
4. No record on working day → **Absent**
5. Record `status: 'Late'` → **Late**
6. Otherwise → **On Time**

`getStatusCellInfo` prefers `rec.shiftDays` over current shift's `days` when a record exists — historical accuracy.

### 3.4 Demo Seed Data

Attendance records generated programmatically at startup for all 9 employees spanning **2026-04-01 → 2026-05-19** (working days only per shift; holidays excluded).

Employee-specific profiles:
- E002 (John Smith): highest late rate (~28%); forced Late on 2026-05-07 (+16m, linked to violation V1)
- E001 (Sarah Connor): forced Absent on 2026-04-15 (linked to violation V2)
- E005 (Miles Dyson): near-perfect (~2% absent, ~4% late)

### 3.5 Employee Attendance View (Dashboard)

**Location:** Dashboard → Tab 1: Attendance

**Date range selector** — two `<input type="date">` pickers in the "My Personal Records" section header; visible only on this tab. Defaults to current ISO week (Mon–Sun), initial values `2026-05-18` to `2026-05-24`. Changing either input immediately filters the table.

**Table columns:** Date, Clock In, Clock Out, Status (badge), Notes, Reason

Status badge colors: On Time → green, Late → yellow, Excused → blue, Absent → red

Clicking a row → **VIEW_ATTENDANCE modal** (read-only).

If record has appeal:
- `Pending` → "Appeal Pending" badge
- `Approved` → "Appeal Approved" badge + record status becomes Excused

"Appeal" button on eligible records → **APPEAL_ATTENDANCE modal**

### 3.6 Attendance Reports Page

**Access:** Team Leader, HR Admin
**Nav label:** "Attendance Reports" (BarChart3 icon)
**RBAC:** TL sees direct reports + self; HR sees all

Four sub-tabs: **Daily Report** | **Weekly Heatmap** | **Monthly Report** | **Attendance Logs**

#### Sub-tab 1: Daily Report

- **Date picker** (top-right): defaults to today (`2026-05-19`)
- **Summary stat cards** (5): Scheduled, Present, Late, Absent, On Leave — count with color-coded bg (slate/emerald/amber/rose/sky)
- **Table columns:** Employee (name + ID), Department, Shift (name + grace), Scheduled (in–out), Clock In, Clock Out, Hours, Status (badge), Notes
- Alternating row shading, hover highlight

#### Sub-tab 2: Weekly Heatmap

- **Week navigator:** Prev / date range / Next. Week starts **Saturday**, ends **Friday**. Defaults to current week.
- **Summary stat cards** (4): Team Attendance %, Total Late, Total Absent, Hours Logged
- **Heatmap table:**
  - Rows: one per employee
  - Columns: 7 day columns (Sat→Fri), Total Hrs, Attend %
  - Cell colors (12×9 rounded): emerald = On Time, amber = Late, rose = Absent, sky = On Leave, slate = Day Off, transparent dashed = Future
  - Cell label: hours worked (1 decimal) for present/late; "ABS" for absent; "LVE" for leave; empty for off/future
  - **Hover tooltip** (non-off/non-future): employee name, full date, shift name + scheduled times, Clock In, Clock Out, Hours (emerald), late note if any
  - Attend % column: ≥80% emerald, ≥60% amber, <60% rose
- **Legend:** On Time / Late / Absent / On Leave / Day Off swatches

#### Sub-tab 3: Monthly Report

- **Month navigator:** Prev / month-year / Next. Defaults to May 2026.
- **Summary stat cards** (4): Avg Attendance %, Total Late Days, Total Absent Days, Total Hours
- **Monthly Summary table:** Employee, Shift, Sched. Days, Present, Late, Absent, On Leave, Total Hours, Attend %. Color-coded: ≥90% emerald, ≥75% amber, <75% rose
- **Day-by-Day Heatmap:** compact grid, employee name sticky-left, one column per calendar day (1–31). Cells 16×16px with hover tooltip. Day-of-week initial + day number in header. Future days faded.
- **Legend** below heatmap

#### Sub-tab 4: Attendance Logs

- **Date range filter:** "From" + "To" date inputs. Defaults to current week (Mon 2026-05-18 → Sun 2026-05-24). Applied on top of RBAC filter.
- **Card title:** "Time & Attendance Tracking"
- **Export buttons** (TL/HR, top-right): Weekly CSV, Weekly HTML, Monthly CSV, Monthly HTML
- **Table columns:** Date, Employee, Clock In, Clock Out, Status (badge), Actions
  - TL/HR actions: Edit (pencil) → **EDIT_ATTENDANCE modal**; "Waive" on Late records → **WAIVE_ATTENDANCE modal**
  - Employee actions: Submit Excuse / Appeal / Under Review / View Rejection — contextual by record state
- Clicking row → **VIEW_ATTENDANCE modal**

### 3.7 Attendance Modals

#### VIEW_ATTENDANCE
- Fields: Employee, Date, Clock In, Clock Out, Status (badge), Notes, Reason
- If appeal exists: Appeal Status (badge), Appeal Reason
- TL/HR buttons: "Edit Record", "Waive as Excused"; can approve/reject pending attendance appeals
- Button: Close

#### EDIT_ATTENDANCE
- Title: "Edit Attendance Record" (or "Log Attendance" for new)
- Fields: Employee (select), Date, Clock In (time), Clock Out (time), Status (select: On Time / Late / Excused / Absent), Notes
- Preserves `shiftId`, `shiftDays`, `shiftGrace` snapshot fields on save
- Buttons: Cancel | Save
- Audit log: `EDIT_ATTENDANCE` — oldValue = old status, newValue = new status

#### WAIVE_ATTENDANCE
- Title: "Waive Record as Excused"
- Shows: record summary
- Fields: Reason for waiver (textarea)
- Effect: sets status to `Excused`
- Buttons: Cancel | Confirm Waiver
- Audit log: `WAIVE_ATTENDANCE`

#### APPEAL_ATTENDANCE
- Title: "Appeal Attendance Record"
- Shows: attendance date, status
- Fields: Appeal reason (textarea, required)
- Effect: sets `appealStatus: 'Pending'`, stores `appealReason`
- Buttons: Cancel | Submit Appeal

---

## 4. Leave Management

### 4.1 Data Model

**LeaveRequest fields:** `id, userId, type, startDate, endDate, days, status, reason, attachment, rejectionReason, cancelReason, refundedDays, holidayRefundDays`

- `type`: `"Annual"` | `"Sick"` | `"Unpaid"` | `"Maternity_Paternity"` | `"Bereavement"`
- `status`: `"Pending_Manager"` | `"Approved"` | `"Rejected"` | `"Cancelled"`
- `cancelReason`: present on all Cancelled leaves
- `refundedDays`: present on Cancelled Annual leaves — days returned to balance on cancellation
- `holidayRefundDays`: present on Approved Annual leaves when a company holiday is added retroactively and overlaps; accumulated across multiple holiday additions
- `attachment`: filename string; required for Sick leave > 2 days
- `rejectionReason`: set when manager/HR rejects

### 4.2 State Machine

```
Pending_Manager → Approved   (TL/HR approves)
               → Rejected   (TL/HR rejects, reason required)
Approved        → Cancelled  (TL/HR cancels, reason required)
```

### 4.3 Business Logic

**Days counting:** count only working days (per employee's shift `days`) in the date range that are not company holidays. Off-days and holidays do not count toward leave balance.

**Leave balance (Annual only):**
- Total entitlement: **14 days**
- Used: `sum of (days − holidayRefundDays)` for Approved Annual leaves
- Cancelled used: `sum of (days − refundedDays)` for Cancelled Annual leaves
- Pending: `sum of days` for Pending_Manager Annual leaves
- Remaining: `14 − used − cancelledUsed − pending`

**Overlap detection:** on new request submission, check all existing leaves for same employee that are NOT Rejected or Cancelled. If any date range overlaps → block with inline error: "This request overlaps with an existing leave."

**Past-date validation:** Start/End date inputs have `min` set to today. Submission blocked if start date is in the past. Inline error: "Start date cannot be in the past."

**Doctor's note:** Sick leave where `(endDate − startDate) > 2 days` requires file attachment.

**Retroactive holiday refund:** when a company holiday is added and its range overlaps with an existing Approved Annual leave, compute how many of the leave's working days (per that employee's shift) fall on the new holiday, add to `holidayRefundDays`. Accumulates across multiple holiday additions. Only Annual leaves affected.

**Cancellation refund logic:**
- Full refund: `refundedDays = leave.days` (zero net deduction from balance)
- Partial refund: `refundedDays = N` where `1 ≤ N < leave.days`

### 4.4 Employee Leave View (Dashboard)

**Location:** Dashboard → Tab 2: Leaves

**Leave balance tracker** (above table):
- Total entitlement: 14 days
- Used (approved): computed from approved leaves
- Pending: computed from pending leaves (note: "may reduce balance")
- Remaining: `14 − approved − pending` as a colored progress-style tracker

**Table columns:** Type, Start Date, End Date, Days, Status (badge), Reason preview

Status badges: Pending_Manager → yellow, Approved → green, Rejected → red

Clicking row → **VIEW_REASON modal** (full reason + rejection reason if rejected)

"Request Leave" button → **REQUEST_LEAVE modal**

### 4.5 Team Leave View (Team Time & Leaves)

**Access:** Team Leader, HR Admin

- **Filter:** Employee dropdown
- **Table columns:** Employee, Type, Start Date, End Date, Days, Status (badge), Reason preview
- Clicking row opens leave detail modal:
  - Shows all fields + reason
  - Pending_Manager: Approve + Reject buttons (TL/HR)
  - Reject → **REJECT_LEAVE modal** (rejection reason required)
  - Approved/Rejected: shows decision + reason
- "Add Leave Request" button — HR can add for any employee

### 4.6 Leave Modals

#### REQUEST_LEAVE
- Title: "Request Leave"
- Fields: Leave Type (select), Start Date, End Date, Reason (textarea), Doctor's Note (file input `image/*,application/pdf`, conditionally required)
- **Days preview:** dynamically computed as dates are entered
- Validations: past-date check, overlap check
- Buttons: Cancel | Submit Request

#### REJECT_LEAVE
- Title: "Reject Leave Request"
- Shows: Employee name, leave type, dates
- Fields: Rejection Reason (textarea, required)
- Buttons: Cancel | Reject (red)
- Audit log: `REJECT_LEAVE`

#### CANCEL_LEAVE
- Shows: read-only leave summary (employee, type, dates, days)
- For Annual leaves: refund selector (Full refund / Partial refund); partial shows days-to-refund input (min 1, max days−1) + helper line showing days returned vs. still deducted
- Fields: Reason textarea (required)
- Effect: sets `status → Cancelled`, stores `cancelReason`; for Annual leaves stores `refundedDays`
- Visible to: TL and HR_Admin only, on Approved leaves
- Buttons: Cancel | Confirm Cancellation (red)
- Audit log: `CANCEL_LEAVE`

#### VIEW_RECORD (Leave)
- Title: "Leave request"
- Shows fields (empty values hidden): Employee, Type, Start date, End date, Days, Refunded days (only when `holidayRefundDays > 0`), Refund reason ("Company holiday overlap"), State, Reason, Rejection reason, Attachment
- TL/HR actions: View rejection (when rejection reason exists), Approve / Reject (when Pending), Cancel leave (when Approved)
- Audit log: `APPROVE_LEAVE` on approve

### 4.7 Leave Seed Data

Pre-loaded approved leaves covering the April–May 2026 reporting window. Surface as "On Leave" in all report views.

| ID | Employee | Type | Start Date | End Date | Days |
|----|----------|------|------------|----------|------|
| L3 | E003 | Annual | 2026-04-07 | 2026-04-09 | 3 |
| L4 | E005 | Sick | 2026-04-14 | 2026-04-14 | 1 |
| L9 | E002 | Annual | 2026-04-17 | 2026-04-17 | 1 |
| L5 | E006 | Annual | 2026-04-21 | 2026-04-23 | 3 |
| L6 | E001 | Sick | 2026-04-28 | 2026-04-28 | 1 |
| L7 | TL01 | Annual | 2026-05-05 | 2026-05-07 | 3 |
| L10 | TL02 | Sick | 2026-05-08 | 2026-05-09 | 2 |
| L8 | E004 | Sick | 2026-05-12 | 2026-05-13 | 2 |

---

## 5. Shifts & Company Calendar

### 5.1 Data Models

**Shift fields:** `id, name, type, clockIn, clockOut, days, gracePeriod, isDefault`

- `type`: `"fixed"` | `"free"` — free shifts have no clock-in/out time; no Late detection
- `clockIn` / `clockOut`: `"HH:MM AM/PM"` strings; fixed shifts only
- `days`: array of day abbreviations, e.g. `['Mon','Tue','Wed','Thu','Fri']`
- `gracePeriod`: integer minutes after `clockIn` before marking Late; n/a for free shifts
- `isDefault`: exactly one shift is the fallback for employees with no explicit assignment

**CompanyCalendarEvent fields:** `id, name, startDate, endDate, type`

- `type`: `"Public Holiday"` | `"Company Rest Day"`
- Dates: ISO `YYYY-MM-DD`

### 5.2 Shift Management UI

**Location:** Team Time & Leaves → Shifts sub-tab; also Settings → Shift Templates panel

- Table: Shift Name, Clock In, Clock Out, Working Days (comma-separated), Grace Period, Default (badge)
- Row actions: Edit (pencil) → **EDIT_SHIFT modal**; Delete (trash, disabled for default shift)
- "Add Shift" button → **ADD_SHIFT modal**

**Employee Shift Assignments card** (below shift table):
- Table: Employee Name, Department, Assigned Shift (dropdown)
- Each row's `<select>` immediately updates that employee's `shiftId`

### 5.3 Company Calendar UI

**Location:** Team Time & Leaves → Company Calendar sub-tab; also Settings → Company Calendar panel

- Table: Name, Type (badge: "Public Holiday" blue / "Company Rest Day" gray), Start Date, End Date
- "Add Holiday" button → **ADD_HOLIDAY modal**
- No edit/delete on calendar events

### 5.4 Shift & Calendar Modals

#### ADD_SHIFT
- Title: "Add Shift"
- Fields: Shift Name (text), Working Days (7 toggle buttons Mon–Sun; active = indigo filled), Clock In Time (time input), Clock Out Time (time input), Grace Period in Minutes (number, min 0)
- Buttons: Cancel | Add Shift (disabled if no days selected)

#### EDIT_SHIFT
- Same as ADD_SHIFT, pre-filled. Converts stored "09:00 AM" to HH:MM for `<input type="time">`
- Buttons: Cancel | Save Changes
- Audit log: `EDIT_SHIFT` — oldValue = "oldIn–oldOut", newValue = "newIn–newOut"

#### ADD_HOLIDAY
- Title: "Add Company Event"
- Fields: Event Name (text), Type (select: Public Holiday / Company Rest Day), Start Date, End Date
- Buttons: Cancel | Add Event
- Side effect: triggers retroactive holiday refund check on all Approved Annual leaves

---

## 6. Violations & Disciplinary

### 6.1 Data Models

**ViolationRule fields:** `id, name, severity, threshold, penaltyDays`

- `severity`: `"Minor"` | `"Major"` | `"Manual"`
- `threshold`: occurrences before escalation triggers
- `penaltyDays`: salary deduction in days; 0 = warning only
- Special rule `VR_ELSE`: catch-all "Else (manual penalty)"; penalty set manually at enforcement time

**Violation fields:** `id, userId, ruleId, date, time, status, deductionDays, loggedDetails, loggedAttachment, customViolationType, excuseText, appealReason`

- `status`: `"Open"` | `"Under_Review"` | `"Penalized"` | `"Excused"`
- `customViolationType`: free text; only used when `ruleId === VR_ELSE`
- `loggedAttachment`: filename string (no real file storage)
- `excuseText`: set when employee submits excuse
- `deductionDays`: 0 until enforced; set at enforcement time

### 6.2 State Machine

```
-- Auto-generated violations --
Penalized (default) → Excused  (waived by admin/TL after appeal)
                    → Open     (retracted by HR to correct error)

-- Manually logged violations --
Open → Under_Review  (employee submits excuse)
     → Penalized    (HR enforces)
     → Excused      (HR excuses after review)
Penalized → Open    (HR undoes enforcement — "Retract")
```

### 6.3 Auto-Generated Violations

| Trigger | Rule | Applies to |
|---|---|---|
| Attendance status = `Late` | Late Check-in rule | Fixed-schedule employees only |
| Attendance status = `Absent` | Unauthorized Absence rule | All employees |
| Attendance status = `No Checkout` | No Checkout rule | All employees |

Auto-generation flow:
1. Create violation with `status: "Penalized"` immediately
2. Count all same-employee + same-rule occurrences (regardless of current status)
3. If count ≥ `rule.threshold`: set `deductionDays = rule.penaltyDays`, fire VIOLATION_ALERT
4. If count < threshold: set `deductionDays = 0` — warning, still Penalized but no deduction

**Threshold counting:** includes Excused violations. Waiving does NOT decrement the count.

### 6.4 Manual Violation Flow

- Logged via "Log Violation" button; starts with `status: "Open"`
- Same threshold check applies, but enforcement requires explicit HR action
- TL can log for direct reports only; HR can log for all

### 6.5 Enforcement Logic

- Matrix rules: `deductionDays` auto-calculated from `rule.penaltyDays`
- VR_ELSE: HR manually inputs `deductionDays` at enforcement time
- Deduction amount: `deductionDays × (baseSalary / 30)`

**Waiving:** HR Admin or TL can waive any Penalized violation → sets Excused, removes salary deduction. Requires waiver reason. Triggered by approved employee appeal or direct admin action.

### 6.6 Violation Rules UI

**Location:** Team Performance → Disciplinary → Violation Rules Matrix (HR Admin only); also Settings → Violation Rules panel

- Table: Rule Name, Severity (badge), Threshold, Penalty (days), Actions
- Row actions: Edit (pencil) → **EDIT_VIOLATION_RULE modal**; Delete (trash, disabled for VR_ELSE)
- "Add Rule" button → **ADD_VIOLATION_RULE modal**
- Info text: "Matrix-only rules use automatic penalty on enforce. VR_ELSE uses manual days at enforce time."

### 6.7 Active Violations UI

**Location:** Team Performance → Disciplinary → Active Violations section

- "Log Violation" button → **ADD_VIOLATION modal**
- Sort: Under_Review first (chronological), then all others
- Table: Date/Time, Employee, Type, Severity (badge), Status (badge), Deduction Days
- Clicking row → violation review modal (varies by role + status):
  - **HR Admin:** all fields; Edit, Delete (confirm), Enforce (if Open/Under_Review), Undo Enforcement (if Penalized)
  - **Team Leader:** can review excuses; Escalate to HR or mark resolved
  - **Employee (own):** can submit excuse if Open

### 6.8 Employee Violations View (Dashboard)

**Location:** Dashboard → Tab 3: Violations

- Table: Date/Time, Type, Severity (badge), Status (badge), Deduction Days
- Status badges: Open → gray, Under_Review → blue/violet, Penalized → red, Excused → green
- Clicking row → **VIEW_REASON modal** (incident details + status context)
- Employees can submit excuse for Open violations → **ADD_EXCUSE modal**

### 6.9 Violation Modals

#### ADD_VIOLATION_RULE
- Title: "Add Violation Rule"
- Fields: Rule Name (text, required), Severity (select: Minor/Major), Threshold limit (number, min 1), Escalation Penalty — Days Deducted (number, min 0, step 0.1)
- Helper: "Set to 0 for a warning."
- Buttons: Cancel | Add Rule (indigo)
- Audit log: `ADD_VIOLATION_RULE` — newValue = rule name

#### EDIT_VIOLATION_RULE
- Title: "Edit Violation Rule"
- Same fields as ADD_VIOLATION_RULE, pre-filled
- Buttons: Cancel | Save Changes

#### ADD_VIOLATION
- Title: "Log Violation"
- Fields: Employee (select), Violation Type (select from rules; VR_ELSE labeled "Else (manual penalty)"), Custom Violation Type (text, shown + required when VR_ELSE), Incident details (textarea, required), Photo/screenshot (file input, `image/*`)
- Helper: "Matrix rules use admin threshold and automatic penalty. Else: name the incident, add details/photo, set deduction when enforcing."
- Buttons: Cancel | Log Violation (red)

#### VIOLATION_ALERT
- Shown after logging when threshold is hit
- Shows: "Threshold Reached", employee name, violation count, rule name, automatic penalty days suggested
- Simulates Slack/WhatsApp notification dispatch (text confirmation)
- Buttons: Dismiss | Enforce Now (triggers ENFORCE_VIOLATION)

#### EDIT_VIOLATION
- Title: "Edit Violation"
- Fields: Violation Type (select), Incident Details (textarea)
- Buttons: Cancel | Save Changes

#### DELETE_VIOLATION (CONFIRM)
- "Are you sure you want to delete this violation? This cannot be undone."
- Buttons: Cancel | Delete (red)
- Audit log: `DELETE_VIOLATION`

#### ENFORCE_VIOLATION
- Title: "Enforce Violation"
- Shows: Employee name, violation type, incident details
- Matrix rules: auto-calculated penalty days (read-only)
- VR_ELSE: manual "Deduction Days" input (number, min 0, step 0.5)
- Effect: status → `Penalized`, sets `deductionDays`
- Buttons: Cancel | Confirm Enforcement (red)
- Audit log: `ENFORCE_VIOLATION`

#### ADD_EXCUSE
- Title: "Submit Excuse"
- Shows: violation details
- Fields: Excuse / explanation (textarea, required)
- Effect: status → `Under_Review`, stores `excuseText`
- Buttons: Cancel | Submit Excuse

#### APPEAL_VIOLATION
- Title: "Appeal Violation"
- Shows: violation details, current status
- Fields: Appeal reason (textarea)
- Effect: status → `Under_Review`
- Buttons: Cancel | Submit Appeal

---

## 7. Rewards & Bonuses

### 7.1 Data Model

**Reward fields:** `id, userId, type, category, date, status, amount, reason`

- `category`: `"Automated"` | `"Manual Nominated"`
- `status`: `"Pending_HR"` | `"Awarded"`
- `type`: free text (e.g. "Perfect Attendance Bonus", "Spot Bonus")

### 7.2 Business Logic

- **Automated:** generated by system (e.g. Perfect Attendance Bonus); starts as `Awarded`
- **Manual Nominated:** TL or HR nominates; starts as `Pending_HR`; HR Admin Awards or Rejects
- TL sees bonuses for direct reports only; HR sees all

### 7.3 Employee Rewards View (Dashboard)

**Location:** Dashboard → Tab 4: Rewards

- Table: Date, Type, Category, Amount, Status
- Status: Pending_HR → yellow, Awarded → green
- Clicking → **VIEW_BONUS modal**

### 7.4 Team Rewards View

**Location:** Team Performance → Rewards sub-tab

- Table: Employee, Type, Category, Date, Amount, Status (badge)
- "Nominate Bonus" button (TL/HR) → **ADD_BONUS modal**
- HR Admin can Award pending bonuses from table row or modal
- Clicking row → **VIEW_BONUS modal** (HR sees Approve/Reject buttons)

### 7.5 Bonus Modals

#### ADD_BONUS
- Title: "Nominate Bonus"
- Fields: Employee (select), Bonus Type (text, e.g. "Spot Bonus"), Amount (number, min 0), Reason / justification (textarea)
- Effect: creates reward with `status: 'Pending_HR'`, `category: 'Manual Nominated'`
- Buttons: Cancel | Submit Nomination
- Audit log: `ADD_BONUS` — newValue = amount

#### VIEW_BONUS
- Title: bonus type as title
- Fields (read-only): Employee, Category, Date, Amount, Status, Reason
- HR Admin sees "Award" button if status is `Pending_HR`
- Button: Close (+ Award if eligible)
- Audit log on Award: `AWARD_BONUS`

---

## 8. Payroll

### 8.1 Formula

```
Daily Rate = Base Salary ÷ 30
Violation Deduction Days = sum of deductionDays for all Penalized violations (Excused violations excluded)
Violation Deduction Amount = Violation Deduction Days × Daily Rate
Bonuses Amount = sum of amount for all Awarded rewards
Net Ledger = Base Salary − Violation Deduction Amount + Bonuses Amount
```

Deficit: if `net < 0` → flagged "⚠ Deficit — deductions exceed base salary" in red + "Deficit" red badge.

### 8.2 Payroll Page

**Access:** HR Admin only
**Title:** "Payroll Pre-Processing Engine"

Info box (amber): "End-of-Month Synthesis Matrix" explaining the formula.

**Export buttons** (top-right): "Export CSV" + "Export HTML"
- CSV file: `Payroll_Frozen_Ledger.csv`
- Columns: Employee_ID, Employee_Name, Base_Salary, Violations_Deduction_Amount, Total_Deduction_Days, Bonus_Addition_Amount, Net_Pay, Bank_Transfer_Type, Bank_Full_Name, Bank_Name, Account_No (masked), IBAN
- Employees without bank details: `Bank_Transfer_Type = "Not Set"`, empty strings for bank fields
- Account numbers masked via `maskAccountNo()` — all digits except last 4 replaced with bullets

**Table columns:** Employee, Base Salary (+ Edit inline button), Violations (Deduct), Bonuses (Add), Net Ledger

**Edit base salary:** pencil icon → **EDIT_SALARY modal**

**Clicking any row** → **VIEW_RECORD (Payroll) modal**

### 8.3 Payroll Modals

#### EDIT_SALARY
- Title: "Edit Base Salary"
- Shows: Employee name, current salary
- Fields: New base salary (number input)
- Buttons: Cancel | Save
- Audit log: `EDIT_SALARY` — oldValue = old salary, newValue = new salary

#### VIEW_RECORD (Payroll)
- Title: Employee name
- Fields: Employee, Employee ID, Base Salary, Violation Deduction Days, Violation Deduction Amount, Bonuses Amount, Net Ledger
- Deficit warning if `net < 0`: red alert banner
- "Edit base salary" button
- Button: Close

#### EXPORT_SUCCESS
- Title: "Export Complete"
- "Your file has been downloaded."
- Button: Close

---

## 9. Performance Reviews

### 9.1 Data Models

**ReviewTemplate fields:** `id, name, jobTitles, competencies, customFields`

- `name`: free text (e.g. "Engineering Template")
- `jobTitles`: string array — job title values that auto-map to this template on cycle activation
- `competencies`: array of `{ id, name }` objects
- `customFields`: array of `CustomField` objects (see below)

Three default templates: Engineering, Marketing, Management.

**CustomField:** `{ id, label, type, options, scope, respondents }`

- `type`: `"text"` | `"number"` | `"yesno"` | `"rating"` | `"dropdown"`
- `options`: string array (dropdown only; empty otherwise)
- `scope.jobTitles`: string array — empty = field applies to all job titles
- `respondents`: `"both"` | `"self"` | `"manager"` — controls which form shows this field

**ReviewCycle fields:** `id, name, period, startDate, endDate, status, createdAt`

- `period`: `"Monthly"` | `"Quarterly"` | `"Yearly"`
- `status`: `"Draft"` | `"Active"` | `"Closed"`

**ReviewRecord fields:** `id, cycleId, employeeId, managerId, templateId, status, selfAssessment, managerReview, hrFeedback, goals, devPlan`

- `status`: `"Pending_Self"` | `"Pending_Manager"` | `"Pending_HR"` | `"Completed"`
- `templateId`: HR can change it post-activation if record is unsubmitted
- `goals`: array of `Goal` objects (set by employee during self-assessment)
- `devPlan`: `DevPlan` | null (created by manager/HR after `Completed`)
- `selfAssessment`: `{ ratings: { [competencyId]: 1–5 }, competencyNotes: { [competencyId]: string }, customFieldAnswers: { [fieldId]: any }, comment, submittedAt }` | null
  - `competencyNotes`: required — one note per rated competency; submission blocked if any are missing
- `managerReview`: `{ ratings: { [competencyId]: 1–5 }, competencyNotes: { [competencyId]: string }, customFieldAnswers: { [fieldId]: any }, goalResults: { [krId]: "met"|"partial"|"missed" }, comment, privateNote, submittedAt }` | null — `privateNote` is HR-only
- `hrFeedback`: `{ comment, finalRating: 1–5, submittedAt }` | null

**Goal:** `{ id, objective, keyResults[], setAt, setBy }`

**KeyResult:** `{ id, description, target: number, unit: string, current: number, competencyId: string|null }`

- `competencyId`: optional link to a template competency; used in analytics and OKR display

**DevPlan:** `{ items: DevPlanItem[], createdAt, createdBy }`

**DevPlanItem:** `{ competencyId, currentRating: 1–5, targetRating: 1–5, resources: [{ label, url, note }] }`

### 9.2 State Machine

```
Pending_Self    → [employee submits SELF_ASSESSMENT]  → Pending_Manager
Pending_Manager → [manager submits MANAGER_REVIEW]    → Pending_HR
Pending_HR      → [HR submits HR_FINALIZE]            → Completed
Completed       → [manager/HR creates DEV_PLAN]       → Completed (devPlan populated)
```

### 9.3 Cycle Activation Logic

1. HR creates cycle (status: `Draft`) via ADD_REVIEW_CYCLE
2. HR clicks "Activate" → ACTIVATE_CYCLE modal scans all non-HR employees
3. Auto-match: `user.jobTitle ∈ template.jobTitles[]`
4. Unmatched employees block activation — HR must assign template manually in conflict table
5. On confirm: cycle status → `Active`; one `ReviewRecord` per non-HR employee with `status: "Pending_Self"`

**Cycle closure:** status → `Closed`. In-progress records remain in current state.

### 9.4 Score Calculation

- `selfAvg` = average of all competency ratings in `selfAssessment.ratings`
- `mgrAvg` = average of all competency ratings in `managerReview.ratings`
- `finalRating` = HR-set integer 1–5 (not auto-calculated)
- Rating scale: 1 = Needs Improvement, 2 = Below Expectations, 3 = Meets Expectations, 4 = Exceeds Expectations, 5 = Outstanding
- Color coding (RATING_COLORS): 1 → rose, 2 → orange, 3 → amber, 4 → emerald, 5 → indigo

### 9.5 RBAC

| Action | Employee | Team Leader | HR Admin |
|---|---|---|---|
| Submit self-assessment (own) | Yes | Yes (own) | — |
| Set own goals (during self-assessment) | Yes | Yes (own) | — |
| Submit manager review | — | Yes (direct reports) | Yes (all) |
| Mark KR outcomes | — | Yes (direct reports) | Yes (all) |
| Finalize review | — | — | Yes |
| Create dev plan | — | Yes (direct reports) | Yes (all) |
| View dev plan | Yes (own) | Yes (direct reports) | Yes (all) |
| Create / activate / close cycles | — | — | Yes |
| Manage templates + custom fields | — | — | Yes |
| View analytics tab | — | — | Yes |
| View own completed review | Yes | Yes | Yes |
| View team reviews | — | Yes (direct reports) | Yes (all) |
| See manager private notes | — | — | Yes |

### 9.6 Performance Reviews Page

**Access:** Team Leader, HR Admin (nav page); Employee (Dashboard → Reviews sub-tab)

Four sub-tabs: **Cycles** (HR only) | **Reviews** (TL + HR) | **Analytics** (HR only) | **Templates** (HR only)

#### Templates sub-tab (HR only)
- Table: Template Name, Job Titles (indigo tag pills), Competencies (comma-separated), Actions
- Row actions: Edit → **EDIT_REVIEW_TEMPLATE**, Delete (trash)
- "New Template" button → **ADD_REVIEW_TEMPLATE**
- Template edit/create form includes **Custom Fields** section below Competencies

#### Analytics sub-tab (HR only)
- Cycle filter dropdown at top (All Cycles or specific cycle)
- Four widgets:
  - **Rating Distribution**: bar chart of completed review final ratings (1–5)
  - **Avg Rating by Cycle**: line chart of avg final rating per cycle
  - **Competency Gaps (lowest 5)**: ranked list of competencies by lowest avg manager rating
  - **Goal Achievement Rate**: stacked bar — % of KRs marked Met / Partial / Missed

#### Cycles sub-tab (HR only)
- Table: Cycle Name, Period, Dates, Status badge, Employee count, Actions
- Status badges: Draft → gray, Active → green, Closed → blue
- Draft cycles: "Activate" button → **ACTIVATE_CYCLE**, "Delete" → confirm
- Active cycles: "Close" button → **CLOSE_CYCLE**
- "New Cycle" button → **ADD_REVIEW_CYCLE**
- Clicking row → **VIEW_CYCLE** (read-only)

#### Reviews sub-tab (TL + HR)
- RBAC: TL sees direct reports only; HR sees all
- Table: Employee, Job Title, Cycle, Status badge, Self Avg (color-coded), Manager Avg, Final Rating, Actions
- Actions:
  - `Pending_Manager` + viewer is manager/HR → "Review" button → **MANAGER_REVIEW modal**
  - `Pending_HR` + viewer is HR → "Finalize" button → **HR_FINALIZE modal**
- Clicking row → **VIEW_REVIEW modal**

#### Employee Dashboard: Reviews sub-tab
- Shows employee's own ReviewRecords
- Table: Cycle, Period, Template, Status, Self Avg, Final Rating (with label), Action
- `Pending_Self` rows: "Start Assessment" → **SELF_ASSESSMENT modal**
- All other rows: "View" → **VIEW_REVIEW modal**
- Empty state if no records

### 9.7 Performance Review Modals

#### ADD_REVIEW_TEMPLATE
- Title: "New Review Template"
- Fields: Template Name (text), Job Titles (tag editor — type + Enter to add, click × to remove), Competencies (dynamic list with add/remove/rename; pre-filled from DEFAULT_COMPETENCIES), **Custom Fields** (CustomFieldBuilder — add fields with type, respondents, scope)
- Buttons: Cancel | Save Template (disabled if name, jobTitles, or competencies empty)

#### EDIT_REVIEW_TEMPLATE
- Same as ADD_REVIEW_TEMPLATE, pre-filled including existing custom fields

#### ADD_REVIEW_CYCLE
- Title: "New Review Cycle"
- Fields: Cycle Name (text), Period (toggle: Monthly/Quarterly/Yearly — auto-fills Start/End Date), Start Date / End Date (editable after auto-fill)
- Buttons: Cancel | Create Draft

#### ACTIVATE_CYCLE
- Title: `"Activate: <cycle name>"`
- Shows: amber warning banner if unmatched employees exist; emerald success if all matched
- Table: Employee, Job Title, Assigned Template (dropdown — editable for all rows); unmatched rows amber
- Activate button disabled until all employees have template
- Buttons: Cancel | Activate Cycle (emerald)

#### CLOSE_CYCLE
- Confirmation dialog; warns in-progress reviews remain in current state
- Buttons: Cancel | Close Cycle

#### SELF_ASSESSMENT
- Title: "Self-Assessment"
- Shows: employee name + template name in indigo info banner
- **Goals & OKRs section** (top): employee sets Objectives + Key Results; each KR has description, numeric target, unit, optional competency link; goals saved with self-assessment
- **Competency ratings**: per-competency star (1–5) + required note textarea; submission blocked until all competencies have both rating and note
- **Custom fields**: rendered below competencies for fields scoped to employee's job title with `respondents: "both"` or `"self"`
- Overall Comments (textarea)
- Effect: sets `record.selfAssessment` (ratings, competencyNotes, customFieldAnswers, comment), sets `record.goals[]`, status → `Pending_Manager`
- Buttons: Cancel | Submit Self-Assessment (disabled until all competencies rated AND noted)

#### MANAGER_REVIEW
- Title: "Manager Review"
- Shows: employee name + template name
- **Goal Results section** (if `record.goals` non-empty): shows each Objective + Key Results; manager marks each KR as Met / Partial / Missed
- **Competency ratings**: employee's self-rating + note shown as read-only reference above manager input; manager enters star (1–5) + required note; submission blocked until all noted
- **Custom fields**: rendered for fields with `respondents: "both"` or `"manager"`
- Feedback for Employee (textarea); Private Note — HR only (dashed border, slate bg)
- Effect: sets `record.managerReview` (ratings, competencyNotes, customFieldAnswers, goalResults, comment, privateNote), status → `Pending_HR`
- Buttons: Cancel | Submit Review (disabled until all competencies rated AND noted)

#### HR_FINALIZE
- Title: "Finalize Review"
- Shows: employee name in indigo banner; Self Avg + Manager Avg as large colored numbers (2-column grid); Manager's Private Note in amber box if present
- Fields: Final Overall Rating (1–5 stars); HR Comment (textarea)
- Effect: sets `record.hrFeedback`, status → `Completed`
- Buttons: Cancel | Finalize Review (emerald, disabled until final rating selected)

#### VIEW_REVIEW
- Title: "Performance Review"
- Shows (role-filtered):
  - Employee name, job title, cycle name + period, status badge
  - **Goals & KRs** (if goals exist): each Objective with Key Results; KR outcome badges (Met/Partial/Missed) shown if manager submitted
  - **Competency scores table**: Competency | Self | Manager (read-only stars); competency notes shown below each row
  - **Custom field answers**: self-section and manager-section, filtered by respondents
  - Employee Comment; Manager Feedback
  - Manager Private Note (amber box, HR only)
  - HR Finalization block (final rating + HR comment, if completed)
  - **Development Plan** (if `record.devPlan` exists): card listing each DevPlanItem with competency, current → target rating, and training resources
- Action buttons:
  - "Submit Review" (TL/HR if `Pending_Manager`)
  - "Finalize" (HR if `Pending_HR`)
  - "Create Dev Plan" (manager/HR if `Completed` AND `devPlan` is null)
- Button: Close

#### DEV_PLAN
- Title: "Development Plan"
- Shows: employee name in emerald banner
- Lists all template competencies as checkboxes; manager selects which to include
- Per included competency: current rating (auto from manager review), target rating dropdown (1–5), training resources sub-list (label + optional URL + note)
- Validation: at least one competency selected
- Effect: sets `record.devPlan { items[], createdAt, createdBy }`
- Buttons: Cancel | Save Development Plan (emerald, disabled until validation passes)

#### CHANGE_TEMPLATE
- Title: "Change Review Template"
- Available to: HR Admin only, on records where `status === "Pending_Self"` (unsubmitted)
- Shows: Employee name, current template name
- Fields: Template (select — all available templates)
- Effect: sets `record.templateId` to selected template; record status unchanged
- Buttons: Cancel | Save Change

---

## 10. Announcements

### 10.1 Data Models

```
Announcement: { id, title, body, priority: 'info'|'important'|'urgent', audience: 'all'|<department>|'team:<managerId>', authorId, createdAt }
AnnouncementRead: { announcementId, userId, readAt }
```

### 10.2 Audience Filter Logic

- `audience === 'all'` → matches every employee
- `audience === user.department` → matches employees in that department
- `audience === 'team:<managerId>'` → matches employees where `user.managerId === managerId`

### 10.3 Priority Badge Colors

- `info` → blue (`bg-blue-50 text-blue-700`)
- `important` → amber (`bg-amber-50 text-amber-700`)
- `urgent` → rose (`bg-rose-50 text-rose-700`)

### 10.4 HR / Team Leader View (Announcements Page)

- Header: "Announcements" + "New Announcement" button → **ADD_ANNOUNCEMENT modal**
- Table: Title (body preview truncated to 60 chars), Priority (badge), Audience, Posted (date), Reads (count badge), Actions (delete → confirm)
- Sorted newest-first
- Read count = number of AnnouncementRead records for that announcement ID

### 10.5 Employee View (Dashboard sub-tab)

**Location:** Dashboard → Tab 6: Announcements

- Audience-filtered to current employee
- Sorted newest-first
- Unread: highlighted background (`bg-indigo-50/40`) + "● New" label
- Each item: priority badge, date, title, body, "Mark as Read" button (unread) or "✓ Read" (read)
- Clicking "Mark as Read" creates AnnouncementRead record, clears unread state

### 10.6 Seed Data

| Title | Priority | Audience | Date |
|---|---|---|---|
| "Office Closed – Public Holiday" | info | all | 2026-05-15 |
| "Engineering Sprint Planning – Mandatory Attendance" | important | Engineering | 2026-05-18 |
| "Urgent: Payroll Data Submission Deadline" | urgent | all | 2026-05-20 |

### 10.7 ADD_ANNOUNCEMENT Modal

- Title: "New Announcement"
- Fields: Title (text, required), Body (textarea 4 rows, required), Priority toggle (info/important/urgent — colored badge style), Audience select (All Employees / Engineering / Marketing / Engineering Team TL01 / Marketing Team TL02)
- Buttons: Cancel | Post Announcement (disabled until title + body filled)
- On save: creates Announcement, sets `authorId = currentUser.id`, `createdAt = today`

---

## 11. Notifications

### 11.1 Data Model

```
Notification: { id, userId, type, title, body, timestamp (ISO), read: bool, link: { tab, modalType, modalData } | null }
```

**Types:** `leave_approved` | `leave_rejected` | `violation_logged` | `violation_enforced` | `bonus_awarded` | `attendance_appeal_result` | `review_ready` | `payroll_exported`

### 11.2 Push Triggers

```js
pushNotification(setNotifications, userId, type, title, body, link)
```

| Event | Notified user | Type |
|---|---|---|
| Leave approved | leave.userId | `leave_approved` |
| Leave rejected | leave.userId | `leave_rejected` |
| Violation logged (auto or manual) | violation.userId | `violation_logged` |
| Violation enforced | violation.userId | `violation_enforced` |
| Bonus final-approved | reward.userId | `bonus_awarded` |
| Attendance appeal approved/rejected | log.userId | `attendance_appeal_result` |
| Review record created on cycle activation | record.employeeId | `review_ready` |
| Payroll exported | currentUser.id (HR who exported) | `payroll_exported` |

### 11.3 Badge Count

`bellCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length`

Red dot on bell icon when `bellCount > 0`.

### 11.4 NOTIFICATIONS Modal

- Title: "Notifications"
- Width: `max-w-2xl`
- Tabs: **All** | **Unread (N)** — filtered to `currentUser.id`, newest-first
- "Mark all read" button (visible when unread > 0)
- Scrollable card list (`max-h 420px`): type icon (color per type), bold title, body preview (2-line clamp), relative timestamp; indigo dot + tinted background for unread
- Clicking a card: marks read; if `link` present, navigates to linked tab + opens modal
- Empty state: "All caught up!" (Unread) or "No notifications yet" (All)

**Relative timestamp:** < 1 min → "just now" | < 60 min → "X min ago" | < 24h → "X hours ago" | else → "MMM D, YYYY"

### 11.5 Seed Data

8 `INITIAL_NOTIFICATIONS` spanning E001, E002, E003, E004, TL01, HR01 with mixed read/unread state.

---

## 12. Audit Log

### 12.1 Data Model

**AuditLogEntry fields:** `id, timestamp, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue`

- `id`: `AL` + timestamp + random suffix
- `timestamp`: ISO 8601 UTC
- `action`: one of `APPROVE_LEAVE`, `REJECT_LEAVE`, `CANCEL_LEAVE`, `ENFORCE_VIOLATION`, `UNDO_ENFORCEMENT`, `RETRACT_ENFORCEMENT`, `WAIVE_ATTENDANCE`, `EDIT_SALARY`, `EDIT_ATTENDANCE`, `EDIT_SHIFT`, `ADD_VIOLATION_RULE`, `DELETE_VIOLATION`, `ADD_BONUS`, `AWARD_BONUS`
- `targetType`: `"Leave"` | `"Violation"` | `"Employee"` | `"Shift"` | `"Attendance"` | `"Bonus"` | `"ViolationRule"`
- `detail`: human-readable one-line description
- `oldValue` / `newValue`: values before and after change; null if not applicable

Initial state: empty array `[]`. Entries prepended (newest first).

### 12.2 Helper Function

```js
logAudit(setAuditLog, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue)
```

Defined at module level. Called inside every `onSave` / `onConfirm` callback that mutates HR data. Read-only actions do not generate entries.

### 12.3 Trigger Points

| Action | Trigger | oldValue | newValue |
|---|---|---|---|
| `APPROVE_LEAVE` | HR/TL approves leave | previous status | `"Approved"` |
| `REJECT_LEAVE` | HR/TL rejects leave | `"Pending"` | `"Rejected"` |
| `CANCEL_LEAVE` | HR/TL cancels leave | `"Approved"` | `"Cancelled"` |
| `ENFORCE_VIOLATION` | HR enforces penalty | status before | `"Penalized (Nd)"` |
| `UNDO_ENFORCEMENT` | HR undoes enforcement | `"Penalized"` | `"Open"` |
| `RETRACT_ENFORCEMENT` | HR retracts under-review | `"Under_Review"` | `"Open"` |
| `WAIVE_ATTENDANCE` | HR/TL waives late | status before | `"Excused"` |
| `EDIT_SALARY` | HR edits base salary | old salary | new salary |
| `EDIT_ATTENDANCE` | HR/TL edits attendance | old status | new status |
| `EDIT_SHIFT` | HR/TL edits shift | `"oldIn–oldOut"` | `"newIn–newOut"` |
| `ADD_VIOLATION_RULE` | HR adds rule | null | rule name |
| `DELETE_VIOLATION` | HR deletes violation | null | null |
| `ADD_BONUS` | TL/HR nominates bonus | null | amount |
| `AWARD_BONUS` | HR approves bonus | `"Pending_HR"` | `"Awarded"` |

### 12.4 Action Badge Color Mapping

| Badge color | Actions |
|---|---|
| green | `APPROVE_LEAVE`, `WAIVE_ATTENDANCE`, `ADD_BONUS`, `AWARD_BONUS` |
| red | `REJECT_LEAVE`, `CANCEL_LEAVE`, `ENFORCE_VIOLATION`, `DELETE_VIOLATION` |
| yellow | `UNDO_ENFORCEMENT`, `RETRACT_ENFORCEMENT` |
| blue | `EDIT_SALARY`, `EDIT_ATTENDANCE`, `EDIT_SHIFT` |
| gray | `ADD_VIOLATION_RULE` |

### 12.5 Audit Log Page

**Access:** HR Admin only
**Nav icon:** ShieldCheck

Single Card: title "Audit Log" + description.

Header actions: Start date input, End date input, Export CSV button (indigo, Download icon).

**Table columns:** Timestamp (ISO truncated to seconds, `font-mono text-xs`), Actor (display name), Action (badge), Target (`targetType · targetId`; targetId omitted if null), Detail (truncated `max-w-xs`), Change (`oldValue → newValue` in monospace; `—` if both null). Old value: rose-500; arrow: slate-400; new value: emerald-600.

**Date range filter:** entries where `timestamp.slice(0, 10) ∈ [start, end]`. Either bound optional.

**Export CSV:** columns `Timestamp,Actor,Action,Target Type,Target ID,Detail,Old Value,New Value`; one row per filtered entry; downloads as `audit_log.csv`.

**Empty state:** centered icon + "No audit entries yet."

---

## 13. Org Chart

### 13.1 Tree Builder

`buildTree(users)` — pure function. Root = user with `managerId === null`. Each node: `{ user, children[] }`.

### 13.2 OrgNode Component

Defined at module level (before `App`).

- Card: `w-40`, `rounded-xl`, white/slate-800 bg
- Left-border accent: violet = HR Admin, indigo = Team Leader, slate = Employee
- Content: avatar initial circle, name, job title, department, role badge
- Click opens popover: avatar, name, job title, department, email stub, hire date, direct reports count

### 13.3 Connector Lines

Injected `<style>` block using `li::before`/`li::after` pseudo-elements for horizontal brackets; `ul ul::before` for vertical connectors. Colors: light `#cbd5e1`, dark `#475569`.

### 13.4 Legend

Row of color-coded dots above tree card: HR Admin / Team Leader / Employee.

**Access:** Team Leader, HR Admin only.

---

## 14. Settings & Configuration

Settings page consolidates all configuration panels.

**Access:** Team Leader, HR Admin

| Panel | Contents | HR Only? |
|---|---|---|
| Violation Rules | Same rule matrix as Team Performance → Disciplinary | Yes |
| Shift Templates | Same shift table as Team Time & Leaves → Shifts | No |
| Company Calendar | Holiday/rest day list + Add button | No |
| Bank Details | Payment method summary for current user; "Edit Bank Details" button → **EDIT_BANK_DETAILS modal** | No (employee sees own) |

### 14.1 EDIT_BANK_DETAILS Modal

- Title: "Edit Bank Details"
- Fields: Transfer Type (select: Internal Transfer / International Transfer / Western Union Pick-up)

**Internal Transfer fields:** Full Name, Bank Name, Account No., IBAN

**International Transfer fields:** Full Name, Country, Bank Name, Swift Code, IBAN

**Western Union fields:** Full Name, Document Type (select: National ID / Passport / Iqama), Document ID No., Nationality, Age, Country of Pick-up

- Buttons: Cancel | Save

---

## 15. Dashboard

### 15.1 Employee Dashboard

Six sub-tabs via SegmentControl: **Attendance** | **Leaves** | **Violations** | **Rewards** | **Reviews** | **Announcements**

Each sub-tab renders the employee's own data for that domain. See the respective domain sections:
- Attendance: §3.5
- Leaves: §4.4
- Violations: §6.8
- Rewards: §7.3
- Reviews: §9.6 → Employee Dashboard sub-tab
- Announcements: §10.5

### 15.2 HR Admin / Team Leader Dashboard

**Stat cards** (4):
1. Total Employees (non-HR employees count)
2. On Leave Today (approved leaves overlapping today)
3. Pending Approvals (pending leaves + pending bonus nominations)
4. Active Violations (Open or Under_Review count)

**Mini bar charts** (2):
- "Attendance This Week" — bar chart by day (Mon–Fri), value = on-time count
- "Leave Requests" — bar chart by type (Annual/Sick/Unpaid/etc.), value = count

**Pending Actions** quick-action list:
- Leaves pending approval → quick Approve / Reject buttons
- Violations under review → quick link to review

---

## 16. Key User Flows

### Flow 1: TL logs and enforces a violation
1. Team Performance → Disciplinary → "Log Violation" — select employee, rule, fill details
2. If occurrence hits threshold → VIOLATION_ALERT fires automatically
3. Click "Enforce Now" → ENFORCE_VIOLATION → confirm → `Penalized`

### Flow 2: Employee appeals an attendance record
1. Employee: Dashboard → Attendance → click Late record → VIEW_ATTENDANCE → "Appeal"
2. Fill APPEAL_ATTENDANCE → submit (`appealStatus: Pending`)
3. TL: Attendance Reports → Logs → click record → approve appeal
4. Record status → `Excused`

### Flow 3: HR processes payroll
1. Payroll page → review table for Deficit warnings
2. Click row → VIEW_RECORD — full breakdown
3. Edit salary if needed → EDIT_SALARY
4. Export CSV or HTML

### Flow 4: Employee requests annual leave
1. Employee: Dashboard → Leaves → "Request Leave" → pick dates, enter reason
2. System checks overlap — blocks if conflict
3. Manager: Team Time & Leaves → Leaves → Approve or Reject
4. Balance updates: pending → used on approval

### Flow 5: HR runs a performance review cycle
1. Performance Reviews → Templates → create/edit templates
2. Cycles → "New Cycle" → Create Draft
3. Click "Activate" → resolve any unmatched employees → confirm
4. Employees: Dashboard → Reviews → "Start Assessment" → submit
5. TL: Reviews sub-tab → "Review" for Pending_Manager records → submit
6. HR: "Finalize" for Pending_HR records → set final rating

---

*End of functional specification.*
