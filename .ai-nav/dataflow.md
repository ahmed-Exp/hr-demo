# Data Flow

## Architecture overview

**Fully client-side, no backend.** All data lives in React `useState` inside the `App` component. No API calls, no localStorage persistence for data (only theme preference is persisted).

```
INITIAL_* constants (App.jsx top)
    ↓ useState initialization
App component state
    ↓ props
Render functions (renderDashboard, renderTimeAndLeaves, etc.)
    ↓ props
Form/modal components → call setState handlers → update App state
```

## State variables (App component, line 1852+)

| State | Setter | Initial value | Notes |
|---|---|---|---|
| `activeTab` | `setActiveTab` | `'dashboard'` | Drives page routing |
| `settingsSection` | `setSettingsSection` | `'directory'` | Sub-section within Settings |
| `currentUserId` | `setCurrentUserId` | `'E001'` | Role switcher — no real auth |
| `clockedIn` | `setClockedIn` | `false` | Demo-only toggle on dashboard |
| `isProfileOpen` | `setIsProfileOpen` | `false` | Profile dropdown visibility |
| `subTab` | `setSubTab` | `{ employee_dashboard: 'attendance', time_leaves: 'leaves', scheduling: 'shifts', performance: 'disciplinary', reports: 'daily', performance_reviews: 'cycles' }` | Per-page sub-tab state (object) |
| `reportDate` | `setReportDate` | `REPORT_TODAY` | Daily report date picker |
| `reportWeekStart` | `setReportWeekStart` | `satWeekStart(REPORT_TODAY)` | Weekly report week start (Saturday) |
| `reportMonth` | `setReportMonth` | `'2026-05'` | Monthly report month picker |
| `usersData` | `setUsersData` | `INITIAL_USERS` | |
| `shifts` | `setShifts` | `INITIAL_SHIFTS` | |
| `calendar` | `setCalendar` | `INITIAL_CALENDAR` | |
| `violationRules` | `setViolationRules` | `INITIAL_VIOLATION_RULES` | |
| `violationsData` | `setViolationsData` | `INITIAL_VIOLATIONS` | |
| `attendanceData` | `setAttendanceData` | `INITIAL_ATTENDANCE` | |
| `attendanceLogRange` | `setAttendanceLogRange` | `{ start: '2026-05-18', end: '2026-05-24' }` | Team attendance tab date range |
| `leavesData` | `setLeavesData` | `INITIAL_LEAVES` | |
| `rewardsData` | `setRewardsData` | `INITIAL_REWARDS` | |
| `reviewTemplates` | `setReviewTemplates` | `INITIAL_REVIEW_TEMPLATES` | |
| `reviewCycles` | `setReviewCycles` | `INITIAL_REVIEW_CYCLES` | |
| `reviewRecords` | `setReviewRecords` | `INITIAL_REVIEW_RECORDS` | |
| `notifications` | `setNotifications` | `INITIAL_NOTIFICATIONS` | |
| `auditLog` | `setAuditLog` | `INITIAL_AUDIT_LOG` | Starts empty; populated by actions |
| `auditFilterStart` | `setAuditFilterStart` | `''` | Audit log date filter |
| `auditFilterEnd` | `setAuditFilterEnd` | `''` | Audit log date filter |
| `announcements` | `setAnnouncements` | `INITIAL_ANNOUNCEMENTS` | |
| `announcementReads` | `setAnnouncementReads` | `INITIAL_ANNOUNCEMENT_READS` | `[]` initially |
| `modalConfig` | `setModalConfig` | `{ isOpen: false, type: null, data: null }` | Single modal slot |
| `confirmAction` | `setConfirmAction` | `null` | `{ message, action }` for CONFIRM modal |
| `showRulesMatrix` | `setShowRulesMatrix` | `false` | Violations rules matrix toggle |
| `myRecordsRange` | `setMyRecordsRange` | `{ start: '2026-05-18', end: '2026-05-24' }` | Dashboard personal attendance date range |

## Key derived state (useMemo)

- Leave balance calculations per user (annual/sick days used vs. allocated)
- Payroll preview — computes deductions from violations, leave without pay, etc.
- Attendance summary stats for dashboard
- Filtered/sorted views of lists

## Side effects (useEffect)

- Redirect non-HR users away from payroll tab (App.jsx:1904)
- Theme persistence in localStorage (ThemeProvider.jsx)

## INITIAL_ATTENDANCE generation

Generated at module load time via an IIFE (~line 128–190). Uses a seeded pseudo-random function (`_sr`) to produce deterministic demo data for the date range `2026-04-01` to `REPORT_TODAY` (`2026-05-19`). Includes hardcoded overrides for specific employee+date keys.

## Audit logging

`logAudit(setAuditLog, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue)` — prepends to auditLog state. Called throughout App when HR/TL takes an action.

## Notification push

`pushNotification(setNotifications, userId, type, title, body, link)` — appends to notifications state. Called alongside logAudit on significant events.

## RBAC data filtering (line 1911–1925)

```js
getVisibleUsers():
  HR_Admin → all usersData
  Team_Leader → self + direct reports (managerId === currentUser.id)
  Employee → [currentUser] only

visibleUserIds = visibleUsers.map(u => u.id)
filterData(data) → data.filter(item => visibleUserIds.includes(item.userId))

// Applied derived filtered arrays:
attendance = filterData(attendanceData)
leaves = filterData(leavesData)
violations = filterData(violationsData)
rewards = filterData(rewardsData)
```

## Nav items and role gating (line 3904)

| Tab ID | Label | Roles with access |
|---|---|---|
| `dashboard` | Dashboard | All |
| `time_leaves` | Team Time & Leaves | Team_Leader, HR_Admin |
| `reports` | Attendance Reports | Team_Leader, HR_Admin |
| `performance` | Team Performance | Team_Leader, HR_Admin |
| `performance_reviews` | Performance Reviews | Team_Leader, HR_Admin |
| `announcements` | Announcements | Team_Leader, HR_Admin |
| `org_chart` | Org Chart | Team_Leader, HR_Admin |
| `payroll` | Payroll | HR_Admin only |
| `settings` | Settings | Team_Leader, HR_Admin |
| `audit_log` | Audit Log | HR_Admin only |

Employees only see Dashboard (+ notification bell, profile dropdown, theme toggle).

## Payroll calculation (line 3570)

```
dailyRate = baseSalary / 30
deductionAmount = sum(penalized violations' deductionDays) * dailyRate
bonusAmount = sum(awarded rewards' amount)
net = baseSalary - deductionAmount + bonusAmount
```

Deficit shown when `net < 0`.

## Leave balance calculation (line 3166)

```
annualLeaveEntitlement = 14
approvedLeaveDays = sum(Approved Annual leaves' days - holidayRefundDays)
cancelledLeaveDaysUsed = sum(Cancelled Annual leaves' (days - refundedDays))
leaveBalance = 14 - approvedLeaveDays - cancelledLeaveDaysUsed
projectedBalance = leaveBalance - pendingAnnualDays
```

## getStatusCellInfo (line 2668)

Core function for attendance reports. Returns `{ type, rec?, leave?, hours? }` where `type` is:
- `off` — not a work day for this shift, or public holiday
- `future` — date is after `REPORT_TODAY`
- `leave` — approved leave exists for this date
- `absent` — no attendance record (workday, not on leave)
- `present` — clockIn present, on time
- `late` — clockIn present, exceeded grace period

Weeks run Saturday → Friday in weekly report.
