# Impact Map

## Feature Map

| Feature | Files involved |
|---|---|
| Attendance tracking | `app/src/App.jsx` (INITIAL_ATTENDANCE, renderAttendanceContent, renderDailyReport, renderWeeklyReport, renderMonthlyReport, EditAttendanceForm) |
| Leave management | `app/src/App.jsx` (INITIAL_LEAVES, renderLeavesContent, RequestLeaveForm, CancelLeaveForm, ReasonForm) |
| Violations & discipline | `app/src/App.jsx` (INITIAL_VIOLATIONS, INITIAL_VIOLATION_RULES, renderViolationsContent, AddViolationForm, EditViolationForm, AddViolationRuleForm, EditViolationRuleForm, EnforceViolationForm) |
| Rewards & bonuses | `app/src/App.jsx` (INITIAL_REWARDS, renderRewardsContent, AddBonusForm) |
| Payroll pre-processing | `app/src/App.jsx` (renderPayroll — HR Admin only) |
| Performance reviews | `app/src/App.jsx` (INITIAL_REVIEW_TEMPLATES, INITIAL_REVIEW_CYCLES, INITIAL_REVIEW_RECORDS, renderPerformanceReviews, ReviewTemplateForm, AddReviewCycleForm, ActivateCycleModal, SelfAssessmentForm, ManagerReviewForm, HRFinalizeForm) |
| Announcements | `app/src/App.jsx` (INITIAL_ANNOUNCEMENTS, renderAnnouncements, AddAnnouncementForm) |
| Org chart | `app/src/App.jsx` (renderOrgChart, OrgNode) |
| Notifications | `app/src/App.jsx` (INITIAL_NOTIFICATIONS, pushNotification, NotificationsInbox) |
| Audit log | `app/src/App.jsx` (INITIAL_AUDIT_LOG, logAudit, renderAuditLog) |
| Shift management | `app/src/App.jsx` (INITIAL_SHIFTS, renderShiftsContent, AddShiftForm, EditShiftForm) |
| Company calendar | `app/src/App.jsx` (INITIAL_CALENDAR, renderCalendarContent, AddHolidayForm) |
| Bank details | `app/src/App.jsx` (EditBankDetailsForm, bankDetails field on User) |
| Dark mode | `app/src/ThemeProvider.jsx`, `app/tailwind.config.js` |
| Role-based access | `app/src/App.jsx` (currentUser state, role checks throughout render functions) |
| Dashboard | `app/src/App.jsx` (renderDashboardContent, MiniBarChart, stats derivations) |
| Attendance reports | `app/src/App.jsx` (renderDailyReport, renderWeeklyReport, renderMonthlyReport, ReportHeatCell) |

## File Dependencies (canonical import graph)

```
app/src/main.jsx
  └── app/src/App.jsx
        └── app/src/ThemeProvider.jsx
        └── lucide-react (external)
        └── react (external)

app/src/ThemeProvider.jsx
  └── react (external)
  └── lucide-react (Moon, Sun)

app/src/components/Modal.jsx
  └── lucide-react (X)
  (Note: likely NOT imported by App.jsx — App.jsx defines its own Modal component inline)

app/src/components/Button.jsx
  (no imports detected — likely standalone)

app/src/components/Input.jsx
  (no imports detected — likely standalone)
```

## Blast radius notes

- **Any change to App.jsx data models** (`INITIAL_USERS`, `INITIAL_LEAVES`, etc.) affects every render function that consumes that data — essentially the entire app.
- **Any change to `logAudit` signature** affects all HR/TL actions throughout the file.
- **Any change to `pushNotification` signature** affects leave approvals, violation enforcement, reward actions, and review events.
- **`ThemeProvider.jsx`** — only 2 consumers: `App.jsx` (imports ThemeProvider + ThemeToggle) and `main.jsx` wraps App in ThemeProvider. Low blast radius.
- **`components/Modal.jsx`** — [inferred] likely unused; App.jsx has its own Modal component. Verify before editing.
