# Leave Cancellation & Refund Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow admins and team leaders to cancel approved leaves with full or partial day refunds.

**Architecture:** All changes live in `app/src/App.jsx`. Add a `CancelLeaveForm` component, register a `CANCEL_LEAVE` modal type, wire Cancel buttons into the leave table row and VIEW_RECORD modal, update the balance formula, fix overlap detection, and sync the spec doc.

**Tech Stack:** React (useState), Tailwind CSS, Lucide icons — same stack as the rest of the file.

---

## File Map

| File | Change |
|---|---|
| `app/src/App.jsx` | Add `CancelLeaveForm`, modal title entry, modal render block, Cancel buttons (×2), updated balance formula, overlap fix |
| `HR_DEMO_SPECIFICATION.md` | Add `Cancelled` status, update state machine, balance formula, modal list |

---

### Task 1: Add `CancelLeaveForm` component

**Files:**
- Modify: `app/src/App.jsx` — insert after line 809 (after the closing `};` of `ReasonForm`)

- [ ] **Step 1: Insert the component**

Find the closing `};` of `ReasonForm` (the line that ends with `};` after `return (` for that form, around line 809). Insert the following block immediately after it:

```jsx
const CancelLeaveForm = ({ leave, users, onSave, onClose }) => {
  const [refundMode, setRefundMode] = useState('full');
  const [partialDays, setPartialDays] = useState('1');
  const [reason, setReason] = useState('');

  const isAnnual = leave.type === 'Annual';
  const employeeName = users.find(u => u.id === leave.userId)?.name || 'Employee';

  const refundedDays = isAnnual
    ? (refundMode === 'full' ? leave.days : Math.max(1, Math.min(leave.days - 1, parseInt(partialDays) || 1)))
    : 0;
  const stillDeducted = leave.days - refundedDays;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      cancelReason: reason,
      ...(isAnnual && { refundedDays }),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl mb-4">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employeeName}</p>
        <p className="text-xs text-slate-500 mt-0.5">{leave.type} · {leave.startDate} → {leave.endDate} · {leave.days} days</p>
      </div>

      {isAnnual && (
        <div className="mb-4 space-y-3">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Refund</label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="refundMode" value="full" checked={refundMode === 'full'} onChange={() => setRefundMode('full')} className="accent-indigo-600" />
              <span className="text-sm text-slate-700 dark:text-slate-300">Full refund ({leave.days} days)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="refundMode" value="partial" checked={refundMode === 'partial'} onChange={() => setRefundMode('partial')} className="accent-indigo-600" />
              <span className="text-sm text-slate-700 dark:text-slate-300">Partial refund</span>
            </label>
          </div>
          {refundMode === 'partial' && (
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Days to refund</label>
              <input
                type="number"
                min="1"
                max={leave.days - 1}
                value={partialDays}
                onChange={e => setPartialDays(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
              />
            </div>
          )}
          <p className="text-xs text-slate-500">
            {refundedDays} day{refundedDays !== 1 ? 's' : ''} returned to balance
            {stillDeducted > 0 && ` · ${stillDeducted} day${stillDeducted !== 1 ? 's' : ''} still deducted`}
          </p>
        </div>
      )}

      <div className="mb-6">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Reason for Cancellation</label>
        <textarea
          required
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Please explain the reason..."
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 h-24 resize-none transition-all"
        />
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors">Confirm Cancellation</button>
      </div>
    </form>
  );
};
```

- [ ] **Step 2: Commit**

```bash
git add app/src/App.jsx
git commit -m "feat: add CancelLeaveForm component"
```

---

### Task 2: Register `CANCEL_LEAVE` modal title and render block

**Files:**
- Modify: `app/src/App.jsx` — two locations in the modal section (~lines 2905 and 2996)

- [ ] **Step 1: Add modal title entry**

Find this line (~line 2905):
```jsx
            modalConfig.type === 'REJECT_LEAVE' ? 'Reject Leave Request' :
```

Add the new line immediately after it:
```jsx
            modalConfig.type === 'CANCEL_LEAVE' ? 'Cancel Approved Leave' :
```

- [ ] **Step 2: Add modal render block**

Find this line (~line 2996):
```jsx
          {modalConfig.type === 'REJECT_LEAVE' && <ReasonForm allowAttachment={false} label="Reason for Rejection" submitText="Reject Leave" submitClass="bg-rose-600 hover:bg-rose-700" onClose={closeModal} onSave={(data) => { setLeavesData(prev => prev.map(l => l.id === modalConfig.data.id ? { ...l, status: 'Rejected', rejectReason: data.reason } : l)); closeModal(); }} />}
```

