# Modules

## Pages / Render functions (all in App.jsx)

| Tab ID | Render function | Line (approx) | Who sees it |
|---|---|---|---|
| `dashboard` | `renderDashboardContent()` | ~3159 | All roles |
| `time_leaves` | `renderTimeAndLeaves()` | ~2656 | All roles |
| `reports` | `renderAttendanceReports()` | ~3029 | All roles |
| `performance` | `renderPerformance()` | ~3148 | All roles |
| `performance_reviews` | `renderPerformanceReviews()` | ~3667 | All roles |
| `announcements` | `renderAnnouncements()` | ~3811 | All roles |
| `org_chart` | `renderOrgChart()` | ~3854 | All roles |
| `payroll` | `renderPayroll()` | ~3569 | HR Admin only |
| `audit_log` | `renderAuditLog()` | ~3054 | HR Admin only |
| `settings` | `renderSettings()` | ~3137 | HR Admin only |

## Sub-tabs within pages

**Time & Leaves (`time_leaves`):**
- Attendance (renderAttendanceContent)
- Leaves (renderLeavesContent)
- Shifts (renderShiftsContent — HR Admin only)
- Calendar (renderCalendarContent — HR Admin only)
- Violations (renderViolationsContent)
- Rewards (renderRewardsContent)
- Directory (renderDirectoryContent)

**Attendance Reports:**
- Daily (renderDailyReport)
- Weekly (renderWeeklyReport)
- Monthly (renderMonthlyReport)

## UI components (defined in App.jsx)

| Component | Line (approx) | Purpose |
|---|---|---|
| `ReportHeatCell` | 91 | Color-coded attendance grid cell with tooltip |
| `Badge` | 418 | Status badge (colored pill) |
| `Card` | 434 | Section card wrapper |
| `ClickableRow` | 456 | Table row with click handler |
| `EmptyState` | 469 | Empty table placeholder |
| `Modal` | 478 | Generic modal wrapper (local version) |
| `MiniBarChart` | 493 | Inline bar chart for dashboard |
| `SegmentControl` | 517 | Segmented button control |
| `OrgNode` | 1704 | Recursive org chart node |
| `NotificationsInbox` | 1781 | Notifications panel |

## Form/modal components (defined in App.jsx)

| Component | Line (approx) | Purpose |
|---|---|---|
| `AddViolationRuleForm` | 536 | Add violation rule |
| `EditViolationRuleForm` | 564 | Edit violation rule |
| `AddViolationForm` | 602 | Log a violation against employee |
| `EditViolationForm` | 663 | Edit violation |
| `AddShiftForm` | 681 | Add shift template |
| `EditShiftForm` | 716 | Edit shift template |
| `AddHolidayForm` | 763 | Add calendar event/holiday |
| `RequestLeaveForm` | 813 | Employee leave request |
| `ReasonForm` | 912 | Generic reason/excuse text form |
| `CancelLeaveForm` | 939 | Cancel approved/pending leave |
| `EnforceViolationForm` | 1024 | Enforce penalty on violation |
| `AddBonusForm` | 1089 | Add bonus/reward |
| `EditBankDetailsForm` | 1120 | Edit employee bank details |
| `EditSalaryForm` | 1227 | Edit employee base salary |
| `EditAttendanceForm` | 1263 | HR edit attendance record |
| `ReviewRatingInput` | 1317 | Star rating input for reviews |
| `CompetencyListEditor` | 1329 | Review template competency editor |
| `JobTitleTagEditor` | 1355 | Review template job title tag editor |
| `ReviewTemplateForm` | 1377 | Create/edit review template |
| `AddReviewCycleForm` | 1416 | Create review cycle |
| `AddAnnouncementForm` | 1465 | Create announcement |
| `ActivateCycleModal` | 1508 | Activate a review cycle |
| `SelfAssessmentForm` | 1581 | Employee self-assessment submission |
| `ManagerReviewForm` | 1611 | Manager review submission |
| `HRFinalizeForm` | 1654 | HR finalization of review |

## External components (app/src/components/)

| Component | Used? | Purpose |
|---|---|---|
| `Button.jsx` | [inferred] likely unused | Generic button |
| `Input.jsx` | [inferred] likely unused | Generic input |
| `Modal.jsx` | [inferred] likely unused | Generic modal (App.jsx has its own) |

## Shared Types (data models)

| Model | Key fields | Defined at |
|---|---|---|
| User | id, name, role, department, managerId, status, hireDate, baseSalary, shiftId, jobTitle, bankDetails | App.jsx:12 |
| Shift | id, name, clockIn, clockOut, days, gracePeriod, isDefault | App.jsx:24 |
| CalendarEvent | id, name, startDate, endDate, type | App.jsx:30 |
| ViolationRule | id, name, severity, threshold, penaltyDays | App.jsx:38 |
| Violation | id, userId, ruleId, date, status, deductionDays, loggedDetails, loggedAttachment, customViolationType | App.jsx:45 |
| AttendanceRecord | id, userId, date, clockIn, clockOut, status, notes, reason, appealStatus, appealReason, shiftId | App.jsx:128 |
| Leave | id, userId, type, startDate, endDate, status, days, reason, attachment | App.jsx:192 |
| Reward | id, userId, type, category, date, status, amount, reason | App.jsx:205 |
| ReviewTemplate | id, name, jobTitles, competencies | App.jsx:220 |
| ReviewCycle | id, name, period, startDate, endDate, status, createdAt | App.jsx:226 |
| ReviewRecord | id, cycleId, employeeId, managerId, templateId, status, selfAssessment, managerReview, hrFeedback | App.jsx:231 |
| Announcement | id, title, body, priority, audience, authorId, createdAt | App.jsx:50 |
| Notification | id, userId, type, title, body, timestamp, read, link | App.jsx:269 |
| AuditLog | id, timestamp, actorId, actorName, action, targetType, targetId, detail, oldValue, newValue | App.jsx:252 |

## Cross-File Deps

```
main.jsx → App.jsx (default import)
main.jsx → ThemeProvider.jsx (no — ThemeProvider imported inside App.jsx)
App.jsx → ThemeProvider.jsx (ThemeProvider, ThemeToggle)
App.jsx → lucide-react (many icons)
App.jsx → react (useState, useMemo, useEffect)
ThemeProvider.jsx → react (createContext, useContext, useState, useEffect)
ThemeProvider.jsx → lucide-react (Moon, Sun)
```
