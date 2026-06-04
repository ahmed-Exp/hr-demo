# Functions

## Search Index — all exported / top-level functions

### Pure utility functions (App.jsx, top section)

| Function | Line | Signature | Purpose |
|---|---|---|---|
| `parse12hToMins` | 59 | `(t: string) → number\|null` | Parse "HH:MM AM/PM" → total minutes |
| `calcWorkedHours` | 68 | `(clockIn, clockOut) → number\|null` | Hours between two time strings |
| `_parseDate` | 73 | `(dateStr: string) → Date` | "YYYY-MM-DD" → Date object |
| `_fmtDate` | 74 | `(d: Date) → string` | Date → "YYYY-MM-DD" |
| `dateDayName` | 75 | `(dateStr: string) → string` | Date → short day name "Mon"–"Sun" |
| `fmtDateShort` | 76 | `(dateStr: string) → string` | Date → "May 21" |
| `fmtDateFull` | 77 | `(dateStr: string) → string` | Date → "Thu, May 21, 2026" |
| `satWeekStart` | 78 | `(dateStr: string) → string` | Get Saturday start of week containing date |
| `shiftDate` | 84 | `(dateStr: string, days: number) → string` | Offset a date by N days |
| `exportToCSV` | 301 | `(filename, rows) → void` | Download rows as CSV file |
| `exportToHTML` | 325 | `(filename, title, rows) → void` | Download rows as styled HTML report |
| `logAudit` | 254 | `(setAuditLog, actorId, actorName, action, targetType, targetId, detail, oldValue?, newValue?) → void` | Prepend audit log entry |
| `pushNotification` | 280 | `(setNotifications, userId, type, title, body, link?) → void` | Append notification to user's inbox |
| `formatRelativeTime` | 290 | `(timestamp: string) → string` | ISO timestamp → "X min ago" style |

### IIFE data generators

| Name | Line | Purpose |
|---|---|---|
| `INITIAL_ATTENDANCE` | 128 | Generates deterministic demo attendance records for Apr 1–May 19 2026 using seeded PRNG |
| `_sr` | 119 | Seeded pseudo-random function — `sin(seed)*10000 % 1` |
| `_p2` | 120 | Zero-pad number to 2 digits |
| `_t12` | 121 | Total minutes → "HH:MM AM/PM" string |

### ThemeProvider exports (ThemeProvider.jsx)

| Export | Type | Purpose |
|---|---|---|
| `ThemeProvider` | Component | Context provider; persists theme to localStorage |
| `useTheme` | Hook | `() → { isDark, setIsDark }` |
| `ThemeToggle` | Component | Sun/Moon button; calls `setIsDark` |

### Additional helpers (App.jsx, module-level)

| Function | Line | Purpose |
|---|---|---|
| `maskAccountNo` | 373 | Masks account number for display (last 4 digits visible) |
| `getViolationTypeDisplay` | 593 | Returns display label for violation; uses `customViolationType` for VR_ELSE rules |
| `buildTree` | 1694 | Builds recursive org tree from flat `users` array (root = user with no managerId) |
| `BANK_TYPE_LABELS` | 379 | Map: `{ internal, international, western_union }` → display labels |
| `PRIORITY_BADGE_CLASSES` | 1459 | Map: `{ info, important, urgent }` → Tailwind class strings for announcement badges |

### App component helpers (inside App, ~line 1911+)

| Function | Line | Purpose |
|---|---|---|
| `getVisibleUsers` | 1912 | RBAC filter: HR=all, TL=self+team, Employee=self only |
| `filterData` | 1920 | Filter any `userId`-keyed dataset to `visibleUserIds` |
| `buildViolationDetailFields` | 1927 | Build field list for violation VIEW_RECORD modal |
| `openAttendanceAppealReviewModal` | 1945 | Open VIEW_RECORD for attendance appeal with approve/reject actions |
| `openLeaveReviewModal` | 1983 | Open VIEW_RECORD for leave request with approve/reject/cancel actions |
| `openViolationReviewModal` | 2027 | Open VIEW_RECORD for violation with enforce/excuse/appeal actions |
| `openModal` | 1894 | `(type, data?) → void` — set `modalConfig` to open |
| `closeModal` | 1895 | Clear `modalConfig` and `confirmAction` |
| `openConfirm` | 1896 | Open CONFIRM modal with message + callback |
| `getStatusCellInfo` | 2668 | `(userId, dateStr, shift) → { type, rec?, leave?, hours? }` — core attendance status computation for reports |
| `reportStatusBadge` | 2684 | `(type) → JSX` — colored badge for report status types |
| `avgRatings` | 3660 | `(ratings) → string|null` — average of rating object values |
| `getAnnouncementsForUser` | 3800 | Filter announcements by `audience` field (all / department / team:managerId) |