Add the following line immediately after it:
```jsx
          {modalConfig.type === 'CANCEL_LEAVE' && modalConfig.data?.leave && (
            <CancelLeaveForm
              leave={modalConfig.data.leave}
              users={usersData}
              onClose={closeModal}
              onSave={(data) => {
                setLeavesData(prev => prev.map(l =>
                  l.id === modalConfig.data.leave.id
                    ? {
                        ...l,
                        status: 'Cancelled',
                        cancelReason: data.cancelReason,
                        ...(l.type === 'Annual' && { refundedDays: data.refundedDays }),
                      }
                    : l
                ));
                closeModal();
              }}
            />
          )}
```

- [ ] **Step 3: Commit**

```bash
git add app/src/App.jsx
git commit -m "feat: register CANCEL_LEAVE modal type"
```

---

### Task 3: Add Cancel button to leave table row

**Files:**
- Modify: `app/src/App.jsx` — inside `renderLeaveRow` (~line 1491)

- [ ] **Step 1: Add the button**

Find this block inside `renderLeaveRow` (~line 1491):
```jsx
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button onClick={() => {
```

Immediately before that block (so it appears in the same `<div className="flex gap-2 ...">` container), add:
```jsx
          {currentUser?.role !== 'Employee' && leave?.status === 'Approved' && (
            <button onClick={() => openModal('CANCEL_LEAVE', { leave })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all">Cancel</button>
          )}
```

- [ ] **Step 2: Commit**

```bash
git add app/src/App.jsx
git commit -m "feat: add Cancel button to leave table row"
```

---

### Task 4: Add Cancel button to VIEW_RECORD modal

**Files:**
- Modify: `app/src/App.jsx` — inside `openLeaveReviewModal` actions (~line 1234)

- [ ] **Step 1: Add the button**

Inside `openLeaveReviewModal`, find the actions JSX. It currently ends with:
```jsx
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button type="button" onClick={() => {
                const doApprove = () => setLeavesData(prev => prev.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l));
                if (leave?.type === 'Sick' && leave?.days > 2 && !leave?.attachment) {
                  openConfirm("This sick leave exceeds 2 days but has no doctor's note attached. Approve anyway?", doApprove);
                } else {
                  openConfirm(`Approve ${usersData.find(u => u.id === leave.userId)?.name}'s leave request?`, doApprove);
                }
              }} className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]">Approve</button>
              <button type="button" onClick={() => openModal('REJECT_LEAVE', { id: leave.id })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Reject</button>
            </>
          )}
```

Add the following immediately after that closing `)}`:
```jsx
          {currentUser?.role !== 'Employee' && leave?.status === 'Approved' && (
            <button type="button" onClick={() => { closeModal(); openModal('CANCEL_LEAVE', { leave }); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Cancel leave</button>
          )}
```

- [ ] **Step 2: Commit**

```bash
git add app/src/App.jsx
git commit -m "feat: add Cancel leave button to VIEW_RECORD modal"
```

---

### Task 5: Update leave balance formula

**Files:**
- Modify: `app/src/App.jsx` — balance calculation block (~lines 2316–2323)

- [ ] **Step 1: Replace the balance block**

Find this exact block (~line 2316):
```jsx
    const annualLeaveEntitlement = 14;
    const approvedLeaveDays = myLeaves
      .filter(l => l.status === 'Approved' && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0), 0);
    const pendingAnnualDays = myLeaves
      .filter(l => l.status?.includes('Pending') && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0), 0);
    const leaveBalance = annualLeaveEntitlement - approvedLeaveDays;
    const projectedBalance = leaveBalance - pendingAnnualDays;
```

Replace it with:
```jsx
    const annualLeaveEntitlement = 14;
    const approvedLeaveDays = myLeaves
      .filter(l => l.status === 'Approved' && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0), 0);
    const cancelledLeaveDaysUsed = myLeaves
      .filter(l => l.status === 'Cancelled' && l.type === 'Annual')
      .reduce((sum, l) => sum + ((l.days || 0) - (l.refundedDays ?? (l.days || 0))), 0);
    const pendingAnnualDays = myLeaves
      .filter(l => l.status?.includes('Pending') && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0), 0);
    const leaveBalance = annualLeaveEntitlement - approvedLeaveDays - cancelledLeaveDaysUsed;
    const projectedBalance = leaveBalance - pendingAnnualDays;
```

- [ ] **Step 2: Update the subtitle text**

Find this line (~line 2338):
```jsx
                <p className="text-xs text-slate-400 mt-2">{approvedLeaveDays} of {annualLeaveEntitlement} approved</p>
