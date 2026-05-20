# Leave Cancellation & Refund — Design Spec

**Date:** 2026-05-19  
**Status:** Approved for implementation

---

## Summary

Admins and team leaders can cancel an already-approved leave. Cancellation optionally refunds leave days back to the employee's balance. The feature is restricted to `Approved` leaves and is only actionable by non-Employee roles.

---

## Data Model

Two new optional fields added to leave records:

| Field | Type | When present |
|---|---|---|
| `cancelReason` | `string` | All cancellations |
| `refundedDays` | `number` | Annual leave cancellations only |

New status value: `'Cancelled'`

**Full state machine:**
```
Pending_Manager → Approved   (TL/HR approves)
               → Rejected   (TL/HR rejects, reason required)
Approved        → Cancelled  (TL/HR cancels, reason required)
```

---

## Balance Formula

Annual leave balance is recalculated to account for cancelled leaves:

```
balance = 14
  − sum(days | status === 'Approved' && type === 'Annual')
  − sum((days − refundedDays) | status === 'Cancelled' && type === 'Annual')
```

- **Full cancel:** `refundedDays = leave.days` → zero deduction, all days returned.
- **Partial cancel:** `refundedDays = N` (where `1 ≤ N < leave.days`) → `days − N` still deducted.
- **Non-Annual cancel:** no `refundedDays` field, no balance impact.

---

## Modal: `CANCEL_LEAVE`

**Title:** "Cancel Approved Leave"

**Trigger:** `openModal('CANCEL_LEAVE', { leave })` — passes the full leave object.

### Form layout

1. **Read-only summary** (not editable):
   - Employee name · Leave type · Date range · Total days

2. **Refund section** (Annual leave only):
   - Two radio options:
     - "Full refund (X days)" — default selected
     - "Partial refund"
   - If "Partial refund" selected: number input `Days to refund`
     - min: 1, max: `leave.days − 1`, integer only
   - Helper line: `"X days returned to balance · Y days still deducted"`
   - Non-Annual leaves: refund section hidden entirely.

3. **Reason textarea** (required — submit disabled if empty)

4. **Buttons:** Cancel | Confirm Cancellation (rose/red)

### On submit

```js
setLeavesData(prev => prev.map(l =>
  l.id === leave.id
    ? {
        ...l,
        status: 'Cancelled',
        cancelReason: reason,
        ...(l.type === 'Annual' && { refundedDays: isFullRefund ? l.days : parseInt(partialDays) }),
      }
    : l
));
closeModal();
```

---

## Button Placement

Cancel button condition: `role !== 'Employee'` AND `leave.status === 'Approved'`

**1. Leave table row (Actions column)**
- Rose-styled inline button: `"Cancel"`
- Same position as Approve/Reject buttons on pending leaves

**2. VIEW_RECORD modal (actions area)**
- Rose button alongside "View reason"
- Same condition as above

---

## Status Badge

| Status | Badge variant |
|---|---|
| `Cancelled` | gray |

---

## Table Layout

Cancelled leaves remain in the **main active table** — no dedicated section. Gray `Cancelled` badge distinguishes them. (Cancellations are rare; a dedicated section would add noise for minimal value.)

---

## Spec: Unchanged Behaviours

- Overlap detection: cancelled leaves are treated the same as rejected (excluded from overlap checks on new leave requests)
- Reports/heatmap: cancelled leaves do NOT render as "On Leave" — treat as absent or off for the date
- The existing Rejected section is not renamed; cancelled leaves don't go there