### Modal type constants (passed to openModal)

All modal types in the system:

| Type | Trigger | Data passed |
|---|---|---|
| `VIEW_RECORD` | Various clickable rows | `{ title, icon, description, fields[], actions? }` |
| `VIEW_REASON` | "View Reason/Excuse/Appeal/Rejection" buttons | `{ title, text, attachment? }` |
| `VIEW_ATTENDANCE` | Attendance row click | attendance record object |
| `VIEW_BONUS` | Bonus row click | reward object |
| `VIEW_REVIEW` | Review record row click | review record object |
| `VIEW_CYCLE` | Cycle row click | cycle object |
| `CONFIRM` | `openConfirm()` | `{ message, action }` in confirmAction state |
| `EXPORT_SUCCESS` | After CSV/HTML export | — |
| `REQUEST_LEAVE` | Dashboard/Leave tab | — |
| `REJECT_LEAVE` | Leave review | `{ id }` |
| `CANCEL_LEAVE` | Leave review (approved) | `{ leave }` |
| `ADD_VIOLATION` | Violations tab | — |
| `EDIT_VIOLATION` | Violation row | violation object |
| `DELETE_VIOLATION` | Violation row | `{ id }` |
| `ENFORCE_VIOLATION` | Violation review | `{ violation, rule }` |
| `VIOLATION_ALERT` | Violation row simulate button | `{ user, rule, violationLabel }` |
| `ADD_VIOLATION_RULE` | Settings/Violations | — |
| `EDIT_VIOLATION_RULE` | Rule row | rule object |
| `ADD_EXCUSE` | Attendance/Violation | `{ id }` (violationId) |
| `APPEAL_VIOLATION` | Penalized violation | `{ id }` |
| `APPEAL_ATTENDANCE` | Late/Absent attendance | `{ id }` |
| `REJECT_ATTENDANCE_APPEAL` | Attendance appeal review | `{ id }` |
| `EDIT_ATTENDANCE` | Attendance row (HR) | attendance record |
| `WAIVE_ATTENDANCE` | Late/Absent row (TL/HR) | attendance record |
| `ADD_SHIFT` | Settings/Scheduling | — |
| `EDIT_SHIFT` | Shift row | shift object |
| `ADD_HOLIDAY` | Settings/Calendar | — |
| `ADD_BONUS` | Rewards tab | — |
| `EDIT_SALARY` | Payroll row (HR) | user object |
| `EDIT_BANK_DETAILS` | Directory row | user object |
| `ADD_REVIEW_CYCLE` | Performance Reviews/Cycles | — |
| `ACTIVATE_CYCLE` | Draft cycle | cycle object |
| `CLOSE_CYCLE` | Active cycle | cycle object |
| `ADD_REVIEW_TEMPLATE` | Performance Reviews/Templates | — |
| `EDIT_REVIEW_TEMPLATE` | Template row | template object |
| `SELF_ASSESSMENT` | Review record (Employee) | review record |
| `MANAGER_REVIEW` | Review record (Pending_Manager) | review record |
| `HR_FINALIZE` | Review record (Pending_HR) | review record |
| `ADD_ANNOUNCEMENT` | Announcements tab | — |

## Important functions (called from 3+ places)

| Function | Called from | Notes |
|---|---|---|
| `logAudit` | Throughout App — all HR/TL actions | Every significant state mutation logs here |
| `pushNotification` | Throughout App — leave, violation, reward, review events | Paired with logAudit on most events |
| `parse12hToMins` | calcWorkedHours, attendance report renders, shift comparisons | Core time parsing |
| `exportToCSV` | Payroll, attendance reports | CSV download |
| `fmtDateShort` / `fmtDateFull` | Throughout render functions | Date display |
| `_parseDate` | Most date comparisons and displays | Internal date parsing |