```

Replace with:
```jsx
                <p className="text-xs text-slate-400 mt-2">{approvedLeaveDays + cancelledLeaveDaysUsed} of {annualLeaveEntitlement} used</p>
```

- [ ] **Step 3: Commit**

```bash
git add app/src/App.jsx
git commit -m "feat: update leave balance formula to account for cancelled leaves"
```

---

### Task 6: Fix overlap detection to exclude cancelled leaves

**Files:**
- Modify: `app/src/App.jsx` — REQUEST_LEAVE modal render (~line 2988)

- [ ] **Step 1: Update the filter**

Find this line (~line 2988):
```jsx
              existingLeaves={leavesData.filter(l => l.userId === currentUserId && l.status !== 'Rejected')}
```

Replace with:
```jsx
              existingLeaves={leavesData.filter(l => l.userId === currentUserId && l.status !== 'Rejected' && l.status !== 'Cancelled')}
```

- [ ] **Step 2: Commit**

```bash
git add app/src/App.jsx
git commit -m "fix: exclude cancelled leaves from overlap detection"
```

---

### Task 7: Update HR_DEMO_SPECIFICATION.md

**Files:**
- Modify: `HR_DEMO_SPECIFICATION.md`

- [ ] **Step 1: Update the leave data model fields section**

Find the leave fields section (~line 107):
```
**Fields:** `id, userId, type, startDate, endDate, days, status, reason, attachment, rejectionReason`
```

Replace with:
```
**Fields:** `id, userId, type, startDate, endDate, days, status, reason, attachment, rejectionReason, cancelReason, refundedDays`
```

- [ ] **Step 2: Update the leave status values**

Find (~line 110):
```
- `status`: `"Pending_Manager"` | `"Approved"` | `"Rejected"`
```

Replace with:
```
- `status`: `"Pending_Manager"` | `"Approved"` | `"Rejected"` | `"Cancelled"`
- `cancelReason`: string — present on all `Cancelled` leaves
- `refundedDays`: number — present on `Cancelled` Annual leaves only; days returned to balance
```

- [ ] **Step 3: Update section 8.4 Leave State Machine**

Find (~line 724):
```
Pending_Manager → Approved (TL/HR approves)
               → Rejected (TL/HR rejects, reason required)
```

Replace with:
```
Pending_Manager → Approved   (TL/HR approves)
               → Rejected   (TL/HR rejects, reason required)
Approved        → Cancelled  (TL/HR cancels, reason required)
```

- [ ] **Step 4: Update the balance calculation**

Find (~line 729):
```
**Leave balance calculation**:
- Total entitlement: 14 days (Annual only)
- Used: sum of `days` for `status === 'Approved'` Annual leaves
- Pending: sum of `days` for `status === 'Pending_Manager'` Annual leaves
- Remaining: `14 − used − pending`
```

Replace with:
```
**Leave balance calculation**:
- Total entitlement: 14 days (Annual only)
- Used: sum of `days` for `status === 'Approved'` Annual leaves
- Cancelled used: sum of `(days − refundedDays)` for `status === 'Cancelled'` Annual leaves
- Pending: sum of `days` for `status === 'Pending_Manager'` Annual leaves
- Remaining: `14 − used − cancelledUsed − pending`
- Full cancel stores `refundedDays = leave.days` (zero net deduction)
- Partial cancel stores `refundedDays = N` where `1 ≤ N < leave.days`
```

- [ ] **Step 5: Add CANCEL_LEAVE modal to the modal list**

Find the REJECT_LEAVE modal entry in the spec (around the modal definitions section) and add after it:

```
**CANCEL_LEAVE modal**
**Shows**: Read-only leave summary (employee, type, dates, days). For Annual leaves: refund selector (Full refund / Partial refund) with days-to-refund input (min 1, max days−1) when partial is chosen, and a helper line showing days returned vs. still deducted. Reason textarea (required for all leave types).
**Effect**: Sets leave `status` to `Cancelled`, stores `cancelReason`. For Annual leaves, stores `refundedDays` (= `leave.days` for full, user-entered value for partial).
**Visible to**: TL and HR_Admin only, on `Approved` leaves
**Buttons**: Cancel | Confirm Cancellation (red)
```

- [ ] **Step 6: Add overlap detection note**

In section 8.4, after the overlap detection sentence, add:

```
Cancelled leaves are excluded from overlap detection (same behaviour as Rejected).
```

- [ ] **Step 7: Commit**

```bash
git add HR_DEMO_SPECIFICATION.md
git commit -m "docs: update spec for leave cancellation feature"
```
