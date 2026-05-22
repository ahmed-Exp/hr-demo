import React, { useState, useMemo, useEffect } from 'react';
import {
  Users, Clock, CalendarDays, AlertTriangle, Award,
  DollarSign, LayoutDashboard, CheckCircle2, XCircle,
  Clock4, Briefcase, FileText, Bell, UserCircle, ChevronDown, Activity,
  Calendar, Settings, Edit, Trash2, Plus, MessageSquare, Download, FileCode, Check, ShieldAlert,
  Paperclip, BarChart3, ChevronLeft, ChevronRight, TrendingUp, ClipboardList, Star, X, Megaphone, Network, ShieldCheck
} from 'lucide-react';
import { ThemeProvider, ThemeToggle } from './ThemeProvider';

// --- INITIAL DATA ---
const INITIAL_USERS = [
  { id: 'E001', name: 'Sarah Connor', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-01-15', baseSalary: 5000, shiftId: 'SH1', jobTitle: 'Frontend Engineer', bankDetails: { type: 'internal', fullName: 'Sarah Connor', bankName: 'Bank of America', accountNo: '987654321098', iban: 'SA4420000001234567890123' } },
  { id: 'E002', name: 'John Smith', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-06-01', baseSalary: 4500, shiftId: 'SH2', jobTitle: 'Backend Engineer', bankDetails: { type: 'internal', fullName: 'John Smith', bankName: 'Chase Bank', accountNo: '123456789012', iban: 'SA0380000000608010167519' } },
  { id: 'E003', name: 'Kyle Reese', role: 'Employee', department: 'Marketing', managerId: 'TL02', status: 'Active', hireDate: '2024-02-10', baseSalary: 4800, shiftId: 'SH1', jobTitle: 'Marketing Specialist', bankDetails: { type: 'western_union', fullName: 'Kyle Reese', documentType: 'Passport', documentId: 'P9834521', nationality: 'American', age: 32 } },
  { id: 'E004', name: 'Derek Reese', role: 'Employee', department: 'Marketing', managerId: 'TL02', status: 'Active', hireDate: '2024-03-15', baseSalary: 4200, shiftId: 'SH1', jobTitle: 'Content Writer', bankDetails: null },
  { id: 'E005', name: 'Miles Dyson', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2022-11-01', baseSalary: 6000, shiftId: 'SH1', jobTitle: 'Backend Engineer', bankDetails: null },
  { id: 'E006', name: 'Tarissa Dyson', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-08-20', baseSalary: 5500, shiftId: 'SH1', jobTitle: 'Frontend Engineer', bankDetails: null },
  { id: 'TL01', name: 'Marcus Wright', role: 'Team_Leader', department: 'Engineering', managerId: 'HR01', status: 'Active', hireDate: '2021-03-10', baseSalary: 8000, shiftId: 'SH1', jobTitle: 'Engineering Manager', bankDetails: { type: 'internal', fullName: 'Marcus Wright', bankName: 'Wells Fargo', accountNo: '112233445566', iban: 'SA7060000001122334455667' } },
  { id: 'TL02', name: 'James Gordon', role: 'Team_Leader', department: 'Marketing', managerId: 'HR01', status: 'Active', hireDate: '2022-05-12', baseSalary: 7800, shiftId: 'SH1', jobTitle: 'Marketing Manager', bankDetails: null },
  { id: 'HR01', name: 'Eleanor Vance', role: 'HR_Admin', department: 'Human Resources', managerId: null, status: 'Active', hireDate: '2019-11-20', baseSalary: 9500, shiftId: 'SH1', jobTitle: 'HR Administrator', bankDetails: { type: 'international', fullName: 'Eleanor Vance', country: 'United Kingdom', bankName: 'Barclays', swiftCode: 'BARCGB22', iban: 'GB29BARC20201530093459' } },
];

const INITIAL_SHIFTS = [
  { id: 'SH1', name: 'Standard Day (Default)', clockIn: '09:00 AM', clockOut: '05:00 PM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], isDefault: true, gracePeriod: 15 },
  { id: 'SH2', name: 'Early Bird', clockIn: '07:00 AM', clockOut: '03:00 PM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], gracePeriod: 15 },
  { id: 'SH3', name: 'Weekend Shift', clockIn: '09:00 AM', clockOut: '05:00 PM', days: ['Sat', 'Sun'], gracePeriod: 10 },
];

const INITIAL_CALENDAR = [
  { id: 'C1', startDate: '2026-01-01', endDate: '2026-01-01', name: 'New Year\'s Day', type: 'Public Holiday' },
  { id: 'C2', startDate: '2026-12-25', endDate: '2026-12-31', name: 'Winter Break', type: 'Company Rest Day' },
];

/** Matrix-only rules use automatic penalty on enforce. This id is the "Else" path with manual days. */
const ELSE_VIOLATION_RULE_ID = 'VR_ELSE';

const INITIAL_VIOLATION_RULES = [
  { id: 'VR1', name: 'Late Check-in', severity: 'Minor', threshold: 3, penaltyDays: 0.5 },
  { id: 'VR2', name: 'Unauthorized Absence', severity: 'Major', threshold: 1, penaltyDays: 1 },
  { id: 'VR3', name: 'Dress Code Violation', severity: 'Minor', threshold: 2, penaltyDays: 0 },
  { id: ELSE_VIOLATION_RULE_ID, name: 'Else (manual penalty)', severity: 'Manual', threshold: 1, penaltyDays: 0 },
];

const INITIAL_VIOLATIONS = [
  { id: 'V1', userId: 'E002', ruleId: 'VR1', date: '2026-05-07', status: 'Open', deductionDays: 0, loggedDetails: 'Late check-in; grace exceeded by 16 minutes.', loggedAttachment: null, customViolationType: '' },
  { id: 'V2', userId: 'E001', ruleId: 'VR2', date: '2026-04-15', status: 'Penalized', deductionDays: 1, loggedDetails: 'No-show on scheduled shift without notice.', loggedAttachment: null, customViolationType: '' },
];

const INITIAL_ANNOUNCEMENTS = [
  { id: 'AN1', title: 'Office Closed – Public Holiday', body: 'The office will be closed on May 25th for the public holiday. All shifts are automatically waived. Enjoy the long weekend!', priority: 'info', audience: 'all', authorId: 'HR01', createdAt: '2026-05-15' },
  { id: 'AN2', title: 'Engineering Sprint Planning – Mandatory Attendance', body: 'All Engineering team members must attend the sprint planning session on May 22nd at 10:00 AM in Conference Room B. Please come prepared with your task estimates.', priority: 'important', audience: 'Engineering', authorId: 'TL01', createdAt: '2026-05-18' },
  { id: 'AN3', title: 'Urgent: Payroll Data Submission Deadline', body: 'All outstanding timesheets and expense claims must be submitted by end of day today. Missing submissions will delay this month\'s payroll processing.', priority: 'urgent', audience: 'all', authorId: 'HR01', createdAt: '2026-05-20' },
];

const INITIAL_ANNOUNCEMENT_READS = [];

// --- REPORT HELPERS (pure functions, no component state needed) ---
const parse12hToMins = (t) => {
  if (!t) return null;
  const parts = t.trim().split(' ');
  if (parts.length !== 2) return null;
  let [h, m] = parts[0].split(':').map(Number);
  if (parts[1] === 'PM' && h !== 12) h += 12;
  if (parts[1] === 'AM' && h === 12) h = 0;
  return h * 60 + m;
};
const calcWorkedHours = (clockIn, clockOut) => {
  const inM = parse12hToMins(clockIn), outM = parse12hToMins(clockOut);
  if (inM === null || outM === null) return null;
  return outM - inM > 0 ? (outM - inM) / 60 : null;
};
const _parseDate = (dateStr) => { const [y,m,d] = dateStr.split('-').map(Number); return new Date(y, m-1, d); };
const _fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateDayName = (dateStr) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][_parseDate(dateStr).getDay()];
const fmtDateShort = (dateStr) => _parseDate(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtDateFull = (dateStr) => _parseDate(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const satWeekStart = (dateStr) => {
  const d = _parseDate(dateStr);
  const dow = d.getDay();
  d.setDate(d.getDate() - (dow === 6 ? 0 : dow + 1));
  return _fmtDate(d);
};
const shiftDate = (dateStr, days) => {
  const d = _parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return _fmtDate(d);
};
const REPORT_TODAY = '2026-05-19';

const ReportHeatCell = ({ type, hours, tooltipContent }) => {
  const styles = {
    present: 'bg-emerald-500 dark:bg-emerald-600 text-white',
    late:    'bg-amber-400 dark:bg-amber-500 text-white',
    absent:  'bg-rose-400 dark:bg-rose-500 text-white',
    leave:   'bg-sky-400 dark:bg-sky-500 text-white',
    off:     'bg-slate-100 dark:bg-slate-800/60 text-transparent',
    future:  'border border-dashed border-slate-200 dark:border-slate-700/50 text-transparent',
  };
  const labels = { present: hours ? hours.toFixed(1) : '—', late: hours ? hours.toFixed(1) : '—', absent: 'ABS', leave: 'LVE', off: '', future: '' };
  return (
    <div className="relative group flex justify-center">
      <div className={`w-12 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold cursor-default select-none ${styles[type] || styles.off}`}>
        {labels[type]}
      </div>
      {type !== 'off' && type !== 'future' && tooltipContent && (
        <div className="absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-[200] pointer-events-none">
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-700/60 rounded-xl shadow-2xl p-3 text-xs text-white" style={{minWidth:'200px'}}>
            {tooltipContent}
          </div>
          <div className="w-2 h-2 bg-slate-900 dark:bg-slate-950 border-r border-b border-slate-700/60 rotate-45 mx-auto -mt-[5px]" />
        </div>
      )}
    </div>
  );
};

// --- DEMO ATTENDANCE DATA GENERATOR ---
const _sr = (s) => { const x = Math.sin(s + 1) * 10000; return x - Math.floor(x); };
const _p2 = (n) => String(Math.abs(Math.round(n))).padStart(2, '0');
const _t12 = (totalMins) => {
  const clamped = Math.max(0, Math.min(totalMins, 23 * 60 + 59));
  const h = Math.floor(clamped / 60), mm = clamped % 60;
  const h12 = h % 12 || 12, ap = h >= 12 ? 'PM' : 'AM';
  return `${_p2(h12)}:${_p2(mm)} ${ap}`;
};

const INITIAL_ATTENDANCE = (() => {
  const profiles = [
    { id: 'E001', shiftId: 'SH1', aR: 0.04, lR: 0.06 },
    { id: 'E002', shiftId: 'SH2', aR: 0.04, lR: 0.28 },
    { id: 'E003', shiftId: 'SH1', aR: 0.07, lR: 0.10 },
    { id: 'E004', shiftId: 'SH1', aR: 0.10, lR: 0.12 },
    { id: 'E005', shiftId: 'SH1', aR: 0.02, lR: 0.04 },
    { id: 'E006', shiftId: 'SH1', aR: 0.04, lR: 0.08 },
    { id: 'TL01', shiftId: 'SH1', aR: 0.03, lR: 0.05 },
    { id: 'TL02', shiftId: 'SH1', aR: 0.04, lR: 0.07 },
    { id: 'HR01', shiftId: 'SH1', aR: 0.02, lR: 0.03 },
  ];
  const sDefs = {
    SH1: { inH: 9, inM: 0, outH: 17, outM: 0, work: [1,2,3,4,5], grace: 15 },
    SH2: { inH: 7, inM: 0, outH: 15, outM: 0, work: [1,2,3,4,5], grace: 15 },
  };
  const overrides = {
    'E002-2026-05-07': { status: 'Late', forceLate: 16, reason: 'Traffic and late train; notified manager by chat.' },
    'E001-2026-04-15': { status: 'Absent' },
  };
  const recs = [];
  let idc = 1;
  const startD = new Date('2026-04-01'), endD = new Date(REPORT_TODAY);
  for (let d = new Date(startD); d <= endD; d.setDate(d.getDate() + 1)) {
    const ds = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    const dayNum = Math.round((d - startD) / 86400000);
    for (let ei = 0; ei < profiles.length; ei++) {
      const p = profiles[ei], sh = sDefs[p.shiftId];
      if (!sh.work.includes(dow)) continue;
      if (INITIAL_CALENDAR.some(h => ds >= h.startDate && ds <= h.endDate)) continue;
      const key = `${p.id}-${ds}`;
      const ov = overrides[key];
      const r1 = _sr(ei * 1000 + dayNum);
      const r2 = _sr(ei * 1000 + dayNum + 0.5);
      const r3 = _sr(ei * 1000 + dayNum + 0.7);
      const inBase = sh.inH * 60 + sh.inM, outBase = sh.outH * 60 + sh.outM;
      const shiftDaysSnap = sh.work.map(d => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]);
      const shiftGraceSnap = sh.grace;
      if (ov?.status === 'Absent') {
        recs.push({ id: `A${idc++}`, userId: p.id, date: ds, clockIn: null, clockOut: null, status: 'Absent', notes: 'No clock-in recorded.', reason: ov.reason || '', shiftId: p.shiftId, shiftDays: shiftDaysSnap, shiftGrace: shiftGraceSnap });
        continue;
      }
      if (ov?.status === 'Late') {
        recs.push({ id: `A${idc++}`, userId: p.id, date: ds, clockIn: _t12(inBase + ov.forceLate), clockOut: _t12(outBase + Math.floor(r2 * 10)), status: 'Late', notes: `Grace period exceeded (+${ov.forceLate - sh.grace}m)`, reason: ov.reason || '', shiftId: p.shiftId, shiftDays: shiftDaysSnap, shiftGrace: shiftGraceSnap });
        continue;
      }
      if (r1 < p.aR) {
        recs.push({ id: `A${idc++}`, userId: p.id, date: ds, clockIn: null, clockOut: null, status: 'Absent', notes: 'No clock-in recorded.', reason: '', shiftId: p.shiftId, shiftDays: shiftDaysSnap, shiftGrace: shiftGraceSnap });
      } else if (r1 < p.aR + p.lR) {
        const extra = Math.floor(r2 * 45) + 1;
        const inM = inBase + sh.grace + extra;
        const outM = Math.max(inM + 360, outBase + Math.floor(r3 * 20) - 5);
        recs.push({ id: `A${idc++}`, userId: p.id, date: ds, clockIn: _t12(inM), clockOut: _t12(outM), status: 'Late', notes: `Grace period exceeded (+${extra}m)`, reason: '', shiftId: p.shiftId, shiftDays: shiftDaysSnap, shiftGrace: shiftGraceSnap });
      } else {
        const early = Math.floor(r2 * 14);
        const over = Math.floor(r3 * 30);
        recs.push({ id: `A${idc++}`, userId: p.id, date: ds, clockIn: _t12(inBase - early), clockOut: _t12(outBase + over), status: 'On Time', notes: '', reason: '', shiftId: p.shiftId, shiftDays: shiftDaysSnap, shiftGrace: shiftGraceSnap });
      }
    }
  }
  return recs;
})();

const INITIAL_LEAVES = [
  { id: 'L1', userId: 'E001', type: 'Annual', startDate: '2026-06-01', endDate: '2026-06-05', status: 'Pending_Manager', days: 5, reason: 'Family vacation out of state.', attachment: null },
  { id: 'L2', userId: 'E002', type: 'Sick', startDate: '2026-05-02', endDate: '2026-05-03', status: 'Approved', days: 2, reason: 'Fever and flu.', attachment: null },
  { id: 'L3', userId: 'E003', type: 'Annual', startDate: '2026-04-07', endDate: '2026-04-09', status: 'Approved', days: 3, reason: 'Personal trip.', attachment: null },
  { id: 'L4', userId: 'E005', type: 'Sick', startDate: '2026-04-14', endDate: '2026-04-14', status: 'Approved', days: 1, reason: 'Doctor appointment.', attachment: null },
  { id: 'L5', userId: 'E006', type: 'Annual', startDate: '2026-04-21', endDate: '2026-04-23', status: 'Approved', days: 3, reason: 'Family event.', attachment: null },
  { id: 'L6', userId: 'E001', type: 'Sick', startDate: '2026-04-28', endDate: '2026-04-28', status: 'Approved', days: 1, reason: 'Migraine.', attachment: null },
  { id: 'L7', userId: 'TL01', type: 'Annual', startDate: '2026-05-05', endDate: '2026-05-07', status: 'Approved', days: 3, reason: 'Conference travel.', attachment: null },
  { id: 'L8', userId: 'E004', type: 'Sick', startDate: '2026-05-12', endDate: '2026-05-13', status: 'Approved', days: 2, reason: 'Stomach flu.', attachment: null },
  { id: 'L9', userId: 'E002', type: 'Annual', startDate: '2026-04-17', endDate: '2026-04-17', status: 'Approved', days: 1, reason: 'Moving day.', attachment: null },
  { id: 'L10', userId: 'TL02', type: 'Sick', startDate: '2026-05-08', endDate: '2026-05-09', status: 'Approved', days: 2, reason: 'Cold and fever.', attachment: null },
];

const INITIAL_REWARDS = [
  { id: 'R1', userId: 'E001', type: 'Perfect Attendance Bonus', category: 'Automated', date: '2026-04-30', status: 'Awarded', amount: 200, reason: 'Policy: no late or absent days in April 2026.' },
  { id: 'R2', userId: 'E002', type: 'Spot Bonus', category: 'Manual Nominated', date: '2026-05-05', status: 'Pending_HR', amount: 500, reason: 'Led client demo; team shipped milestone two days early.' },
];

const RATING_LABELS = { 1: 'Needs Improvement', 2: 'Below Expectations', 3: 'Meets Expectations', 4: 'Exceeds Expectations', 5: 'Outstanding' };
const RATING_COLORS = { 1: 'text-rose-600', 2: 'text-orange-500', 3: 'text-amber-500', 4: 'text-emerald-600', 5: 'text-indigo-600' };
const DEFAULT_COMPETENCIES = [
  { id: 'DC1', name: 'Quality of Work' },
  { id: 'DC2', name: 'Communication' },
  { id: 'DC3', name: 'Teamwork' },
  { id: 'DC4', name: 'Reliability' },
  { id: 'DC5', name: 'Initiative' },
];

const INITIAL_REVIEW_TEMPLATES = [
  { id: 'RT1', name: 'Engineering Template', jobTitles: ['Frontend Engineer', 'Backend Engineer'], competencies: [{ id: 'RT1C1', name: 'Code Quality' }, { id: 'RT1C2', name: 'Technical Skills' }, { id: 'RT1C3', name: 'Communication' }, { id: 'RT1C4', name: 'Reliability' }, { id: 'RT1C5', name: 'Initiative' }], customFields: [] },
  { id: 'RT2', name: 'Marketing Template', jobTitles: ['Marketing Specialist', 'Content Writer'], competencies: [{ id: 'RT2C1', name: 'Campaign Performance' }, { id: 'RT2C2', name: 'Creativity' }, { id: 'RT2C3', name: 'Communication' }, { id: 'RT2C4', name: 'Reliability' }, { id: 'RT2C5', name: 'Collaboration' }], customFields: [] },
  { id: 'RT3', name: 'Management Template', jobTitles: ['Engineering Manager', 'Marketing Manager'], competencies: [{ id: 'RT3C1', name: 'Leadership' }, { id: 'RT3C2', name: 'Team Development' }, { id: 'RT3C3', name: 'Communication' }, { id: 'RT3C4', name: 'Strategic Thinking' }, { id: 'RT3C5', name: 'Execution' }], customFields: [] },
];

const INITIAL_REVIEW_CYCLES = [
  { id: 'RC1', name: 'Q1 2026 Performance Review', period: 'Quarterly', startDate: '2026-01-01', endDate: '2026-03-31', status: 'Closed', createdAt: '2025-12-20' },
  { id: 'RC2', name: 'Q2 2026 Performance Review', period: 'Quarterly', startDate: '2026-04-01', endDate: '2026-06-30', status: 'Active', createdAt: '2026-03-25' },
];

const INITIAL_REVIEW_RECORDS = [
  // RC1 — Closed, all Completed
  { id: 'RR1', cycleId: 'RC1', employeeId: 'E001', managerId: 'TL01', templateId: 'RT1', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 4, RT1C2: 4, RT1C3: 4, RT1C4: 5, RT1C5: 3 }, comment: 'Delivered all features on schedule. Communication could improve during cross-team sprints.', submittedAt: '2026-03-24', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 4, RT1C2: 5, RT1C3: 4, RT1C4: 5, RT1C5: 4 }, comment: 'Sarah consistently ships quality code. Strong reliability and growing technical depth.', privateNote: 'Candidate for senior role next review.', submittedAt: '2026-03-27', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Strong performer, approved for annual merit review.', finalRating: 4, submittedAt: '2026-03-31' } },
  { id: 'RR2', cycleId: 'RC1', employeeId: 'E002', managerId: 'TL01', templateId: 'RT1', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 3, RT1C2: 3, RT1C3: 3, RT1C4: 3, RT1C5: 3 }, comment: 'Met most targets. Attendance was an issue this quarter.', submittedAt: '2026-03-24', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 3, RT1C2: 3, RT1C3: 3, RT1C4: 2, RT1C5: 3 }, comment: 'Meets expectations technically but reliability requires improvement.', privateNote: 'Attendance violations flagged. Monitor closely.', submittedAt: '2026-03-28', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Meets expectations. Will be monitored next quarter.', finalRating: 3, submittedAt: '2026-03-31' } },
  { id: 'RR3', cycleId: 'RC1', employeeId: 'E003', managerId: 'TL02', templateId: 'RT2', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT2C1: 4, RT2C2: 5, RT2C3: 3, RT2C4: 4, RT2C5: 4 }, comment: 'Strong campaign results. Creativity is where I add most value.', submittedAt: '2026-03-23', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT2C1: 4, RT2C2: 4, RT2C3: 4, RT2C4: 4, RT2C5: 4 }, comment: 'Consistently delivers good campaigns. Good team player.', privateNote: '', submittedAt: '2026-03-27', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Solid contributor.', finalRating: 4, submittedAt: '2026-03-31' } },
  { id: 'RR4', cycleId: 'RC1', employeeId: 'E004', managerId: 'TL02', templateId: 'RT2', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT2C1: 3, RT2C2: 3, RT2C3: 4, RT2C4: 4, RT2C5: 3 }, comment: 'Good communication this quarter. Content output was on target.', submittedAt: '2026-03-24', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT2C1: 3, RT2C2: 3, RT2C3: 4, RT2C4: 3, RT2C5: 3 }, comment: 'Steady contributor. Room for growth in creativity.', privateNote: '', submittedAt: '2026-03-28', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Meets expectations.', finalRating: 3, submittedAt: '2026-03-31' } },
  { id: 'RR5', cycleId: 'RC1', employeeId: 'E005', managerId: 'TL01', templateId: 'RT1', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 5, RT1C2: 5, RT1C3: 4, RT1C4: 5, RT1C5: 5 }, comment: 'Excellent quarter. Led the architecture redesign and maintained perfect attendance.', submittedAt: '2026-03-22', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 5, RT1C2: 5, RT1C3: 4, RT1C4: 5, RT1C5: 5 }, comment: 'Top performer. Miles drives quality across the entire team.', privateNote: 'Deserves promotion consideration.', submittedAt: '2026-03-26', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Outstanding. Promotion discussion scheduled.', finalRating: 5, submittedAt: '2026-03-31' } },
  { id: 'RR6', cycleId: 'RC1', employeeId: 'E006', managerId: 'TL01', templateId: 'RT1', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 4, RT1C2: 4, RT1C3: 5, RT1C4: 4, RT1C5: 4 }, comment: 'Good quarter. Strong in communication and cross-team collaboration.', submittedAt: '2026-03-24', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 4, RT1C2: 4, RT1C3: 5, RT1C4: 4, RT1C5: 3 }, comment: 'Tarissa excels at communication. Technical output is solid.', privateNote: '', submittedAt: '2026-03-27', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Exceeds expectations in communication.', finalRating: 4, submittedAt: '2026-03-31' } },
  { id: 'RR7', cycleId: 'RC1', employeeId: 'TL01', managerId: 'HR01', templateId: 'RT3', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT3C1: 4, RT3C2: 4, RT3C3: 4, RT3C4: 4, RT3C5: 5 }, comment: 'Team shipped on time every sprint. Focused on removing blockers.', submittedAt: '2026-03-23', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT3C1: 5, RT3C2: 4, RT3C3: 4, RT3C4: 4, RT3C5: 5 }, comment: "Marcus is a strong leader. His team has one of the best delivery records.", privateNote: 'Raise discussion next quarter.', submittedAt: '2026-03-28', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Excellent leadership quarter.', finalRating: 5, submittedAt: '2026-03-31' } },
  { id: 'RR8', cycleId: 'RC1', employeeId: 'TL02', managerId: 'HR01', templateId: 'RT3', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT3C1: 4, RT3C2: 3, RT3C3: 4, RT3C4: 3, RT3C5: 4 }, comment: 'Marketing campaigns hit KPIs. Team development is an area to grow.', submittedAt: '2026-03-24', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT3C1: 4, RT3C2: 3, RT3C3: 4, RT3C4: 4, RT3C5: 4 }, comment: 'James delivers results. Strategic thinking is developing well.', privateNote: '', submittedAt: '2026-03-28', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Good progress. Encourage team development focus.', finalRating: 4, submittedAt: '2026-03-31' } },
  // RC2 — Active, various states
  { id: 'RR9', cycleId: 'RC2', employeeId: 'E001', managerId: 'TL01', templateId: 'RT1', status: 'Completed', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 4, RT1C2: 5, RT1C3: 4, RT1C4: 5, RT1C5: 4 }, comment: 'Stronger quarter. Took on extra design responsibilities.', submittedAt: '2026-05-01', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 5, RT1C2: 5, RT1C3: 4, RT1C4: 5, RT1C5: 4 }, comment: 'Sarah stepped up significantly. Ready for senior responsibilities.', privateNote: 'Promote to Senior Frontend Engineer.', submittedAt: '2026-05-05', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: { comment: 'Promotion approved pending budget review.', finalRating: 5, submittedAt: '2026-05-08' } },
  { id: 'RR10', cycleId: 'RC2', employeeId: 'E002', managerId: 'TL01', templateId: 'RT1', status: 'Pending_Manager', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 3, RT1C2: 3, RT1C3: 3, RT1C4: 3, RT1C5: 3 }, comment: 'Working on improving punctuality. Technical output is stable.', submittedAt: '2026-05-02', competencyNotes: {}, customFieldAnswers: {} }, managerReview: null, hrFeedback: null },
  { id: 'RR11', cycleId: 'RC2', employeeId: 'E003', managerId: 'TL02', templateId: 'RT2', status: 'Pending_Self', goals: [], devPlan: null, selfAssessment: null, managerReview: null, hrFeedback: null },
  { id: 'RR12', cycleId: 'RC2', employeeId: 'E004', managerId: 'TL02', templateId: 'RT2', status: 'Pending_Self', goals: [], devPlan: null, selfAssessment: null, managerReview: null, hrFeedback: null },
  { id: 'RR13', cycleId: 'RC2', employeeId: 'E005', managerId: 'TL01', templateId: 'RT1', status: 'Pending_HR', goals: [], devPlan: null, selfAssessment: { ratings: { RT1C1: 5, RT1C2: 5, RT1C3: 5, RT1C4: 5, RT1C5: 5 }, comment: 'Another strong quarter. Mentored two junior engineers.', submittedAt: '2026-04-28', competencyNotes: {}, customFieldAnswers: {} }, managerReview: { ratings: { RT1C1: 5, RT1C2: 5, RT1C3: 5, RT1C4: 5, RT1C5: 5 }, comment: 'Miles continues to be the top performer. Exceptional in every category.', privateNote: 'Salary increase already approved informally.', submittedAt: '2026-05-03', competencyNotes: {}, customFieldAnswers: {}, goalResults: {} }, hrFeedback: null },
  { id: 'RR14', cycleId: 'RC2', employeeId: 'E006', managerId: 'TL01', templateId: 'RT1', status: 'Pending_Self', goals: [], devPlan: null, selfAssessment: null, managerReview: null, hrFeedback: null },
  { id: 'RR15', cycleId: 'RC2', employeeId: 'TL01', managerId: 'HR01', templateId: 'RT3', status: 'Pending_Self', goals: [], devPlan: null, selfAssessment: null, managerReview: null, hrFeedback: null },
  { id: 'RR16', cycleId: 'RC2', employeeId: 'TL02', managerId: 'HR01', templateId: 'RT3', status: 'Pending_Manager', goals: [], devPlan: null, selfAssessment: { ratings: { RT3C1: 4, RT3C2: 4, RT3C3: 4, RT3C4: 4, RT3C5: 4 }, comment: 'Good quarter for the marketing team. Launched two new campaigns.', submittedAt: '2026-05-03', competencyNotes: {}, customFieldAnswers: {} }, managerReview: null, hrFeedback: null },
];

const INITIAL_AUDIT_LOG = [];

const logAudit = (setAuditLog, actorId, actorName, action, targetType, targetId, detail, oldValue = null, newValue = null) => {
  setAuditLog(prev => [{
    id: 'AL' + Date.now() + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    actorId,
    actorName,
    action,
    targetType,
    targetId,
    detail,
    oldValue,
    newValue,
  }, ...prev]);
};

const INITIAL_NOTIFICATIONS = [
  { id: 'N1', userId: 'E001', type: 'leave_approved', title: 'Leave Approved', body: 'Your Annual leave (Jun 1–5, 5 days) has been approved.', timestamp: '2026-05-19T10:30:00.000Z', read: false, link: null },
  { id: 'N2', userId: 'E002', type: 'violation_enforced', title: 'Violation Penalized', body: 'Your late check-in violation (May 7) has been penalized: −0.5 day deduction.', timestamp: '2026-05-18T14:00:00.000Z', read: false, link: null },
  { id: 'N3', userId: 'E001', type: 'bonus_awarded', title: 'Bonus Awarded', body: 'Your Perfect Attendance Bonus of $200 for April 2026 has been awarded.', timestamp: '2026-05-01T09:00:00.000Z', read: true, link: null },
  { id: 'N4', userId: 'TL01', type: 'leave_approved', title: 'Leave Request Approved', body: "Sarah Connor's Annual leave (Jun 1–5) has been forwarded and approved.", timestamp: '2026-05-19T10:30:00.000Z', read: true, link: null },
  { id: 'N5', userId: 'E003', type: 'review_ready', title: 'Self-Assessment Due', body: 'Your Q2 2026 Performance Review self-assessment is now open for submission.', timestamp: '2026-05-15T08:00:00.000Z', read: false, link: null },
  { id: 'N6', userId: 'HR01', type: 'leave_rejected', title: 'Leave Rejected', body: 'A leave request was rejected. Review the leave management tab for details.', timestamp: '2026-05-17T11:00:00.000Z', read: true, link: null },
  { id: 'N7', userId: 'E004', type: 'attendance_appeal_result', title: 'Appeal Approved', body: 'Your attendance appeal for May 12 has been approved. Record marked Excused.', timestamp: '2026-05-16T16:00:00.000Z', read: false, link: null },
  { id: 'N8', userId: 'E002', type: 'bonus_awarded', title: 'Spot Bonus Nominated', body: 'You have been nominated for a Spot Bonus of $500. Pending HR final approval.', timestamp: '2026-05-05T13:00:00.000Z', read: true, link: null },
];

const pushNotification = (setNotifications, userId, type, title, body, link = null) => {
  setNotifications(prev => [...prev, {
    id: 'N' + Date.now() + Math.random().toString(36).slice(2, 6),
    userId, type, title, body,
    timestamp: new Date().toISOString(),
    read: false,
    link,
  }]);
};

const formatRelativeTime = (timestamp) => {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- HELPER FUNCTIONS ---
const exportToCSV = (filename, rows) => {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent = keys.join(separator) + '\n' + rows.map(row => keys.map(k => {
    let cell = row[k] === null || row[k] === undefined ? '' : row[k];
    cell = cell instanceof Date ? cell.toLocaleString() : cell.toString().replace(/"/g, '""');
    if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
    return cell;
  }).join(separator)).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

const exportToHTML = (filename, title, rows) => {
  if (!rows || !rows.length) return;
  const keys = Object.keys(rows[0]);
  
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #334155; max-width: 1000px; margin: 0 auto; background-color: #f8fafc; }
        .container { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
        h1 { color: #4f46e5; margin-top: 0; margin-bottom: 5px; }
        .meta { color: #64748b; font-size: 14px; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
        th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
        th { background-color: #f8fafc; font-weight: 600; text-transform: capitalize; color: #475569; }
        tr:hover { background-color: #f1f5f9; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>${title}</h1>
        <div class="meta">Generated on: ${new Date().toLocaleString()}</div>
        <table>
          <thead><tr>${keys.map(k => `<th>${k.replace(/_/g, ' ')}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(row => `<tr>${keys.map(k => `<td>${row[k] === null || row[k] === undefined ? '' : row[k]}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

const maskAccountNo = (acc) => {
  if (!acc) return 'Not Set';
  if (acc.length <= 4) return acc;
  return acc.slice(0, -4).replace(/./g, '•') + acc.slice(-4);
};

const BANK_TYPE_LABELS = {
  internal: 'Internal Transfer (Saudi Bank)',
  international: 'International Transfer',
  western_union: 'Western Union Pick-up',
};

const getBankSummaryRows = (bd) => {
  if (!bd || !bd.type) return [];
  if (bd.type === 'internal') return [
    { label: 'Full Name', value: bd.fullName },
    { label: 'Bank Name', value: bd.bankName },
    { label: 'Account No.', value: maskAccountNo(bd.accountNo) },
    { label: 'IBAN', value: bd.iban },
  ];
  if (bd.type === 'international') return [
    { label: 'Full Name', value: bd.fullName },
    { label: 'Country', value: bd.country },
    { label: 'Bank Name', value: bd.bankName },
    { label: 'Swift Code', value: bd.swiftCode },
    { label: 'IBAN', value: bd.iban },
  ];
  if (bd.type === 'western_union') return [
    { label: 'Full Name', value: bd.fullName },
    { label: 'Document Type', value: bd.documentType },
    { label: 'Document ID No.', value: bd.documentId },
    { label: 'Nationality', value: bd.nationality },
    { label: 'Age', value: bd.age },
    { label: 'Country of Pick-up', value: bd.countryOfPickup },
  ];
  return [];
};

const previewCell = (text, maxLen = 42) => {
  const s = text == null ? '' : String(text).trim();
  if (!s.length) return '—';
  return s.length > maxLen ? `${s.slice(0, maxLen)}…` : s;
};

// --- UI COMPONENTS ---
const Badge = ({ children, variant = 'gray' }) => {
  const colors = {
    green:  'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/80',
    red:    'bg-rose-100 text-rose-700 ring-1 ring-rose-200/80',
    yellow: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200/80',
    blue:   'bg-sky-100 text-sky-700 ring-1 ring-sky-200/80',
    purple: 'bg-violet-100 text-violet-700 ring-1 ring-violet-200/80',
    gray:   'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap ${colors[variant] || colors.gray}`}>
      {children}
    </span>
  );
};

const Card = ({ title, icon: Icon, children, className = '', action, description }) => (
  <div className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/60 shadow-sm overflow-hidden flex flex-col ${className}`}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
          )}
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight">{title}</h3>
            {description && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-snug">{description}</p>}
          </div>
        </div>
        {action && <div className="flex-shrink-0 ml-4">{action}</div>}
      </div>
    )}
    <div className="p-6 flex-1">{children}</div>
  </div>
);

const ClickableRow = ({ onOpen, children, className = '', rowKey }) => (
  <tr
    key={rowKey}
    role="button"
    tabIndex={0}
    onClick={onOpen}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
    className={`hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer group ${className}`}
  >
    {children}
  </tr>
);

const EmptyState = ({ message, icon: Icon }) => (
  <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
    <div className="w-11 h-11 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3 ring-1 ring-slate-200 dark:ring-slate-700">
      {Icon ? <Icon className="w-5 h-5 text-slate-400" /> : <Activity className="w-5 h-5 text-slate-400" />}
    </div>
    <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">{message}</p>
  </div>
);

const Modal = ({ title, onClose, children, wide }) => (
  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} overflow-hidden flex flex-col max-h-[90vh]`} style={{ animation: 'modalPop 0.18s ease-out forwards' }}>
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center flex-shrink-0">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{title}</h3>
        <button onClick={onClose} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
          <XCircle className="w-4 h-4"/>
        </button>
      </div>
      <div className="p-6 overflow-y-auto flex-1">{children}</div>
    </div>
    <style>{`@keyframes modalPop { from{opacity:0;transform:scale(.95) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }`}</style>
  </div>
);

const MiniBarChart = ({ data, title, icon: Icon }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <Card title={title} icon={Icon} className="col-span-1">
      <div className="flex items-end justify-around gap-3 h-32 px-2">
        {data.map((item, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full">
            <div className="w-full relative flex justify-center items-end h-full">
              <div
                className={`w-full max-w-[44px] rounded-t-xl ${item.color} transition-all duration-700 ease-out opacity-90 group-hover:opacity-100`}
                style={{ height: `${Math.max((item.value / max) * 100, 4)}%` }}
              />
              <span className="absolute -top-6 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-lg shadow border border-slate-100 dark:border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                {item.value}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider truncate w-full text-center">{item.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

const SegmentControl = ({ options, active, onChange }) => (
  <div className="flex gap-0 mb-6 border-b border-slate-200 dark:border-slate-700/60 overflow-x-auto flex-shrink-0">
    {options.map(opt => (
      <button
        key={opt.id}
        onClick={() => onChange(opt.id)}
        className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-all duration-150 ${
          active === opt.id
            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

// --- FORMS ---
const AddViolationRuleForm = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState('Minor');
  const [threshold, setThreshold] = useState(3);
  const [penaltyDays, setPenaltyDays] = useState(0);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ name, severity, threshold: parseInt(threshold), penaltyDays: parseFloat(penaltyDays) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Rule Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Missing ID Badge" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Severity</label><select value={severity} onChange={e => setSeverity(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"><option value="Minor">Minor</option><option value="Major">Major</option></select></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Threshold limit</label><input required type="number" min="1" value={threshold} onChange={e => setThreshold(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Escalation Penalty (Days Deducted)</label>
          <input required type="number" min="0" step="0.1" value={penaltyDays} onChange={e => setPenaltyDays(e.target.value)} placeholder="e.g. 0.5" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" />
          <p className="text-xs text-slate-500 mt-1.5 leading-tight">This numeric penalty is automatically suggested when the employee hits the threshold limit. Set to 0 for a warning.</p>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Add Rule</button>
      </div>
    </form>
  );
};

const EditViolationRuleForm = ({ rule, onSave, onClose }) => {
  const [name, setName] = useState(rule?.name || '');
  const [severity, setSeverity] = useState(rule?.severity || 'Minor');
  const [threshold, setThreshold] = useState(rule?.threshold || 3);
  const [penaltyDays, setPenaltyDays] = useState(rule?.penaltyDays ?? 0);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ name, severity, threshold: parseInt(threshold), penaltyDays: parseFloat(penaltyDays) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Rule Name</label><input required value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Severity</label><select value={severity} onChange={e => setSeverity(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"><option value="Minor">Minor</option><option value="Major">Major</option></select></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Threshold limit</label><input required type="number" min="1" value={threshold} onChange={e => setThreshold(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Penalty (Days Deducted)</label><input required type="number" min="0" step="0.5" value={penaltyDays} onChange={e => setPenaltyDays(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /><p className="text-xs text-slate-500 mt-1.5">Set to 0 for warning only.</p></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Save Changes</button>
      </div>
    </form>
  );
};

const sortRulesForViolationLog = (rules) => [...rules].sort((a, b) => {
  if (a.id === ELSE_VIOLATION_RULE_ID) return 1;
  if (b.id === ELSE_VIOLATION_RULE_ID) return -1;
  return 0;
});

const getViolationTypeDisplay = (violation, rule) => {
  const r = rule || { name: 'Unknown Rule' };
  if (violation?.ruleId === ELSE_VIOLATION_RULE_ID) {
    const custom = String(violation?.customViolationType || '').trim();
    if (custom) return custom;
  }
  return r.name || 'Unknown Rule';
};

const AddViolationForm = ({ users, rules, onSave, onClose }) => {
  const sortedRules = sortRulesForViolationLog(rules);
  const [userId, setUserId] = useState(users[0]?.id || '');
  const [ruleId, setRuleId] = useState(sortedRules[0]?.id || '');
  const [loggedDetails, setLoggedDetails] = useState('');
  const [loggedAttachment, setLoggedAttachment] = useState(null);
  const [customViolationType, setCustomViolationType] = useState('');

  useEffect(() => {
    if (ruleId !== ELSE_VIOLATION_RULE_ID) setCustomViolationType('');
  }, [ruleId]);

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (ruleId === ELSE_VIOLATION_RULE_ID && !String(customViolationType).trim()) return;
      onSave({
        userId,
        ruleId,
        loggedDetails: loggedDetails.trim(),
        loggedAttachment,
        customViolationType: ruleId === ELSE_VIOLATION_RULE_ID ? customViolationType.trim() : '',
      });
    }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Employee</label><select value={userId} onChange={e => setUserId(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Violation type</label>
          <select value={ruleId} onChange={e => setRuleId(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">
            {sortedRules.map(r => (
              <option key={r.id} value={r.id}>
                {r.id === ELSE_VIOLATION_RULE_ID ? `${r.name} — custom label & manual days at enforce` : `${r.name} (${r.severity})`}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-1.5">Matrix rules use the admin threshold and automatic penalty. <strong>Else</strong>: you name the incident, add details/photo, then set deduction when enforcing.</p>
        </div>
        {ruleId === ELSE_VIOLATION_RULE_ID && (
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Custom violation type</label>
            <input required value={customViolationType} onChange={e => setCustomViolationType(e.target.value)} placeholder="e.g. Misuse of company equipment" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Incident details</label>
          <textarea required value={loggedDetails} onChange={e => setLoggedDetails(e.target.value)} placeholder="Describe what happened, when, and context…" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500 min-h-[100px] resize-y transition-all" />
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 rounded-xl">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1"><Paperclip className="w-4 h-4"/> Photo / screenshot (optional)</label>
          <p className="text-xs text-slate-500 mb-2">Upload an image for the incident record (stored as filename in this demo).</p>
          <input type="file" accept="image/*" onChange={e => setLoggedAttachment(e.target.files[0]?.name || null)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 cursor-pointer" />
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 shadow-sm rounded-lg transition-colors">Log Violation</button>
      </div>
    </form>
  );
};

const EditViolationForm = ({ violation, rules, onSave, onClose }) => {
  const sortedRules = sortRulesForViolationLog(rules);
  const [ruleId, setRuleId] = useState(violation?.ruleId || sortedRules[0]?.id);
  const [loggedDetails, setLoggedDetails] = useState(violation?.loggedDetails || '');
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ ruleId, loggedDetails }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Edit Violation Type</label><select value={ruleId} onChange={e => setRuleId(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">{sortedRules.map(r => <option key={r.id} value={r.id}>{r.name}{r.id === ELSE_VIOLATION_RULE_ID ? ' (manual)' : ''}</option>)}</select></div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Incident Details</label><textarea value={loggedDetails} onChange={e => setLoggedDetails(e.target.value)} rows={3} placeholder="Describe the incident..." className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-none transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all active:scale-[0.98]">Save Changes</button>
      </div>
    </form>
  );
};

const AddShiftForm = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  const [clockIn, setClockIn] = useState('');
  const [clockOut, setClockOut] = useState('');
  const [gracePeriod, setGracePeriod] = useState(15);
  const [days, setDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const toggleDay = (day) => setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ name, clockIn, clockOut, days, gracePeriod: parseInt(gracePeriod) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Shift Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Night Shift" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(day => (
              <button type="button" key={day} onClick={() => toggleDay(day)} className={`px-3 py-2 text-xs font-bold rounded-lg border-2 transition-all ${days.includes(day) ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>{day}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock In Time</label><input required type="time" value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock Out Time</label><input required type="time" value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Grace Period (Minutes)</label><input required type="number" min="0" value={gracePeriod} onChange={e => setGracePeriod(e.target.value)} placeholder="e.g. 15" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={days.length === 0} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">Add Shift</button>
      </div>
    </form>
  );
};

const EditShiftForm = ({ shift, onSave, onClose }) => {
  const parseTimeInput = (t) => {
    if (!t) return '';
    const match = t.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return '';
    let [_, h, m, ampm] = match;
    if (ampm.toUpperCase() === 'PM' && h !== '12') h = Number(h) + 12;
    if (ampm.toUpperCase() === 'AM' && h === '12') h = '00';
    return `${String(h).padStart(2, '0')}:${m}`;
  };

  const [name, setName] = useState(shift.name || '');
  const [clockIn, setClockIn] = useState(parseTimeInput(shift.clockIn));
  const [clockOut, setClockOut] = useState(parseTimeInput(shift.clockOut));
  const [gracePeriod, setGracePeriod] = useState(shift.gracePeriod || 15);
  const [days, setDays] = useState(shift.days || []);
  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const toggleDay = (day) => setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ name, clockIn, clockOut, days, gracePeriod: parseInt(gracePeriod) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Shift Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Night Shift" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" disabled={shift.isDefault} />
        {shift.isDefault && <p className="text-xs text-slate-400 mt-1">Default shift name cannot be changed.</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(day => (
              <button type="button" key={day} onClick={() => toggleDay(day)} className={`px-3 py-2 text-xs font-bold rounded-lg border-2 transition-all ${days.includes(day) ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"}`}>{day}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock In Time</label><input required type="time" value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock Out Time</label><input required type="time" value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Grace Period (Minutes)</label><input required type="number" min="0" value={gracePeriod} onChange={e => setGracePeriod(e.target.value)} placeholder="e.g. 15" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={days.length === 0} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">Save Changes</button>
      </div>
    </form>
  );
};

const AddHolidayForm = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [type, setType] = useState('Public Holiday');
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ name, startDate, endDate, type }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Holiday Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Labor Day" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Type</label><select value={type} onChange={e => setType(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"><option value="Public Holiday">Public Holiday</option><option value="Company Rest Day">Company Rest Day</option><option value="Company Holiday">Company Holiday</option></select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Start Date</label><input required type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">End Date</label><input required type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Add Holiday</button>
      </div>
    </form>
  );
};

const fmtDateStr = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const countWorkingDays = (startDateStr, endDateStr, shiftDays, holidays) => {
  if (!startDateStr || !endDateStr || !shiftDays?.length) return 0;
  let count = 0;
  const cur = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T00:00:00');
  while (cur <= end) {
    const dayName = DAY_NAMES[cur.getDay()];
    if (shiftDays.includes(dayName)) {
      const ds = fmtDateStr(cur);
      if (!holidays?.some(h => ds >= h.startDate && ds <= h.endDate)) {
        count++;
      }
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

const RequestLeaveForm = ({ onSave, onClose, existingLeaves = [], shiftDays = [], holidays = [] }) => {
  const [type, setType] = useState('Annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reasonCategory, setReasonCategory] = useState('Personal Matters');
  const [customReason, setCustomReason] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [overlapError, setOverlapError] = useState('');

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.max(1, countWorkingDays(startDate, endDate, shiftDays, holidays));
  }, [startDate, endDate, shiftDays, holidays]);

  const isSickLeaveOver2Days = type === 'Sick' && days > 2;

  const today = fmtDateStr(new Date());

  const handleSubmit = (e) => {
    e.preventDefault();
    if (startDate < today) {
      setOverlapError('Start date cannot be in the past.');
      return;
    }
    const newStart = new Date(startDate);
    const newEnd = new Date(endDate);
    const overlap = existingLeaves.find(l => {
      const lStart = new Date(l.startDate);
      const lEnd = new Date(l.endDate);
      return newStart <= lEnd && newEnd >= lStart;
    });
    if (overlap) {
      setOverlapError(`Overlaps with existing ${overlap.type} leave (${overlap.startDate} → ${overlap.endDate}, ${overlap.status?.replace('_', ' ')}).`);
      return;
    }
    setOverlapError('');
    const finalReason = reasonCategory === 'Other (Please specify)' ? customReason : `${reasonCategory} - ${customReason}`;
    onSave({ type, startDate, endDate, days, reason: finalReason, attachment });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Leave Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">
            <option value="Annual">Annual</option>
            <option value="Sick">Sick</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Maternity/Paternity">Maternity/Paternity</option>
            <option value="Bereavement">Bereavement</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Start Date</label><input required type="date" min={today} value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">End Date</label><input required type="date" min={today} value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>

        {days > 0 && (
          <div className="bg-indigo-50 text-indigo-700 p-2 rounded-lg text-xs font-semibold text-center border border-indigo-100">
            Total Requested: {days} Day(s)
          </div>
        )}

        {overlapError && (
          <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-rose-700 font-semibold">{overlapError}</p>
          </div>
        )}

        {isSickLeaveOver2Days && (
          <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg animate-in fade-in slide-in-from-top-2">
            <label className="block text-sm font-bold text-rose-800 mb-1 flex items-center gap-1"><AlertTriangle className="w-4 h-4"/> Mandatory Doctor's Note</label>
            <p className="text-xs text-rose-600 mb-2">Company policy requires a medical certificate for sick leaves exceeding 2 days.</p>
            <input required type="file" onChange={e => setAttachment(e.target.files[0]?.name)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-rose-100 file:text-rose-700 hover:file:bg-rose-200 cursor-pointer" />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Primary Reason</label>
          <select value={reasonCategory} onChange={e => setReasonCategory(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 mb-2">
            <option>Personal Matters</option>
            <option>Medical / Health</option>
            <option>Family Emergency</option>
            <option>Vacation / Leisure</option>
            <option>Other (Please specify)</option>
          </select>
          <textarea required placeholder={reasonCategory === 'Other (Please specify)' ? "Please detail your reason..." : "Additional details (optional)..."} value={customReason} onChange={e => setCustomReason(e.target.value)} className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 h-16 resize-none" />
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Submit Request</button>
      </div>
    </form>
  );
};

const ReasonForm = ({ label, submitText, submitClass="bg-indigo-600 hover:bg-indigo-700", onSave, onClose, allowAttachment = true }) => {
  const [reason, setReason] = useState('');
  const [attachment, setAttachment] = useState(null);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ reason, attachment }); }}>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">{label}</label>
          <textarea required value={reason} onChange={e => setReason(e.target.value)} placeholder="Please explain..." className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 h-28 resize-none transition-all" />
        </div>
        {allowAttachment && (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 rounded-xl">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1"><Paperclip className="w-4 h-4"/> Supporting Proof (Optional)</label>
            <p className="text-xs text-slate-500 mb-2">Upload a photo, screenshot, or PDF to support your case.</p>
            <input type="file" onChange={e => setAttachment(e.target.files[0]?.name)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors ${submitClass}`}>{submitText}</button>
      </div>
    </form>
  );
};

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
            {leave.days > 1 && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="refundMode" value="partial" checked={refundMode === 'partial'} onChange={() => setRefundMode('partial')} className="accent-indigo-600" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Partial refund</span>
              </label>
            )}
          </div>
          {refundMode === 'partial' && (
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Days to refund</label>
              <input
                type="number"
                min="1"
                max={leave.days - 1}
                value={partialDays}
                onChange={e => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val)) setPartialDays(String(Math.max(1, Math.min(leave.days - 1, val))));
                }}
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

const EnforceViolationForm = ({ violation, rule, allUserViolations, onSave, onClose }) => {
  const isManualElseRule = rule?.id === ELSE_VIOLATION_RULE_ID;
  const sameRuleOthers = allUserViolations.filter(v => v.ruleId === rule?.id && v.id !== violation?.id);
  const offenseNumber = sameRuleOthers.length + 1;
  const threshold = Number(rule?.threshold) || 1;
  const configuredPenalty = Number(rule?.penaltyDays) || 0;
  const meetsThreshold = offenseNumber >= threshold;
  const appliedMatrixDays = meetsThreshold ? configuredPenalty : 0;

  const [manualDays, setManualDays] = useState('0');
  const [appealRejectReason, setAppealRejectReason] = useState('');

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const deductionDays = isManualElseRule ? Math.max(0, parseFloat(manualDays) || 0) : appliedMatrixDays;
      onSave({
        deductionDays,
        appealRejectReason: violation?.status === 'Under_Review' ? appealRejectReason.trim() : '',
      });
    }}>
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl mb-6">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-slate-600"/> {getViolationTypeDisplay(violation, rule)}</h4>
        {!isManualElseRule && (
          <>
            <p className="text-xs text-slate-500 mt-1">Offense #{offenseNumber} for this employee under this matrix rule (current incident included).</p>
            <div className={`mt-3 p-3 rounded-lg text-sm font-medium border ${meetsThreshold && configuredPenalty > 0 ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
              Threshold: <strong>{threshold}</strong> occurrence(s) before penalty applies.<br/>
              <span className="font-normal mt-1 block">
                {meetsThreshold
                  ? (configuredPenalty > 0 ? `Penalty per admin rule: deduct ${configuredPenalty} day(s).` : 'Threshold met — warning only per admin rule (0 days).')
                  : `Below threshold — warning only (${offenseNumber} of ${threshold}).`}
              </span>
              {!meetsThreshold && <span className="font-normal mt-2 block text-slate-600">Applied deduction: <strong>0</strong> day(s).</span>}
              {meetsThreshold && <span className="font-normal mt-2 block text-slate-600">Applied deduction: <strong>{configuredPenalty}</strong> day(s) (fixed by matrix).</span>}
            </div>
          </>
        )}
        {isManualElseRule && (
          <p className="text-xs text-slate-600 mt-2">Else path: no matrix auto-penalty. Enter the deduction manually below.</p>
        )}
      </div>

      <div className="space-y-4 mb-6">
        {isManualElseRule && (
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Manual deduction (days)</label>
            <input required type="number" min="0" step="0.1" value={manualDays} onChange={e => setManualDays(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500" />
          </div>
        )}
        {violation?.status === 'Under_Review' && (
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Appeal rejection reason</label>
            <textarea required value={appealRejectReason} onChange={e => setAppealRejectReason(e.target.value)} placeholder="Explain why appeal rejected (shared with employee)..." className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500 h-24 resize-none transition-all" />
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 shadow-sm rounded-lg transition-colors">Enforce Penalty</button>
      </div>
    </form>
  );
};

const AddBonusForm = ({ users, onSave, onClose }) => {
  const [userId, setUserId] = useState(users[0]?.id || '');
  const [type, setType] = useState('');
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Manual Nominated');

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ userId, type, reason: reason.trim(), amount: parseFloat(amount), category }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Employee</label><select value={userId} onChange={e => setUserId(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Bonus Type</label><input required value={type} onChange={e => setType(e.target.value)} placeholder="e.g. Spot Bonus, Project Completion" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="Manual Nominated">Manual Nominated</option>
            <option value="Automated">Automated</option>
          </select>
          <p className="text-xs text-slate-400 mt-1">Automated: system policy bonus. Manual Nominated: manager-nominated.</p>
        </div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Reason</label><textarea required value={reason} onChange={e => setReason(e.target.value)} placeholder="Why this bonus is being nominated (visible in the record)" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 min-h-[88px] resize-y transition-all" /></div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Amount ($)</label><input required type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 500" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm rounded-lg transition-colors">Nominate Bonus</button>
      </div>
    </form>
  );
};

const EditBankDetailsForm = ({ user, onSave, onClose }) => {
  const existing = user?.bankDetails;
  const [transferType, setTransferType] = useState(existing?.type || '');
  const [fields, setFields] = useState({
    fullName: existing?.fullName || '',
    bankName: existing?.bankName || '',
    accountNo: existing?.accountNo || '',
    iban: existing?.iban || '',
    country: existing?.country || '',
    swiftCode: existing?.swiftCode || '',
    nationality: existing?.nationality || '',
    age: existing?.age || '',
    countryOfPickup: existing?.countryOfPickup || '',
    documentType: existing?.documentType || '',
    documentId: existing?.documentId || '',
  });

  const set = (key) => (e) => setFields(prev => ({ ...prev, [key]: e.target.value }));

  const inputCls = "w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all";
  const labelCls = "block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider";
  const Field = ({ label, k, placeholder, type = 'text' }) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input required type={type} value={fields[k]} onChange={set(k)} placeholder={placeholder} className={inputCls} />
    </div>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { type: transferType };
    if (transferType === 'internal') {
      data.fullName = fields.fullName; data.bankName = fields.bankName;
      data.accountNo = fields.accountNo; data.iban = fields.iban;
    } else if (transferType === 'international') {
      data.fullName = fields.fullName; data.country = fields.country;
      data.bankName = fields.bankName; data.swiftCode = fields.swiftCode; data.iban = fields.iban;
    } else if (transferType === 'western_union') {
      data.fullName = fields.fullName; data.documentType = fields.documentType;
      data.documentId = fields.documentId; data.nationality = fields.nationality;
      data.age = fields.age; data.countryOfPickup = fields.countryOfPickup;
    }
    onSave(data);
  };

  const typeBtn = (val, label) => (
    <button
      type="button"
      onClick={() => setTransferType(val)}
      className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold border transition-all ${transferType === val ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/30' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400 hover:text-indigo-600'}`}
    >{label}</button>
  );

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-5 mb-6">
        <div>
          <label className={labelCls}>Transfer Type</label>
          <div className="flex gap-2 flex-wrap">
            {typeBtn('internal', 'Internal (Saudi Bank)')}
            {typeBtn('international', 'International')}
            {typeBtn('western_union', 'Western Union')}
          </div>
        </div>

        {transferType === 'internal' && (
          <>
            <Field label="Full Name" k="fullName" placeholder="Full legal name" />
            <Field label="Bank Name" k="bankName" placeholder="e.g. Al Rajhi Bank" />
            <Field label="Account Number" k="accountNo" placeholder="Account number" />
            <Field label="IBAN" k="iban" placeholder="SAxx xxxx xxxx xxxx xxxx xxxx" />
          </>
        )}

        {transferType === 'international' && (
          <>
            <Field label="Full Name" k="fullName" placeholder="Full legal name" />
            <Field label="Country" k="country" placeholder="Recipient's country" />
            <Field label="Bank Name" k="bankName" placeholder="Bank name" />
            <Field label="Swift Code" k="swiftCode" placeholder="e.g. RJHISARI" />
            <Field label="IBAN" k="iban" placeholder="IBANxx xxxx xxxx xxxx" />
          </>
        )}

        {transferType === 'western_union' && (
          <>
            <Field label="Full Name (As in Official Document)" k="fullName" placeholder="Exact name on ID/passport" />
            <Field label="Type of Document" k="documentType" placeholder="e.g. Passport, National ID, Iqama" />
            <Field label="Document ID Number" k="documentId" placeholder="Document number" />
            <Field label="Nationality" k="nationality" placeholder="e.g. Saudi Arabian" />
            <Field label="Age" k="age" placeholder="Age" type="number" />
            <Field label="Country of Pick-up" k="countryOfPickup" placeholder="Country where funds will be picked up" />
          </>
        )}

        {!transferType && (
          <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-4">Select a transfer type above to continue.</p>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!transferType} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Save Details</button>
      </div>
    </form>
  );
};

const EditSalaryForm = ({ user, onSave, onClose }) => {
  const [salary, setSalary] = useState(user?.baseSalary || 0);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ salary: parseFloat(salary) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Base Salary ($)</label><input required type="number" min="0" step="1" value={salary} onChange={e => setSalary(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Save Salary</button>
      </div>
    </form>
  );
};

const to24h = (str) => {
  if (!str) return '';
  const m = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return str;
  let h = parseInt(m[1], 10);
  const min = m[2];
  const period = m[3].toUpperCase();
  if (period === 'AM' && h === 12) h = 0;
  if (period === 'PM' && h !== 12) h += 12;
  return `${String(h).padStart(2, '0')}:${min}`;
};
const to12h = (str) => {
  if (!str) return '';
  const [hStr, min] = str.split(':');
  let h = parseInt(hStr, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${String(h).padStart(2, '0')}:${min} ${period}`;
};

const EditAttendanceForm = ({ record, onSave, onClose }) => {
  const [clockIn, setClockIn] = useState(to24h(record?.clockIn || ''));
  const [clockOut, setClockOut] = useState(to24h(record?.clockOut || ''));
  const [status, setStatus] = useState(record?.status || 'On Time');
  const [reason, setReason] = useState(record?.reason || '');
  const [notes, setNotes] = useState(record?.notes || '');
  const [validationError, setValidationError] = useState('');

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      setValidationError('');
      if (clockIn) {
        const [h, m] = clockIn.split(':').map(Number);
        const totalMin = h * 60 + m;
        const cutoff = 9 * 60 + 15; // 09:15
        if (status === 'On Time' && totalMin > cutoff) {
          setValidationError("Clock-in time is too late for 'On Time' status.");
          return;
        }
        if (status === 'Late' && totalMin <= cutoff) {
          setValidationError("Clock-in time doesn't match 'Late' status.");
          return;
        }
      }
      onSave({ clockIn: to12h(clockIn), clockOut: to12h(clockOut), status, reason, notes });
    }}>
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock In</label><input type="time" value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" />{validationError && <p className="text-xs text-rose-600 mt-1 font-medium">{validationError}</p>}</div>
          <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Clock Out</label><input type="time" value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all" /></div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Status</label>
          <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all">
            <option value="On Time">On Time</option>
            <option value="Late">Late</option>
            <option value="Excused">Excused / Waived</option>
            <option value="Absent">Absent</option>
          </select>
        </div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Employee / payroll reason</label><textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Late due to appointment (employee-submitted)" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 min-h-[72px] resize-y" /></div>
        <div><label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">System Notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 h-20 resize-none transition-all" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Save Changes</button>
      </div>
    </form>
  );
};

// --- REVIEW COMPONENTS ---

const ReviewRatingInput = ({ value, onChange, disabled = false }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" disabled={disabled} onClick={() => onChange && onChange(n)}
        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${n <= (value || 0) ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40' : 'text-slate-300 dark:text-slate-600'} ${!disabled ? 'hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30' : 'cursor-default'}`}>
        <Star className="w-5 h-5 fill-current" />
      </button>
    ))}
    {value ? <span className={`ml-2 text-xs font-semibold ${RATING_COLORS[value]}`}>{RATING_LABELS[value]}</span> : <span className="ml-2 text-xs text-slate-400">Not rated</span>}
  </div>
);

const CompetencyRatingWithNote = ({ competencyId, value, note, onChangeRating, onChangeNote, disabled = false }) => (
  <div className="space-y-2">
    <ReviewRatingInput value={value} onChange={onChangeRating} disabled={disabled} />
    {!disabled ? (
      <textarea
        value={note || ''}
        onChange={e => onChangeNote(e.target.value)}
        placeholder="Add a note explaining this rating… (required)"
        rows={2}
        className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none placeholder:text-slate-400"
      />
    ) : (
      note && <p className="text-xs text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">{note}</p>
    )}
  </div>
);

const CompetencyListEditor = ({ competencies, onChange }) => {
  const [newName, setNewName] = useState('');
  const add = () => {
    const n = newName.trim();
    if (!n) return;
    onChange([...competencies, { id: 'C' + Date.now(), name: n }]);
    setNewName('');
  };
  return (
    <div className="space-y-2">
      {competencies.map((c, i) => (
        <div key={c.id} className="flex items-center gap-2">
          <input value={c.name} onChange={e => onChange(competencies.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
            className="flex-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
          <button type="button" onClick={() => onChange(competencies.filter((_, j) => j !== i))} className="p-1.5 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
        </div>
      ))}
      <div className="flex gap-2 mt-2">
        <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="Add competency…" className="flex-1 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-sm bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-slate-400" />
        <button type="button" onClick={add} className="px-3 py-1.5 text-sm font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition-colors"><Plus className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

const CUSTOM_FIELD_TYPES = ['text', 'number', 'yesno', 'rating', 'dropdown'];
const CUSTOM_FIELD_TYPE_LABELS = { text: 'Text', number: 'Number', yesno: 'Yes / No', rating: 'Rating (1–5)', dropdown: 'Dropdown' };

const CustomFieldBuilder = ({ fields, onChange, allJobTitles }) => {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ label: '', type: 'text', options: [], scope: { jobTitles: [], departments: [] }, respondents: 'both' });
  const [dropdownInput, setDropdownInput] = useState('');

  const resetDraft = () => { setDraft({ label: '', type: 'text', options: [], scope: { jobTitles: [], departments: [] }, respondents: 'both' }); setDropdownInput(''); setAdding(false); };
  const addField = () => {
    if (!draft.label.trim()) return;
    onChange([...fields, { id: 'CF' + Date.now(), ...draft, label: draft.label.trim() }]);
    resetDraft();
  };
  const removeField = (id) => onChange(fields.filter(f => f.id !== id));
  const addOption = () => { const t = dropdownInput.trim(); if (!t) return; setDraft(d => ({ ...d, options: [...d.options, t] })); setDropdownInput(''); };

  return (
    <div className="space-y-3">
      {fields.map(f => (
        <div key={f.id} className="flex items-start gap-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2.5">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{f.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{CUSTOM_FIELD_TYPE_LABELS[f.type]} · {f.respondents === 'both' ? 'Self + Manager' : f.respondents === 'self' ? 'Self only' : 'Manager only'}{f.scope.jobTitles.length ? ` · ${f.scope.jobTitles.join(', ')}` : ' · All job titles'}</p>
          </div>
          <button type="button" onClick={() => removeField(f.id)} className="p-1 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors flex-shrink-0"><X className="w-3.5 h-3.5" /></button>
        </div>
      ))}
      {!adding ? (
        <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          <Plus className="w-4 h-4" /> Add Custom Field
        </button>
      ) : (
        <div className="border border-dashed border-indigo-300 dark:border-indigo-700 rounded-xl p-4 space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Field Label</label>
            <input value={draft.label} onChange={e => setDraft(d => ({ ...d, label: e.target.value }))} placeholder="e.g. Sales Pipeline Closed"
              className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Field Type</label>
              <select value={draft.type} onChange={e => setDraft(d => ({ ...d, type: e.target.value, options: [] }))}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                {CUSTOM_FIELD_TYPES.map(t => <option key={t} value={t}>{CUSTOM_FIELD_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Respondents</label>
              <select value={draft.respondents} onChange={e => setDraft(d => ({ ...d, respondents: e.target.value }))}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                <option value="both">Self + Manager</option>
                <option value="self">Self only</option>
                <option value="manager">Manager only</option>
              </select>
            </div>
          </div>
          {draft.type === 'dropdown' && (
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Dropdown Options</label>
              <div className="flex flex-wrap gap-1 mb-2">{draft.options.map((o, i) => <span key={i} className="flex items-center gap-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50 px-2 py-0.5 rounded-full">{o}<button type="button" onClick={() => setDraft(d => ({ ...d, options: d.options.filter((_, j) => j !== i) }))} className="hover:text-rose-500"><X className="w-3 h-3" /></button></span>)}</div>
              <div className="flex gap-2">
                <input value={dropdownInput} onChange={e => setDropdownInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addOption())} placeholder="Add option…"
                  className="flex-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
                <button type="button" onClick={addOption} className="px-3 py-1.5 text-sm font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition-colors"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Scope — Job Titles (leave empty for all)</label>
            <JobTitleTagEditor titles={draft.scope.jobTitles} onChange={jts => setDraft(d => ({ ...d, scope: { ...d.scope, jobTitles: jts } }))} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetDraft} className="px-3 py-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
            <button type="button" onClick={addField} disabled={!draft.label.trim()} className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors">Add Field</button>
          </div>
        </div>
      )}
    </div>
  );
};

const JobTitleTagEditor = ({ titles, onChange }) => {
  const [input, setInput] = useState('');
  const add = () => { const t = input.trim(); if (!t || titles.includes(t)) return; onChange([...titles, t]); setInput(''); };
  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2 min-h-[28px]">
        {titles.map(t => (
          <span key={t} className="flex items-center gap-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50 px-2 py-0.5 rounded-full">
            {t}
            <button type="button" onClick={() => onChange(titles.filter(x => x !== t))} className="hover:text-rose-500 transition-colors"><X className="w-3 h-3" /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="Type job title and press Enter…" className="flex-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-slate-400" />
        <button type="button" onClick={add} className="px-3 py-1.5 text-sm font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition-colors"><Plus className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

const CustomFieldRenderer = ({ field, value, onChange, disabled = false }) => {
  const base = "w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40";
  if (field.type === 'text') return disabled
    ? <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">{value || '—'}</p>
    : <textarea value={value || ''} onChange={e => onChange(e.target.value)} rows={2} placeholder={`Answer for "${field.label}"…`} className={base + ' resize-none'} />;
  if (field.type === 'number') return disabled
    ? <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">{value ?? '—'}</p>
    : <input type="number" value={value ?? ''} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))} className={base} />;
  if (field.type === 'yesno') return disabled
    ? <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">{value === true ? 'Yes' : value === false ? 'No' : '—'}</p>
    : (
      <div className="flex gap-3">
        {[true, false].map(v => (
          <button key={String(v)} type="button" onClick={() => onChange(v)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors ${value === v ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400'}`}>
            {v ? 'Yes' : 'No'}
          </button>
        ))}
      </div>
    );
  if (field.type === 'rating') return <ReviewRatingInput value={value || 0} onChange={onChange} disabled={disabled} />;
  if (field.type === 'dropdown') return disabled
    ? <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">{value || '—'}</p>
    : (
      <select value={value || ''} onChange={e => onChange(e.target.value)} className={base}>
        <option value="">Select…</option>
        {field.options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  return null;
};

const ReviewTemplateForm = ({ initial, onSave, onClose }) => {
  const [name, setName] = useState(initial?.name || '');
  const [jobTitles, setJobTitles] = useState(initial?.jobTitles || []);
  const [competencies, setCompetencies] = useState(initial?.competencies || DEFAULT_COMPETENCIES.map(c => ({ ...c })));
  const [customFields, setCustomFields] = useState(initial?.customFields || []);
  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ name, jobTitles, competencies, customFields }); }} className="space-y-5">
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Template Name</label>
        <input required value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Job Titles Using This Template</label>
        <JobTitleTagEditor titles={jobTitles} onChange={setJobTitles} />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Competencies</label>
        <CompetencyListEditor competencies={competencies} onChange={setCompetencies} />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Custom Form Fields</label>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Role-specific questions that appear in self-assessment and manager review forms.</p>
        <CustomFieldBuilder fields={customFields} onChange={setCustomFields} allJobTitles={jobTitles} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!name || !jobTitles.length || !competencies.length} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Save Template</button>
      </div>
    </form>
  );
};

const getPeriodDates = (period) => {
  const now = new Date('2026-05-20');
  if (period === 'Monthly') {
    const y = now.getFullYear(), m = now.getMonth();
    return { start: new Date(y, m, 1).toISOString().split('T')[0], end: new Date(y, m + 1, 0).toISOString().split('T')[0] };
  }
  if (period === 'Quarterly') {
    const q = Math.floor(now.getMonth() / 3);
    return { start: new Date(now.getFullYear(), q * 3, 1).toISOString().split('T')[0], end: new Date(now.getFullYear(), q * 3 + 3, 0).toISOString().split('T')[0] };
  }
  return { start: `${now.getFullYear()}-01-01`, end: `${now.getFullYear()}-12-31` };
};

const AddReviewCycleForm = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  const [period, setPeriod] = useState('Quarterly');
  const [dates, setDates] = useState(() => getPeriodDates('Quarterly'));
  const handlePeriod = (p) => { setPeriod(p); setDates(getPeriodDates(p)); };
  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ name, period, startDate: dates.start, endDate: dates.end }); }} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Cycle Name</label>
        <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Q3 2026 Performance Review"
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Period</label>
        <div className="flex gap-2">
          {['Monthly', 'Quarterly', 'Yearly'].map(p => (
            <button key={p} type="button" onClick={() => handlePeriod(p)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg border transition-colors ${period === p ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}`}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Start Date</label>
          <input type="date" required value={dates.start} onChange={e => setDates(d => ({ ...d, start: e.target.value }))}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">End Date</label>
          <input type="date" required value={dates.end} onChange={e => setDates(d => ({ ...d, end: e.target.value }))}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!name} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Create Draft</button>
      </div>
    </form>
  );
};

const PRIORITY_BADGE_CLASSES = {
  info: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700/50',
  important: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700/50',
  urgent: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700/50',
};

const AddAnnouncementForm = ({ onSave, onClose }) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('info');
  const [audience, setAudience] = useState('all');
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Announcement title" className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Body</label>
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={4} placeholder="Write your announcement here…" className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Priority</label>
          <div className="flex gap-2">
            {['info', 'important', 'urgent'].map(p => (
              <button key={p} type="button" onClick={() => setPriority(p)} className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all capitalize ${priority === p ? PRIORITY_BADGE_CLASSES[p] : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'}`}>{p}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Audience</label>
          <select value={audience} onChange={e => setAudience(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
            <option value="all">All Employees</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="team:TL01">Engineering Team (TL01)</option>
            <option value="team:TL02">Marketing Team (TL02)</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="button" disabled={!title.trim() || !body.trim()} onClick={() => onSave({ title: title.trim(), body: body.trim(), priority, audience })} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Post Announcement</button>
      </div>
    </div>
  );
};

const ActivateCycleModal = ({ cycle, templates, users, onClose, onActivate }) => {
  const nonHRUsers = users.filter(u => u.role !== 'HR_Admin');
  const getAutoTemplate = (u) => templates.find(t => t.jobTitles.includes(u.jobTitle));
  const [assignments, setAssignments] = useState(() => {
    const map = {};
    nonHRUsers.forEach(u => { map[u.id] = getAutoTemplate(u)?.id || ''; });
    return map;
  });
  const unresolved = nonHRUsers.filter(u => !assignments[u.id]);
  const allResolved = unresolved.length === 0;

  const handleActivate = () => {
    const records = nonHRUsers.map(u => ({
      id: 'RR' + Date.now() + '_' + u.id,
      cycleId: cycle.id, employeeId: u.id, managerId: u.managerId,
      templateId: assignments[u.id],
      status: 'Pending_Self',
      selfAssessment: null, managerReview: null, hrFeedback: null,
    }));
    onActivate(records);
  };

  return (
    <div className="space-y-4">
      {!allResolved && (
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl p-3.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300"><strong>{unresolved.length}</strong> employee(s) have no matching template. Assign one below before activating.</p>
        </div>
      )}
      {allResolved && (
        <div className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/50 rounded-xl p-3.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-800 dark:text-emerald-300">All {nonHRUsers.length} employees matched. Ready to activate.</p>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/60">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60">
            <tr>
              {['Employee', 'Job Title', 'Assigned Template'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {nonHRUsers.map(u => (
              <tr key={u.id} className={!assignments[u.id] ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}>
                <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{u.name}</td>
                <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">{u.jobTitle || <span className="text-rose-400">No title set</span>}</td>
                <td className="px-4 py-3">
                  <select value={assignments[u.id]} onChange={e => setAssignments(p => ({ ...p, [u.id]: e.target.value }))}
                    className={`w-full border rounded-lg px-2.5 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${!assignments[u.id] ? 'border-amber-400' : 'border-slate-200 dark:border-slate-700'}`}>
                    <option value="">Select template…</option>
                    {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="button" disabled={!allResolved} onClick={handleActivate}
          className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">
          Activate Cycle
        </button>
      </div>
    </div>
  );
};

const SelfAssessmentForm = ({ record, template, employeeName, employee, onSave, onClose }) => {
  const [goals, setGoals] = useState(record?.goals || []);
  const [goalsSaved, setGoalsSaved] = useState((record?.goals || []).length > 0);
  const [ratings, setRatings] = useState({});
  const [competencyNotes, setCompetencyNotes] = useState({});
  const [customFieldAnswers, setCustomFieldAnswers] = useState({});
  const [comment, setComment] = useState('');

  const applicableFields = (template?.customFields || []).filter(f =>
    (f.respondents === 'both' || f.respondents === 'self') &&
    (f.scope.jobTitles.length === 0 || f.scope.jobTitles.includes(employee?.jobTitle))
  );

  const allRated = template?.competencies?.every(c => ratings[c.id]);
  const allNoted = template?.competencies?.every(c => competencyNotes[c.id]?.trim());
  const canSubmit = allRated && allNoted;

  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ ratings, competencyNotes, customFieldAnswers, comment, submittedAt: new Date().toISOString().split('T')[0], _goals: goals }); }} className="space-y-6">
      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 rounded-xl p-3.5 text-sm text-indigo-800 dark:text-indigo-300">
        Self-assessment for <strong>{employeeName}</strong> — <strong>{template?.name}</strong>
      </div>

      {/* Goals / OKRs */}
      <div>
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Goals & OKRs</p>
        {goalsSaved ? (
          <div>
            <OKRGoalEditor goals={goals} competencies={template?.competencies} readOnly />
            <button type="button" onClick={() => setGoalsSaved(false)} className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">Edit Goals</button>
          </div>
        ) : (
          <OKRGoalEditor goals={goals} competencies={template?.competencies}
            onSave={(saved) => { setGoals(saved); setGoalsSaved(true); }} />
        )}
      </div>

      {/* Competency ratings with notes */}
      <div className="space-y-6">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Competency Ratings</p>
        {template?.competencies?.map(c => (
          <div key={c.id}>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">{c.name}</label>
            <CompetencyRatingWithNote
              competencyId={c.id}
              value={ratings[c.id]}
              note={competencyNotes[c.id]}
              onChangeRating={v => setRatings(p => ({ ...p, [c.id]: v }))}
              onChangeNote={n => setCompetencyNotes(p => ({ ...p, [c.id]: n }))}
            />
          </div>
        ))}
      </div>

      {/* Custom fields */}
      {applicableFields.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Additional Questions</p>
          {applicableFields.map(f => (
            <div key={f.id}>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">{f.label}</label>
              <CustomFieldRenderer field={f} value={customFieldAnswers[f.id]} onChange={v => setCustomFieldAnswers(p => ({ ...p, [f.id]: v }))} />
            </div>
          ))}
        </div>
      )}

      {/* Overall comment */}
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Overall Comments</label>
        <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} placeholder="Summarize your performance this period…"
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none" />
      </div>

      {!canSubmit && (allRated || Object.keys(ratings).length > 0) && (
        <p className="text-xs text-amber-600 dark:text-amber-400">All competencies need a rating and a note before submitting.</p>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!canSubmit} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Submit Self-Assessment</button>
      </div>
    </form>
  );
};

const ManagerReviewForm = ({ record, template, employeeName, employee, onSave, onClose }) => {
  const [ratings, setRatings] = useState({});
  const [competencyNotes, setCompetencyNotes] = useState({});
  const [customFieldAnswers, setCustomFieldAnswers] = useState({});
  const [goalResults, setGoalResults] = useState({});
  const [comment, setComment] = useState('');
  const [privateNote, setPrivateNote] = useState('');

  const self = record.selfAssessment;
  const goals = record.goals || [];

  const applicableFields = (template?.customFields || []).filter(f =>
    (f.respondents === 'both' || f.respondents === 'manager') &&
    (f.scope.jobTitles.length === 0 || f.scope.jobTitles.includes(employee?.jobTitle))
  );

  const allRated = template?.competencies?.every(c => ratings[c.id]);
  const allNoted = template?.competencies?.every(c => competencyNotes[c.id]?.trim());
  const canSubmit = allRated && allNoted;

  const handleGoalResult = (krId, result) => setGoalResults(p => ({ ...p, [krId]: result }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ ratings, competencyNotes, customFieldAnswers, goalResults, comment, privateNote, submittedAt: new Date().toISOString().split('T')[0] }); }} className="space-y-6">
      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 rounded-xl p-3.5 text-sm text-indigo-800 dark:text-indigo-300">
        Manager review for <strong>{employeeName}</strong> — <strong>{template?.name}</strong>
      </div>

      {/* OKR Results */}
      {goals.length > 0 && (
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Goal Results</p>
          <OKRProgressMarker goals={goals} goalResults={goalResults} onChangeGoalResults={handleGoalResult} />
        </div>
      )}

      {/* Competency ratings with notes */}
      <div className="space-y-6">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Competency Ratings</p>
        {template?.competencies?.map(c => (
          <div key={c.id} className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.name}</label>
            {self?.ratings?.[c.id] && (
              <div className="flex items-start gap-2 mb-2">
                <span className="text-xs text-slate-400 mt-1.5 whitespace-nowrap">Employee rated:</span>
                <div>
                  <ReviewRatingInput value={self.ratings[c.id]} disabled />
                  {self.competencyNotes?.[c.id] && <p className="text-xs text-slate-400 italic mt-1">{self.competencyNotes[c.id]}</p>}
                </div>
              </div>
            )}
            <CompetencyRatingWithNote
              competencyId={c.id}
              value={ratings[c.id]}
              note={competencyNotes[c.id]}
              onChangeRating={v => setRatings(p => ({ ...p, [c.id]: v }))}
              onChangeNote={n => setCompetencyNotes(p => ({ ...p, [c.id]: n }))}
            />
          </div>
        ))}
      </div>

      {/* Custom fields */}
      {applicableFields.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Additional Questions</p>
          {applicableFields.map(f => (
            <div key={f.id}>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">{f.label}</label>
              <CustomFieldRenderer field={f} value={customFieldAnswers[f.id]} onChange={v => setCustomFieldAnswers(p => ({ ...p, [f.id]: v }))} />
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Feedback for Employee</label>
        <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} placeholder="Summarize performance and key feedback…"
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none" />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Private Note (HR only)</label>
        <textarea value={privateNote} onChange={e => setPrivateNote(e.target.value)} rows={2} placeholder="Promotion notes, salary flags, etc. — not shown to employee…"
          className="w-full border border-dashed border-slate-300 dark:border-slate-600 rounded-lg px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none" />
      </div>
      {!canSubmit && (allRated || Object.keys(ratings).length > 0) && (
        <p className="text-xs text-amber-600 dark:text-amber-400">All competencies need a rating and a note before submitting.</p>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!canSubmit} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Submit Review</button>
      </div>
    </form>
  );
};

const HRFinalizeForm = ({ record, template, employeeName, onSave, onClose }) => {
  const [comment, setComment] = useState('');
  const [finalRating, setFinalRating] = useState(0);
  const self = record.selfAssessment;
  const mgr = record.managerReview;
  const selfAvg = self ? (Object.values(self.ratings).reduce((a, b) => a + b, 0) / Object.values(self.ratings).length).toFixed(1) : null;
  const mgrAvg = mgr ? (Object.values(mgr.ratings).reduce((a, b) => a + b, 0) / Object.values(mgr.ratings).length).toFixed(1) : null;
  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ comment, finalRating, submittedAt: new Date().toISOString().split('T')[0] }); }} className="space-y-5">
      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 rounded-xl p-3.5 text-sm text-indigo-800 dark:text-indigo-300">
        Finalizing review for <strong>{employeeName}</strong>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {selfAvg && <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 text-center"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Self Avg</p><p className={`text-2xl font-black ${RATING_COLORS[Math.round(selfAvg)]}`}>{selfAvg}</p></div>}
        {mgrAvg && <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 text-center"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Manager Avg</p><p className={`text-2xl font-black ${RATING_COLORS[Math.round(mgrAvg)]}`}>{mgrAvg}</p></div>}
      </div>
      {mgr?.privateNote && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-xl p-3.5">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Manager Private Note</p>
          <p className="text-sm text-amber-900 dark:text-amber-200">{mgr.privateNote}</p>
        </div>
      )}
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Final Overall Rating</label>
        <ReviewRatingInput value={finalRating} onChange={setFinalRating} />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">HR Comment</label>
        <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} placeholder="Final HR remarks for this review cycle…"
          className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none" />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="submit" disabled={!finalRating} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">Finalize Review</button>
      </div>
    </form>
  );
};

const OKRGoalEditor = ({ goals, competencies, onSave, readOnly = false }) => {
  const [localGoals, setLocalGoals] = useState(goals || []);
  const [editingGoal, setEditingGoal] = useState(null); // null = list view, 'new' = adding, goalId = editing

  const addGoal = () => {
    const newGoal = { id: 'G' + Date.now(), objective: '', keyResults: [], setAt: new Date().toISOString(), setBy: null };
    setLocalGoals(g => [...g, newGoal]);
    setEditingGoal(newGoal.id);
  };

  const updateGoal = (id, patch) => setLocalGoals(g => g.map(x => x.id === id ? { ...x, ...patch } : x));
  const removeGoal = (id) => setLocalGoals(g => g.filter(x => x.id !== id));

  const addKR = (goalId) => {
    const kr = { id: 'KR' + Date.now(), description: '', target: '', unit: '', current: 0, competencyId: null };
    setLocalGoals(g => g.map(x => x.id === goalId ? { ...x, keyResults: [...x.keyResults, kr] } : x));
  };
  const updateKR = (goalId, krId, patch) => setLocalGoals(g => g.map(x => x.id === goalId ? { ...x, keyResults: x.keyResults.map(k => k.id === krId ? { ...k, ...patch } : k) } : x));
  const removeKR = (goalId, krId) => setLocalGoals(g => g.map(x => x.id === goalId ? { ...x, keyResults: x.keyResults.filter(k => k.id !== krId) } : x));

  if (readOnly) {
    if (!localGoals.length) return null;
    return (
      <div className="space-y-3">
        {localGoals.map(g => (
          <div key={g.id} className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">{g.objective || 'Untitled Objective'}</p>
            {g.keyResults.map(kr => (
              <div key={kr.id} className="flex items-center gap-2 pl-4 py-1 text-xs text-slate-600 dark:text-slate-400">
                <span className="text-slate-400">↳</span>
                <span className="flex-1">{kr.description}</span>
                <span className="font-mono text-slate-500">Target: {kr.target} {kr.unit}</span>
                {kr.competencyId && competencies && <span className="text-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded text-xs">{competencies.find(c => c.id === kr.competencyId)?.name}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {localGoals.map(g => (
        <div key={g.id} className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-800/60">
            <input value={g.objective} onChange={e => updateGoal(g.id, { objective: e.target.value })} placeholder="Objective…"
              className="flex-1 text-sm font-semibold bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none placeholder:text-slate-400 placeholder:font-normal" />
            <button type="button" onClick={() => removeGoal(g.id)} className="p-1 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
          </div>
          <div className="px-4 py-3 space-y-2">
            {g.keyResults.map(kr => (
              <div key={kr.id} className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 items-center">
                <input value={kr.description} onChange={e => updateKR(g.id, kr.id, { description: e.target.value })} placeholder="Key result description…"
                  className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
                <input type="number" value={kr.target} onChange={e => updateKR(g.id, kr.id, { target: e.target.value })} placeholder="Target"
                  className="w-20 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
                <input value={kr.unit} onChange={e => updateKR(g.id, kr.id, { unit: e.target.value })} placeholder="Unit"
                  className="w-16 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
                <select value={kr.competencyId || ''} onChange={e => updateKR(g.id, kr.id, { competencyId: e.target.value || null })}
                  className="border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                  <option value="">No link</option>
                  {(competencies || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="button" onClick={() => removeKR(g.id, kr.id)} className="p-1 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded transition-colors"><X className="w-3.5 h-3.5" /></button>
              </div>
            ))}
            <button type="button" onClick={() => addKR(g.id)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add Key Result
            </button>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <button type="button" onClick={addGoal} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          <Plus className="w-4 h-4" /> Add Objective
        </button>
        {localGoals.length > 0 && (
          <button type="button" onClick={() => onSave && onSave(localGoals)}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
            Save Goals
          </button>
        )}
      </div>
    </div>
  );
};

const OKRProgressMarker = ({ goals, goalResults, onChangeGoalResults, disabled = false }) => {
  if (!goals || !goals.length) return <p className="text-sm text-slate-500 italic">No goals were set for this review.</p>;
  const RESULT_OPTIONS = ['met', 'partial', 'missed'];
  const RESULT_STYLES = {
    met: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700',
    partial: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border-amber-300 dark:border-amber-700',
    missed: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400 border-rose-300 dark:border-rose-700',
  };
  const RESULT_LABELS = { met: 'Met', partial: 'Partial', missed: 'Missed' };
  return (
    <div className="space-y-4">
      {goals.map(g => (
        <div key={g.id}>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">{g.objective || 'Untitled Objective'}</p>
          {g.keyResults.map(kr => (
            <div key={kr.id} className="flex items-center gap-3 pl-4 py-1.5">
              <span className="text-slate-400 text-xs">↳</span>
              <span className="flex-1 text-xs text-slate-600 dark:text-slate-400">{kr.description} <span className="text-slate-400">(Target: {kr.target} {kr.unit})</span></span>
              {disabled ? (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${goalResults?.[kr.id] ? RESULT_STYLES[goalResults[kr.id]] : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                  {goalResults?.[kr.id] ? RESULT_LABELS[goalResults[kr.id]] : 'Not marked'}
                </span>
              ) : (
                <div className="flex gap-1">
                  {RESULT_OPTIONS.map(r => (
                    <button key={r} type="button" onClick={() => onChangeGoalResults(kr.id, r)}
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full border transition-colors ${goalResults?.[kr.id] === r ? RESULT_STYLES[r] : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'}`}>
                      {RESULT_LABELS[r]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

// --- ORG CHART ---
const buildTree = (users) => {
  const root = users.find(u => u.managerId === null);
  if (!root) return null;
  const buildNode = (user) => ({
    user,
    children: users.filter(u => u.managerId === user.id).map(buildNode),
  });
  return buildNode(root);
};

const OrgNode = ({ node, allUsers }) => {
  const [showPopover, setShowPopover] = useState(false);
  const { user, children } = node;
  const directReports = children.length;

  const avatarGradient = user.role === 'HR_Admin' ? 'from-violet-500 to-purple-600'
    : user.role === 'Team_Leader' ? 'from-indigo-500 to-blue-600'
    : 'from-slate-400 to-slate-600';
  const leftBorderColor = user.role === 'HR_Admin' ? '#8b5cf6'
    : user.role === 'Team_Leader' ? '#6366f1'
    : '#94a3b8';
  const badgeClass = user.role === 'HR_Admin'
    ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
    : user.role === 'Team_Leader'
    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400';

  return (
    <li>
      <div className="relative">
        {showPopover && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowPopover(false)} />
            <div className="absolute z-50 top-full mt-2 left-1/2 -translate-x-1/2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 p-4" style={{ animation: 'modalPop 0.15s ease-out forwards', minWidth: '224px' }}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-lg text-white bg-gradient-to-br ${avatarGradient} mb-3`}>
                {user.name.charAt(0)}
              </div>
              <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{user.name}</p>
              <p className="text-slate-500 dark:text-slate-400 text-xs mb-3">{user.jobTitle}</p>
              <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400">Department</span>
                  <span className="text-slate-700 dark:text-slate-300 font-medium text-right">{user.department}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 flex-shrink-0">Email</span>
                  <span className="text-slate-700 dark:text-slate-300 font-mono text-[10px] text-right">{user.name.toLowerCase().replace(' ', '.')}@nexus.hr</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400">Hire Date</span>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{user.hireDate}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400">Direct Reports</span>
                  <span className="text-slate-700 dark:text-slate-300 font-bold">{directReports}</span>
                </div>
              </div>
            </div>
          </>
        )}
        <div
          onClick={() => setShowPopover(v => !v)}
          style={{ borderLeftColor: leftBorderColor }}
          className="w-40 bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm border border-slate-100 dark:border-slate-700 border-l-4 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all select-none"
        >
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-base mb-2 text-white bg-gradient-to-br ${avatarGradient}`}>
            {user.name.charAt(0)}
          </div>
          <div className="font-bold text-slate-800 dark:text-slate-100 text-xs leading-tight truncate">{user.name}</div>
          <div className="text-slate-500 dark:text-slate-400 text-[10px] mt-0.5 leading-tight truncate">{user.jobTitle}</div>
          <div className="text-slate-400 dark:text-slate-500 text-[10px] mt-0.5 truncate">{user.department}</div>
          <span className={`inline-block mt-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wide ${badgeClass}`}>
            {user.role.replace('_', ' ')}
          </span>
        </div>
      </div>
      {children.length > 0 && (
        <ul>
          {children.map(child => (
            <OrgNode key={child.user.id} node={child} allUsers={allUsers} />
          ))}
        </ul>
      )}
    </li>
  );
};

const NotificationsInbox = ({ notifications, setNotifications, currentUserId, setActiveTab, openModal }) => {
  const [tab, setTab] = useState('all');
  const typeConfig = {
    leave_approved: { icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    leave_rejected: { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    violation_logged: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    violation_enforced: { icon: ShieldAlert, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    bonus_awarded: { icon: Award, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    attendance_appeal_result: { icon: Clock, color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-900/20' },
    review_ready: { icon: ClipboardList, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
    payroll_exported: { icon: DollarSign, color: 'text-slate-600', bg: 'bg-slate-100 dark:bg-slate-800' },
  };
  const myNotifs = notifications
    .filter(n => n.userId === currentUserId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const unreadCount = myNotifs.filter(n => !n.read).length;
  const displayed = tab === 'unread' ? myNotifs.filter(n => !n.read) : myNotifs;
  const markRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => setNotifications(prev => prev.map(n => n.userId === currentUserId ? { ...n, read: true } : n));
  return (
    <div className="-mx-6 -mb-4">
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex gap-1">
          {['all', 'unread'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${tab === t ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {t === 'unread' ? `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}` : 'All'}
            </button>
          ))}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">Mark all read</button>
        )}
      </div>
      <div className="overflow-y-auto max-h-[420px] divide-y divide-slate-50 dark:divide-slate-800/60">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center px-6">
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-full mb-3"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{tab === 'unread' ? 'All caught up!' : 'No notifications yet'}</p>
          </div>
        ) : displayed.map(n => {
          const cfg = typeConfig[n.type] || { icon: Bell, color: 'text-slate-500', bg: 'bg-slate-100 dark:bg-slate-800' };
          const Icon = cfg.icon;
          const clickable = !!n.link?.tab;
          return (
            <div
              key={n.id}
              onClick={() => { markRead(n.id); if (clickable) { setActiveTab(n.link.tab); openModal(n.link.modalType, n.link.modalData); } }}
              className={`flex items-start gap-3 px-6 py-3.5 transition-colors ${clickable ? 'cursor-pointer' : 'cursor-default'} ${!n.read ? 'bg-indigo-50/40 dark:bg-indigo-900/10 hover:bg-indigo-50/70 dark:hover:bg-indigo-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.bg}`}>
                <Icon className={`w-4 h-4 ${cfg.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-bold leading-snug ${!n.read ? 'text-slate-900 dark:text-slate-100' : 'text-slate-700 dark:text-slate-300'}`}>{n.title}</p>
                  {!n.read && <span className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">{n.body}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">{formatRelativeTime(n.timestamp)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- PERFORMANCE REVIEW HELPER COMPONENTS ---

const AnalyticsDashboard = ({ reviewRecords, reviewCycles, reviewTemplates }) => {
  const [cycleFilter, setCycleFilter] = useState('all');
  const completedRecords = reviewRecords.filter(r => r.status === 'Completed' && (cycleFilter === 'all' || r.cycleId === cycleFilter));
  const allKRs = completedRecords.flatMap(r => {
    if (!r.goals?.length || !r.managerReview?.goalResults) return [];
    return r.goals.flatMap(g => g.keyResults.map(kr => ({ krId: kr.id, result: r.managerReview.goalResults[kr.id] })));
  }).filter(x => x.result);
  const krMet = allKRs.filter(x => x.result === 'met').length;
  const krPartial = allKRs.filter(x => x.result === 'partial').length;
  const krMissed = allKRs.filter(x => x.result === 'missed').length;
  const krTotal = allKRs.length;

  const ratingDist = [1,2,3,4,5].map(n => ({ n, count: completedRecords.filter(r => r.hrFeedback?.finalRating === n).length }));
  const maxDist = Math.max(...ratingDist.map(d => d.count), 1);

  const compMap = {};
  completedRecords.forEach(r => {
    const tmpl = reviewTemplates.find(t => t.id === r.templateId);
    if (!tmpl || !r.managerReview?.ratings) return;
    tmpl.competencies.forEach(c => {
      const v = r.managerReview.ratings[c.id];
      if (v) { if (!compMap[c.name]) compMap[c.name] = []; compMap[c.name].push(v); }
    });
  });
  const compGaps = Object.entries(compMap)
    .map(([name, vals]) => ({ name, avg: (vals.reduce((a,b) => a+b, 0) / vals.length) }))
    .sort((a,b) => a.avg - b.avg)
    .slice(0, 5);

  const cycleAvgs = reviewCycles
    .map(c => {
      const recs = reviewRecords.filter(r => r.cycleId === c.id && r.status === 'Completed' && r.hrFeedback?.finalRating);
      if (!recs.length) return null;
      return { name: c.name.replace('Performance Review', '').trim(), avg: recs.reduce((a, r) => a + r.hrFeedback.finalRating, 0) / recs.length };
    })
    .filter(Boolean);

  const CHART_H = 80;
  const CHART_W = 240;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Performance Analytics</h2>
        <select value={cycleFilter} onChange={e => setCycleFilter(e.target.value)}
          className="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
          <option value="all">All Cycles</option>
          {reviewCycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Rating Distribution</p>
          {completedRecords.length === 0 ? <p className="text-sm text-slate-400">No completed reviews.</p> : (
            <div className="flex items-end gap-3 h-24">
              {ratingDist.map(d => (
                <div key={d.n} className="flex flex-col items-center gap-1 flex-1">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{d.count || ''}</span>
                  <div className="w-full rounded-t-md transition-all" style={{ height: `${Math.round((d.count / maxDist) * 64) + 4}px`, background: d.n === 5 ? '#4f46e5' : d.n === 4 ? '#059669' : d.n === 3 ? '#d97706' : d.n === 2 ? '#f97316' : '#e11d48' }} />
                  <span className={`text-xs font-semibold ${RATING_COLORS[d.n]}`}>{d.n}★</span>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-400 mt-3">{completedRecords.length} completed review{completedRecords.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Avg Rating by Cycle</p>
          {cycleAvgs.length < 1 ? <p className="text-sm text-slate-400">Not enough cycle data.</p> : (
            <div>
              {cycleAvgs.length === 1 ? (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-indigo-600">{cycleAvgs[0].avg.toFixed(1)}</span>
                  <span className="text-sm text-slate-500">{cycleAvgs[0].name}</span>
                </div>
              ) : (
                <svg width="100%" height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" className="overflow-visible">
                  {cycleAvgs.map((pt, i) => {
                    const x = (i / (cycleAvgs.length - 1)) * (CHART_W - 20) + 10;
                    const y = CHART_H - ((pt.avg - 1) / 4) * (CHART_H - 16) - 8;
                    return <circle key={i} cx={x} cy={y} r={4} fill="#4f46e5" />;
                  })}
                  <polyline
                    points={cycleAvgs.map((pt, i) => {
                      const x = (i / (cycleAvgs.length - 1)) * (CHART_W - 20) + 10;
                      const y = CHART_H - ((pt.avg - 1) / 4) * (CHART_H - 16) - 8;
                      return `${x},${y}`;
                    }).join(' ')}
                    fill="none" stroke="#4f46e5" strokeWidth={2} />
                </svg>
              )}
              <div className="flex justify-between mt-2">
                {cycleAvgs.map((pt, i) => <span key={i} className="text-xs text-slate-400">{pt.name}</span>)}
              </div>
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Competency Gaps (lowest 5)</p>
          {compGaps.length === 0 ? <p className="text-sm text-slate-400">No data yet.</p> : (
            <div className="space-y-2.5">
              {compGaps.map(({ name, avg }) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="text-sm text-slate-700 dark:text-slate-300 flex-1 truncate">{name}</span>
                  <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(avg / 5) * 100}%`, background: avg < 3 ? '#e11d48' : avg < 4 ? '#d97706' : '#059669' }} />
                  </div>
                  <span className={`text-xs font-mono font-bold w-8 text-right ${RATING_COLORS[Math.round(avg)]}`}>{avg.toFixed(1)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Goal Achievement Rate</p>
          {krTotal === 0 ? <p className="text-sm text-slate-400">No goal data yet.</p> : (
            <div>
              <div className="flex h-4 rounded-full overflow-hidden mb-3 gap-0.5">
                {krMet > 0 && <div className="bg-emerald-500 transition-all" style={{ width: `${(krMet/krTotal)*100}%` }} />}
                {krPartial > 0 && <div className="bg-amber-400 transition-all" style={{ width: `${(krPartial/krTotal)*100}%` }} />}
                {krMissed > 0 && <div className="bg-rose-400 transition-all" style={{ width: `${(krMissed/krTotal)*100}%` }} />}
              </div>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />{Math.round((krMet/krTotal)*100)}% Met ({krMet})</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />{Math.round((krPartial/krTotal)*100)}% Partial ({krPartial})</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />{Math.round((krMissed/krTotal)*100)}% Missed ({krMissed})</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DevPlanForm = ({ record, template, employeeName, onSave, onClose }) => {
  const competencies = template?.competencies || [];
  const mgrRatings = record?.managerReview?.ratings || {};
  const [items, setItems] = useState(
    competencies.map(c => ({ competencyId: c.id, name: c.name, currentRating: mgrRatings[c.id] || 0, targetRating: 0, resources: [], include: false }))
  );
  const [resourceDraft, setResourceDraft] = useState({});

  const toggleInclude = (id) => setItems(p => p.map(x => x.competencyId === id ? { ...x, include: !x.include } : x));
  const setTarget = (id, v) => setItems(p => p.map(x => x.competencyId === id ? { ...x, targetRating: Number(v) } : x));
  const addResource = (id) => {
    const d = resourceDraft[id] || {};
    if (!d.label?.trim()) return;
    setItems(p => p.map(x => x.competencyId === id ? { ...x, resources: [...x.resources, { label: d.label.trim(), url: d.url?.trim() || '', note: d.note?.trim() || '' }] } : x));
    setResourceDraft(p => ({ ...p, [id]: {} }));
  };
  const removeResource = (compId, idx) => setItems(p => p.map(x => x.competencyId === compId ? { ...x, resources: x.resources.filter((_, i) => i !== idx) } : x));

  const included = items.filter(x => x.include);

  const handleSave = () => {
    onSave({
      items: included.map(({ competencyId, currentRating, targetRating, resources }) => ({ competencyId, currentRating, targetRating, resources })),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40 rounded-xl p-3.5 text-sm text-emerald-800 dark:text-emerald-300">
        Development plan for <strong>{employeeName}</strong>. Select competencies to develop and set targets.
      </div>
      <div className="space-y-4">
        {items.map(item => (
          <div key={item.competencyId} className={`border rounded-xl overflow-hidden transition-colors ${item.include ? 'border-indigo-300 dark:border-indigo-700' : 'border-slate-200 dark:border-slate-700'}`}>
            <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/60">
              <input type="checkbox" checked={item.include} onChange={() => toggleInclude(item.competencyId)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1">{item.name}</span>
              {item.currentRating > 0 && (
                <span className={`text-xs font-mono ${RATING_COLORS[item.currentRating]}`}>Current: {item.currentRating}★</span>
              )}
            </div>
            {item.include && (
              <div className="px-4 pb-4 space-y-3 mt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Target Rating for Next Cycle</label>
                  <select value={item.targetRating} onChange={e => setTarget(item.competencyId, e.target.value)}
                    className="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40">
                    <option value={0}>Select target…</option>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} — {RATING_LABELS[n]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Training Resources</label>
                  {item.resources.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 mb-1.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">
                      <span className="text-xs text-slate-700 dark:text-slate-300 flex-1">{r.label}{r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="ml-1 text-indigo-500 hover:underline">↗</a>}{r.note && <span className="text-slate-400"> — {r.note}</span>}</span>
                      <button type="button" onClick={() => removeResource(item.competencyId, i)} className="p-0.5 text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                  <div className="space-y-1.5">
                    <input value={resourceDraft[item.competencyId]?.label || ''} onChange={e => setResourceDraft(p => ({ ...p, [item.competencyId]: { ...p[item.competencyId], label: e.target.value } }))}
                      placeholder="Resource title…"
                      className="w-full border border-dashed border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none" />
                    <div className="flex gap-2">
                      <input value={resourceDraft[item.competencyId]?.url || ''} onChange={e => setResourceDraft(p => ({ ...p, [item.competencyId]: { ...p[item.competencyId], url: e.target.value } }))}
                        placeholder="URL (optional)" className="flex-1 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none" />
                      <button type="button" onClick={() => addResource(item.competencyId)} className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition-colors">Add</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
        <button type="button" onClick={handleSave} disabled={!included.length}
          className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all">
          Save Development Plan
        </button>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsSection, setSettingsSection] = useState('directory');
  const [currentUserId, setCurrentUserId] = useState('E001');
  const [clockedIn, setClockedIn] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Sub-tab Navigation State
  const [subTab, setSubTab] = useState({
    employee_dashboard: 'attendance',
    time_leaves: 'leaves',
    scheduling: 'shifts',
    performance: 'disciplinary',
    reports: 'daily',
    performance_reviews: 'cycles',
  });
  const [reportDate, setReportDate] = useState(REPORT_TODAY);
  const [reportWeekStart, setReportWeekStart] = useState(satWeekStart(REPORT_TODAY));
  const [reportMonth, setReportMonth] = useState('2026-05');

  // Editable State
  const [usersData, setUsersData] = useState(INITIAL_USERS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [calendar, setCalendar] = useState(INITIAL_CALENDAR);
  const [violationRules, setViolationRules] = useState(INITIAL_VIOLATION_RULES);
  const [violationsData, setViolationsData] = useState(INITIAL_VIOLATIONS);
  const [attendanceData, setAttendanceData] = useState(INITIAL_ATTENDANCE);
  const [attendanceLogRange, setAttendanceLogRange] = useState({ start: '2026-05-18', end: '2026-05-24' });
  const [leavesData, setLeavesData] = useState(INITIAL_LEAVES);
  const [rewardsData, setRewardsData] = useState(INITIAL_REWARDS);
  const [reviewTemplates, setReviewTemplates] = useState(INITIAL_REVIEW_TEMPLATES);
  const [reviewCycles, setReviewCycles] = useState(INITIAL_REVIEW_CYCLES);
  const [reviewRecords, setReviewRecords] = useState(INITIAL_REVIEW_RECORDS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);
  const [auditFilterStart, setAuditFilterStart] = useState('');
  const [auditFilterEnd, setAuditFilterEnd] = useState('');
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [announcementReads, setAnnouncementReads] = useState(INITIAL_ANNOUNCEMENT_READS);

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: null, data: null });
  const [confirmAction, setConfirmAction] = useState(null);
  const openModal = (type, data = null) => setModalConfig({ isOpen: true, type, data });
  const closeModal = () => { setModalConfig({ isOpen: false, type: null, data: null }); setConfirmAction(null); };
  const openConfirm = (message, action) => { setConfirmAction({ message, action }); setModalConfig({ isOpen: true, type: 'CONFIRM', data: null }); };

  const [showRulesMatrix, setShowRulesMatrix] = useState(false);
  const [myRecordsRange, setMyRecordsRange] = useState({ start: '2026-05-18', end: '2026-05-24' });

  const currentUser = usersData.find(u => u.id === currentUserId) || usersData[0] || { id: 'unknown', name: 'Unknown User', role: 'Employee', department: 'Unknown', status: 'Inactive', hireDate: '', baseSalary: 0 };

  useEffect(() => {
    if (activeTab === 'payroll' && currentUser?.role !== 'HR_Admin') {
      setActiveTab('dashboard');
    }
  }, [activeTab, currentUser?.role]);
  const defaultShift = shifts.find(s => s.isDefault) || shifts[0] || { id: 'default', name: 'Default Shift', clockIn: '', clockOut: '', days: [], gracePeriod: 0 };
  const currentUserShift = shifts.find(s => s.id === currentUser?.shiftId) || defaultShift;
  
  // RBAC Filtering Logic
  const getVisibleUsers = () => {
    if (currentUser?.role === 'HR_Admin') return usersData;
    if (currentUser?.role === 'Team_Leader') return usersData.filter(u => u.managerId === currentUser.id || u.id === currentUser.id);
    return [currentUser];
  };

  const visibleUsers = getVisibleUsers();
  const visibleUserIds = visibleUsers.map(u => u.id);
  const filterData = (data) => data.filter(item => visibleUserIds.includes(item.userId));

  const attendance = filterData(attendanceData);
  const leaves = filterData(leavesData);
  const violations = filterData(violationsData);
  const rewards = filterData(rewardsData);

  const buildViolationDetailFields = (v) => {
    const rule = violationRules.find(r => r.id === v.ruleId) || { name: 'Unknown Rule', severity: 'Unknown' };
    const typeDisplay = getViolationTypeDisplay(v, rule);
    return [
      { label: 'Employee', value: usersData.find(u => u.id === v.userId)?.name || 'Unknown' },
      { label: 'Violation type', value: typeDisplay },
      { label: 'Severity', value: rule.severity },
      { label: 'State', value: v?.status?.replace('_', ' ') },
      { label: 'Penalty / impact', value: v.status === 'Penalized' ? (v.deductionDays > 0 ? `-${v.deductionDays} Day(s)` : 'Warning') : 'Pending' },
      { label: 'Incident details (logged)', value: v.loggedDetails || '', full: true },
      { label: 'Incident photo', value: v.loggedAttachment || '' },
      { label: 'Excuse', value: v.excuse || '', full: true },
      { label: 'Appeal reason', value: v.appealReason || '', full: true },
      { label: 'Appeal rejection reason', value: v.appealRejectReason || '', full: true },
      { label: 'Excuse / appeal attachment', value: v.attachment || '' },
    ];
  };

  const openAttendanceAppealReviewModal = (log) => {
    openModal('VIEW_RECORD', {
      title: 'Attendance appeal',
      icon: Clock,
      description: `${usersData.find(u => u.id === log.userId)?.name || 'Employee'} · ${log.date}`,
      actions: currentUser?.role !== 'Employee' ? (
        <div className="flex gap-2 items-center flex-wrap justify-end">
          {log.appealReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Reason', text: log.appealReason, attachment: log.appealAttachment })} className="px-3 py-2 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-all active:scale-[0.98]">View appeal</button>
          )}
          {log.appealRejectReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Rejection Reason', text: log.appealRejectReason })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">View rejection</button>
          )}
          {log.appealStatus === 'Pending' && (
            <>
              <button type="button" onClick={() => openConfirm(`Approve attendance appeal for ${usersData.find(u => u.id === log.userId)?.name}? Record will be marked Excused.`, () => {
                  setAttendanceData(prev => prev.map(a => a.id === log.id ? { ...a, status: 'Excused', appealStatus: 'Approved' } : a));
                  pushNotification(setNotifications, log.userId, 'attendance_appeal_result', 'Appeal Approved', `Your attendance appeal for ${log.date} was approved. Record marked Excused.`);
                  closeModal();
                })} className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]">Approve</button>
              <button type="button" onClick={() => openModal('REJECT_ATTENDANCE_APPEAL', { id: log.id })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Reject</button>
            </>
          )}
        </div>
      ) : null,
      fields: [
        { label: 'Employee', value: usersData.find(u => u.id === log.userId)?.name || 'Unknown' },
        { label: 'Date', value: log.date },
        { label: 'Clock In', value: log.clockIn || '—' },
        { label: 'Clock Out', value: log.clockOut || '—' },
        { label: 'Status', value: log.status },
        { label: 'Appeal state', value: log.appealStatus || 'None' },
        { label: 'Appeal reason', value: log.appealReason || '', full: true },
        { label: 'Rejection reason', value: log.appealRejectReason || '', full: true },
      ],
    });
  };

  const openLeaveReviewModal = (leave) => {
    openModal('VIEW_RECORD', {
      title: 'Leave request',
      icon: CalendarDays,
      description: `${usersData.find(u => u.id === leave.userId)?.name || 'Employee'} · ${leave.startDate} → ${leave.endDate}`,
      actions: (
        <div className="flex gap-2 items-center flex-wrap justify-end">
          {leave.rejectReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">View rejection</button>
          )}
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button type="button" onClick={() => {
                const doApprove = () => { setLeavesData(prev => prev.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'APPROVE_LEAVE', 'Leave', leave.id, `Approved ${leave.type} leave for ${usersData.find(u => u.id === leave.userId)?.name}`, leave.status, 'Approved'); pushNotification(setNotifications, leave.userId, 'leave_approved', 'Leave Approved', `Your ${leave.type} leave (${leave.startDate}–${leave.endDate}, ${leave.days} day${leave.days !== 1 ? 's' : ''}) has been approved.`); };
                if (leave?.type === 'Sick' && leave?.days > 2 && !leave?.attachment) {
                  openConfirm("This sick leave exceeds 2 days but has no doctor's note attached. Approve anyway?", doApprove);
                } else {
                  openConfirm(`Approve ${usersData.find(u => u.id === leave.userId)?.name}'s leave request?`, doApprove);
                }
              }} className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]">Approve</button>
              <button type="button" onClick={() => openModal('REJECT_LEAVE', { id: leave.id })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Reject</button>
            </>
          )}
          {currentUser?.role !== 'Employee' && leave?.status === 'Approved' && (
            <button type="button" onClick={() => { closeModal(); openModal('CANCEL_LEAVE', { leave }); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Cancel leave</button>
          )}
        </div>
      ),
      fields: [
        { label: 'Employee', value: usersData.find(u => u.id === leave.userId)?.name || 'Unknown' },
        { label: 'Type', value: leave.type },
        { label: 'Start date', value: leave.startDate },
        { label: 'End date', value: leave.endDate },
        { label: 'Days', value: String(leave.days) },
        { label: 'Refunded days', value: leave.holidayRefundDays ? String(leave.holidayRefundDays) : '' },
        { label: 'Refund reason', value: leave.holidayRefundDays ? 'Company holiday overlap' : '' },
        { label: 'State', value: leave?.status?.replace('_', ' ') },
        { label: 'Reason', value: leave.reason || '', full: true },
        { label: 'Rejection reason', value: leave.rejectReason || '', full: true },
        { label: 'Attachment', value: leave.attachment || '' },
      ],
    });
  };

  const openViolationReviewModal = (v) => {
    const rule = violationRules.find(r => r.id === v.ruleId) || { name: 'Unknown Rule', severity: 'Unknown' };
    openModal('VIEW_RECORD', {
      title: 'Violation record',
      icon: AlertTriangle,
      description: `${usersData.find(u => u.id === v.userId)?.name || 'Employee'} · ${v.date}`,
      fields: buildViolationDetailFields(v),
      actions: currentUser?.role !== 'Employee' ? (
        <div className="flex gap-2 items-center flex-wrap justify-end">
          {v.excuse && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Excuse Details', text: v.excuse, attachment: v.attachment })} className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">View excuse</button>
          )}
          {v.appealReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Reason', text: v.appealReason, attachment: v.attachment })} className="px-3 py-2 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-all active:scale-[0.98]">View appeal</button>
          )}
          {v.appealRejectReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Rejection Reason', text: v.appealRejectReason })} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">View rejection</button>
          )}
          {v.status === 'Open' && (
            <button type="button" onClick={() => { closeModal(); openModal('ENFORCE_VIOLATION', { violation: v, rule }); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Enforce</button>
          )}
          {v.status === 'Penalized' && currentUser?.role === 'HR_Admin' && !v.appealReason && (
            <button
              type="button"
              onClick={() => openConfirm(
                `Undo enforcement for this violation? It will revert to Open with 0 deduction days. Use only to correct errors.`,
                () => { setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Open', deductionDays: 0, appealRejectReason: '' } : vi)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'UNDO_ENFORCEMENT', 'Violation', v.id, `Undid enforcement for ${usersData.find(u => u.id === v.userId)?.name}`, 'Penalized', 'Open'); }
              )}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-sm shadow-amber-500/20 transition-all active:scale-[0.98]"
            >
              Undo Enforcement
            </button>
          )}
          {v.status === 'Under_Review' && currentUser?.role === 'HR_Admin' && (
            <button
              type="button"
              onClick={() => openConfirm(
                `Retract enforcement? Violation reverts to Open; employee appeal is cleared.`,
                () => { setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Open', deductionDays: 0, appealRejectReason: '', appealReason: '' } : vi)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'RETRACT_ENFORCEMENT', 'Violation', v.id, `Retracted enforcement for ${usersData.find(u => u.id === v.userId)?.name}`, 'Under_Review', 'Open'); }
              )}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-500 text-white hover:bg-slate-600 shadow-sm shadow-slate-500/20 transition-all active:scale-[0.98]"
            >
              Retract Enforcement
            </button>
          )}
          {v.status === 'Under_Review' && (
            <>
              <button type="button" onClick={() => openConfirm('Accept this excuse and clear the violation?', () => setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Excused', deductionDays: 0 } : vi)))} className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]">Accept excuse</button>
              <button type="button" onClick={() => { closeModal(); openModal('ENFORCE_VIOLATION', { violation: v, rule }); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Reject & enforce</button>
            </>
          )}
        </div>
      ) : null,
    });
  };

  // Analytics Data Preparation
  const attendanceChartData = [
    { label: 'On Time', value: attendance.filter(a => a.status === 'On Time').length, color: 'bg-emerald-400' },
    { label: 'Late', value: attendance.filter(a => a.status === 'Late').length, color: 'bg-amber-400' },
    { label: 'Absent', value: attendance.filter(a => a.status === 'Absent').length, color: 'bg-rose-400' },
    { label: 'Excused', value: attendance.filter(a => a.status === 'Excused').length, color: 'bg-blue-400' },
  ];

  const violationsChartData = [
    { label: 'Minor', value: violations.filter(v => violationRules.find(r => r.id === v.ruleId)?.severity === 'Minor').length, color: 'bg-amber-400' },
    { label: 'Major', value: violations.filter(v => violationRules.find(r => r.id === v.ruleId)?.severity === 'Major').length, color: 'bg-rose-500' },
  ];

  // --- SUB-RENDERERS ---
  const renderTable = (headers, data, renderRow, emptyMessage="No records found.") => (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/60">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700/60">
            {headers.map((h, i) => (
              <th key={i} className="px-6 py-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
          {data.length === 0 ? (
            <tr><td colSpan={headers.length}><EmptyState message={emptyMessage} /></td></tr>
          ) : (
            data.map((row, i) => renderRow(row, i))
          )}
        </tbody>
      </table>
    </div>
  );

  const handleAttendanceExport = (type, format = 'csv') => {
    const exportData = attendance.map(log => ({ Date: log.date, Employee_ID: log.userId, Employee_Name: usersData.find(u => u.id === log.userId)?.name || 'Unknown', Clock_In: log.clockIn, Clock_Out: log.clockOut, Status: log.status, Reason: log.reason || '', Notes: log.notes || '' }));
    if (format === 'html') exportToHTML(`Attendance_Report_${type}.html`, `${type} Attendance Report`, exportData);
    else exportToCSV(`Attendance_Report_${type}.csv`, exportData);
  };

  const renderAttendanceContent = () => {
    const headers = currentUser?.role !== 'Employee'
      ? ['Date', 'Employee', 'Clock In', 'Clock Out', 'Status', 'Actions']
      : ['Date', 'Employee', 'Clock In', 'Clock Out', 'Status'];

    const filteredAttendance = attendance.filter(a => a.date >= attendanceLogRange.start && a.date <= attendanceLogRange.end);

    return (
      <div className="animate-in fade-in duration-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">From</span>
          <input
            type="date"
            value={attendanceLogRange.start}
            onChange={e => setAttendanceLogRange(prev => ({ ...prev, start: e.target.value }))}
            className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
          />
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">To</span>
          <input
            type="date"
            value={attendanceLogRange.end}
            onChange={e => setAttendanceLogRange(prev => ({ ...prev, end: e.target.value }))}
            className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
          />
        </div>
        <Card 
          title="Time & Attendance Tracking" 
          icon={Clock}
          description="Evaluates physical presence against Assigned Shift. Applies grace periods automatically."
          action={currentUser?.role !== 'Employee' && (
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-1 border-r border-slate-200 dark:border-slate-700 pr-3">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Weekly</span>
                 <button onClick={() => handleAttendanceExport('Weekly', 'csv')} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors" title="Export CSV"><Download className="w-3.5 h-3.5"/></button>
                 <button onClick={() => handleAttendanceExport('Weekly', 'html')} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors" title="Export HTML"><FileCode className="w-3.5 h-3.5"/></button>
              </div>
              <div className="flex items-center gap-1">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Monthly</span>
                 <button onClick={() => handleAttendanceExport('Monthly', 'csv')} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors" title="Export CSV"><Download className="w-3.5 h-3.5"/></button>
                 <button onClick={() => handleAttendanceExport('Monthly', 'html')} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors" title="Export HTML"><FileCode className="w-3.5 h-3.5"/></button>
              </div>
            </div>
          )}
        >
          {renderTable(headers, filteredAttendance, (log, i) => {
            const possibleRuleName = log.status === 'Late' ? 'Late Check-in' : log.status === 'Absent' ? 'Unauthorized Absence' : null;
            const matchingRule = possibleRuleName ? violationRules.find(r => r.name === possibleRuleName) : null;
            const matchingViolation = matchingRule ? violationsData.find(v => v.userId === log.userId && v.date === log.date && v.ruleId === matchingRule.id) : null;

            return (
            <tr
              key={log.id || i}
              role="button"
              tabIndex={0}
              onClick={() => openModal('VIEW_ATTENDANCE', log)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('VIEW_ATTENDANCE', log); } }}
              className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
            >
              <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{log.date}</td>
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === log.userId)?.name}</td>
              <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.clockIn}</td>
              <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.clockOut}</td>
              <td className="px-6 py-4"><Badge variant={log.status === 'On Time' || log.status === 'Excused' ? 'green' : log.status === 'Late' ? 'red' : 'gray'}>{log.status}</Badge></td>
              {currentUser?.role !== 'Employee' ? (
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-2 items-center">
                    <button type="button" onClick={() => openModal('EDIT_ATTENDANCE', log)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Log"><Edit className="w-4 h-4"/></button>
                    {log.status === 'Late' && (
                      <button type="button" onClick={() => openModal('WAIVE_ATTENDANCE', log)} className="text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 px-2 py-1 rounded-lg hover:bg-emerald-100 transition-colors">Waive</button>
                    )}
                  </div>
                </td>
              ) : (
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  {matchingViolation && matchingViolation.status === 'Open' && (
                    <button type="button" onClick={() => openModal('ADD_EXCUSE', { id: matchingViolation.id })} className="text-sky-700 bg-sky-50 dark:bg-sky-900/20 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 text-xs font-semibold transition-colors">Submit Excuse</button>
                  )}
                  {matchingViolation && matchingViolation.status === 'Penalized' && (
                    <button type="button" onClick={() => openModal('APPEAL_VIOLATION', { id: matchingViolation.id })} className="text-amber-700 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/40 hover:bg-amber-100 text-xs font-semibold transition-colors">Appeal</button>
                  )}
                  {!matchingViolation && (log.status === 'Late' || log.status === 'Absent') && (
                    <div className="flex gap-2 items-center">
                      {!log.appealStatus && (
                        <button type="button" onClick={() => openModal('APPEAL_ATTENDANCE', { id: log.id })} className="text-violet-700 bg-violet-50 dark:bg-violet-900/20 px-3 py-1.5 rounded-lg border border-violet-200 dark:border-violet-800/40 hover:bg-violet-100 text-xs font-semibold transition-colors">Appeal</button>
                      )}
                      {log.appealStatus === 'Pending' && (
                        <span className="text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-800/40 text-xs font-semibold">Under Review</span>
                      )}
                      {log.appealStatus === 'Rejected' && (
                        <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Rejected', text: log.appealRejectReason })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800/40 hover:bg-rose-100 text-xs font-semibold transition-colors">View Rejection</button>
                      )}
                    </div>
                  )}
                </td>
              )}
            </tr>
          )})}
        </Card>
      </div>
    );
  };

  const renderLeavesContent = () => {
    const rejectedLeaves = leaves.filter(l => l.status === 'Rejected');
    const activeLeaves = leaves.filter(l => l.status !== 'Rejected');
    
    const sortLeaves = (a, b) => {
      if (a?.status?.includes('Pending') && !b?.status?.includes('Pending')) return -1;
      if (!a?.status?.includes('Pending') && b?.status?.includes('Pending')) return 1;
      return 0;
    };
    const sortedActiveLeaves = [...activeLeaves].sort(sortLeaves);

    const renderLeaveRow = (leave, i) => (
      <ClickableRow
        rowKey={leave.id || i}
        onOpen={() => openLeaveReviewModal(leave)}
      >
        <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === leave.userId)?.name}</td>
        <td className="px-6 py-4 text-slate-700 font-medium">{leave.type}</td>
        <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{leave.startDate} <span className="mx-1 text-slate-300">→</span> {leave.endDate}</td>
        <td className="px-6 py-4 font-bold text-slate-700">{leave.days}d</td>
        <td className="px-6 py-4"><Badge variant={leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'red' : leave?.status?.includes('Pending') ? 'yellow' : 'gray'}>{leave?.status?.replace('_', ' ')}</Badge></td>
        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-2 items-center flex-wrap">
          {leave.reason && (
            <button onClick={() => openModal('VIEW_REASON', { title: 'Leave Request Reason', text: leave.reason, attachment: leave.attachment })} className="text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800/40 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Reason</button>
          )}
          {leave.rejectReason && (
            <button onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="text-rose-600 bg-rose-50 dark:bg-rose-900/20 px-2 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800/40 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Rejection</button>
          )}
          {currentUser?.role !== 'Employee' && leave?.status === 'Approved' && (
            <button onClick={() => openModal('CANCEL_LEAVE', { leave })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all">Cancel</button>
          )}
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button onClick={() => {
                const doApprove = () => { setLeavesData(prev => prev.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'APPROVE_LEAVE', 'Leave', leave.id, `Approved ${leave.type} leave for ${usersData.find(u => u.id === leave.userId)?.name}`, leave.status, 'Approved'); };
                if (leave?.type === 'Sick' && leave?.days > 2 && !leave?.attachment) {
                  openConfirm("This sick leave exceeds 2 days but has no doctor's note attached. Approve anyway?", doApprove);
                } else {
                  openConfirm(`Approve ${usersData.find(u => u.id === leave.userId)?.name}'s leave request?`, doApprove);
                }
              }} className="text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all">Approve</button>
              <button onClick={() => openModal('REJECT_LEAVE', { id: leave.id })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all">Reject</button>
            </>
          )}
          {currentUser?.role === 'Employee' && leave?.status?.includes('Pending') && <span className="text-slate-400 text-xs italic">Waiting on Review</span>}
          </div>
        </td>
      </ClickableRow>
    );

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {rejectedLeaves.length > 0 && (
          <Card title="Rejected Leave Requests" icon={XCircle} className="border-rose-200/80 dark:border-rose-900/40" >
            {renderTable(['Employee', 'Type', 'Duration', 'Days', 'State', 'Actions'], rejectedLeaves, renderLeaveRow)}
          </Card>
        )}
        <Card title="Leave Management Engine" icon={CalendarDays} description="Strict state machine preventing data conflicts and overlapping requests.">
          {renderTable(['Employee', 'Type', 'Duration', 'Days', 'State', 'Actions'], sortedActiveLeaves, renderLeaveRow)}
        </Card>
      </div>
    );
  };

  const renderShiftsContent = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Card 
        title="Shift Master Schedules" 
        icon={Settings}
        description="Manage different expectations and working days for multiple timesheets."
        action={currentUser?.role === 'HR_Admin' && (
          <button onClick={() => openModal('ADD_SHIFT')} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]"><Plus className="w-4 h-4"/> Add Shift</button>
        )}
      >
        {renderTable(['Shift Name', 'Working Days', 'Clock In', 'Clock Out', 'Grace Period', 'Actions'], shifts, (s, i) => (
          <ClickableRow
            rowKey={s.id || i}
            onOpen={() => openModal('VIEW_RECORD', {
              title: 'Shift schedule',
              icon: Settings,
              description: s.name,
              actions: currentUser?.role === 'HR_Admin' && (
                <div className="flex gap-2 items-center justify-end">
                  <button type="button" onClick={() => { closeModal(); openModal('EDIT_SHIFT', s); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700 dark:hover:bg-slate-600 shadow-sm transition-all active:scale-[0.98]">Edit</button>
                  {!s.isDefault && (
                    <button type="button" onClick={() => { setShifts(prev => prev.filter(shift => shift.id !== s.id)); closeModal(); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Delete</button>
                  )}
                </div>
              ),
              fields: [
                { label: 'Shift name', value: s.name },
                { label: 'Default', value: s.isDefault ? 'Yes' : 'No' },
                { label: 'Working days', value: (s.days || []).join(', '), full: true },
                { label: 'Clock in', value: s.clockIn },
                { label: 'Clock out', value: s.clockOut },
                { label: 'Grace period', value: `${s.gracePeriod} min` },
              ],
            })}
          >
            <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{s.name} {s.isDefault && <span className="ml-2 text-xs font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase tracking-wider">Default</span>}</td>
            <td className="px-6 py-4"><div className="flex gap-1 flex-wrap">{s.days?.map(d => <Badge key={d} variant="purple">{d}</Badge>)}</div></td>
            <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-400">{s.clockIn}</td>
            <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-400">{s.clockOut}</td>
            <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-400">{s.gracePeriod} min</td>
            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              {currentUser?.role === 'HR_Admin' && (
                <div className="flex gap-2 items-center">
                  <button onClick={() => openModal('EDIT_SHIFT', s)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Shift"><Edit className="w-4 h-4"/></button>
                  {!s.isDefault && (
                    <button onClick={() => setShifts(prev => prev.filter(shift => shift.id !== s.id))} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors" title="Delete Shift"><Trash2 className="w-4 h-4"/></button>
                  )}
                </div>
              )}
            </td>
          </ClickableRow>
        ))}
      </Card>
      
      <Card title="Employee Shift Assignments" icon={Users} description="Assign users to specific master schedules. Unassigned users fallback to Default.">
         {renderTable(['Employee', 'Department', 'Assigned Shift'], usersData, (u, i) => {
           const shift = shifts.find(s => s.id === u.shiftId) || defaultShift;
           return (
             <ClickableRow
               rowKey={u.id || i}
               onOpen={() => openModal('VIEW_RECORD', {
                 title: 'Shift assignment',
                 icon: Users,
                 description: u.name,
                 actions: currentUser?.role === 'HR_Admin' && (
                   <select
                     value={u.shiftId || defaultShift.id}
                     onChange={(e) => { setUsersData(prev => prev.map(user => user.id === u.id ? {...user, shiftId: e.target.value} : user)); closeModal(); }}
                     className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-56 cursor-pointer"
                   >
                     {shifts.map(s2 => <option key={s2.id} value={s2.id}>{s2.name}{s2.isDefault ? ' (default)' : ''} ({s2.clockIn} - {s2.clockOut})</option>)}
                   </select>
                 ),
                 fields: [
                   { label: 'Employee', value: u.name },
                   { label: 'Employee ID', value: u.id },
                   { label: 'Department', value: u.department },
                   { label: 'Assigned shift', value: u.shiftId ? (shift?.name || 'Unknown') : `${shift?.name || 'Default'} (default)` },
                   { label: 'Shift hours', value: `${shift?.clockIn || ''} - ${shift?.clockOut || ''}` },
                   { label: 'Working days', value: (shift?.days || []).join(', '), full: true },
                 ],
               })}
             >
               <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{u.name}</td>
               <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.department}</td>
               <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                 {currentUser?.role === 'HR_Admin' ? (
                   <select value={u.shiftId || defaultShift.id} onChange={(e) => setUsersData(prev => prev.map(user => user.id === u.id ? {...user, shiftId: e.target.value} : user)) } className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-48 cursor-pointer">
                     {shifts.map(s => <option key={s.id} value={s.id}>{s.name}{s.isDefault ? ' (default)' : ''} ({s.clockIn} - {s.clockOut})</option>)}
                   </select>
                 ) : (
                   <Badge variant="gray">{shift.name}</Badge>
                 )}
               </td>
             </ClickableRow>
           );
         }, "No shift assignments")}
      </Card>
    </div>
  );

  const renderCalendarContent = () => (
    <div className="animate-in fade-in duration-300">
      <Card 
        title="Global Company Calendar" 
        icon={Calendar}
        description="Reference table for public holidays and company rest days. Absences are ignored on these dates."
        action={currentUser?.role === 'HR_Admin' && (
          <button onClick={() => openModal('ADD_HOLIDAY')} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]"><Plus className="w-4 h-4"/> Add Holiday</button>
        )}
      >
        {renderTable(['Duration', 'Event Name', 'Type', 'Actions'], calendar, (c, i) => (
           <ClickableRow
             rowKey={c.id || i}
             onOpen={() => openModal('VIEW_RECORD', {
               title: 'Calendar event',
               icon: Calendar,
               description: c.name,
               actions: currentUser?.role === 'HR_Admin' && (
                 <button type="button" onClick={() => { setCalendar(prev => prev.filter(hol => hol.id !== c.id)); closeModal(); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20 transition-all active:scale-[0.98]">Remove</button>
               ),
               fields: [
                 { label: 'Event name', value: c.name },
                 { label: 'Type', value: c.type },
                 { label: 'Start date', value: c.startDate },
                 { label: 'End date', value: c.endDate },
               ],
             })}
           >
              <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{c.startDate === c.endDate ? c.startDate : `${c.startDate} to ${c.endDate}`}</td>
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{c.name}</td>
              <td className="px-6 py-4"><Badge variant="blue">{c.type}</Badge></td>
              <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                {currentUser?.role === 'HR_Admin' && (
                  <button onClick={() => setCalendar(prev => prev.filter(hol => hol.id !== c.id))} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors" title="Remove Holiday"><Trash2 className="w-4 h-4"/></button>
                )}
              </td>
           </ClickableRow>
        ), "No calendar events")}
      </Card>
    </div>
  );

  const renderViolationsContent = () => {
    const sortByDateTime = (a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return (a.time || '').localeCompare(b.time || '');
    };
    const appealedViolations = violations.filter(v => v.status === 'Under_Review').sort(sortByDateTime);
    const regularViolations = violations.filter(v => v.status !== 'Under_Review').sort(sortByDateTime);

    const renderViolationRow = (v, i) => {
      const rule = violationRules.find(r => r.id === v.ruleId) || { name: 'Unknown Rule', severity: 'Unknown' };
      const typeDisplay = getViolationTypeDisplay(v, rule);
      return (
        <tr
          key={v.id || i}
          role="button"
          tabIndex={0}
          onClick={() => openViolationReviewModal(v)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViolationReviewModal(v); } }}
          className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
        >
          <td className="px-6 py-4 font-medium text-slate-600 text-xs tracking-wide">{v.date}{v.time ? ` ${v.time}` : ''}</td>
          <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === v.userId)?.name}</td>
          <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{typeDisplay}</td>
          <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
          <td className="px-6 py-4"><div className="flex flex-col"><Badge variant={v.status === 'Open' ? 'blue' : v?.status?.includes('Review') ? 'purple' : v.status === 'Penalized' ? 'red' : 'green'}>{v?.status?.replace('_', ' ')}</Badge>{v.appealRejectReason && (<span className="block text-xs text-rose-500 mt-0.5 truncate max-w-[120px]" title={v.appealRejectReason}>Rejected: {v.appealRejectReason}</span>)}</div></td>
          <td className="px-6 py-4 font-bold text-rose-600">{v.status === 'Penalized' ? (v.deductionDays > 0 ? `-${v.deductionDays} Day(s)` : 'Warning') : <span className="text-slate-400 font-normal text-xs italic">Pending</span>}</td>
          <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-wrap gap-2 items-center">
            {v.status === 'Open' && currentUser?.role === 'Employee' && <button onClick={() => openModal('ADD_EXCUSE', { id: v.id })} className="text-sky-700 bg-sky-50 dark:bg-sky-900/20 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 text-xs font-semibold transition-colors">Submit Excuse</button>}
            {v.status === 'Penalized' && currentUser?.role === 'Employee' && <button onClick={() => openModal('APPEAL_VIOLATION', { id: v.id })} className="text-amber-700 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/40 hover:bg-amber-100 text-xs font-semibold transition-colors">Appeal Decision</button>}
            {currentUser?.role !== 'Employee' && (
              <>
                {v.status === 'Open' && <button onClick={() => openModal('ENFORCE_VIOLATION', { violation: v, rule })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all">Enforce</button>}
                {v.status === 'Under_Review' && <button onClick={() => openConfirm('Accept this excuse and clear the violation?', () => setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Excused', deductionDays: 0 } : vi)))} className="text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all">Accept Excuse</button>}
                {v.status === 'Under_Review' && <button onClick={() => openModal('ENFORCE_VIOLATION', { violation: v, rule })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all">Reject & Enforce</button>}
                <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden ml-1">
                  <button onClick={() => openModal('VIOLATION_ALERT', { user: usersData.find(u => u.id === v.userId), rule, violationLabel: getViolationTypeDisplay(v, rule) })} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-r border-slate-200 dark:border-slate-700" title="Simulate Alert"><MessageSquare className="w-3.5 h-3.5"/></button>
                  <button onClick={() => openModal('EDIT_VIOLATION', v)} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-r border-slate-200 dark:border-slate-700" title="Edit"><Edit className="w-3.5 h-3.5"/></button>
                  <button onClick={() => openModal('DELETE_VIOLATION', { id: v.id })} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" title="Delete"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </>
            )}
            </div>
          </td>
        </tr>
      );
    };

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
           <div>
             <h2 className="text-lg font-bold text-slate-800">Violations Control Center</h2>
             <p className="text-xs text-slate-500">Manage accountability matrix and user infractions.</p>
           </div>
           {currentUser?.role === 'HR_Admin' && (
              <button onClick={() => setShowRulesMatrix(!showRulesMatrix)} className={`text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all active:scale-[0.98] ${showRulesMatrix ? 'bg-slate-900 text-white shadow-sm hover:bg-slate-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                <Settings className="w-4 h-4" /> {showRulesMatrix ? 'Hide Rules Matrix' : 'Configure Matrix Rules'}
              </button>
           )}
        </div>

        {currentUser?.role === 'HR_Admin' && showRulesMatrix && (
          <Card 
            title="Escalation Matrix (Violation Rules)" 
            icon={ShieldAlert}
            description="Define violations, their severity, and the threshold limit before automatic penalties apply."
            action={<button onClick={() => openModal('ADD_VIOLATION_RULE')} className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-4 h-4"/> Add Rule</button>}
            className="border-indigo-200 shadow-md ring-1 ring-indigo-500/10 animate-in slide-in-from-top-4"
          >
            {renderTable(['Rule Name', 'Severity', 'Threshold Limit', 'Automatic Penalty', 'Actions'], violationRules.filter(r => r.id !== ELSE_VIOLATION_RULE_ID), (rule, i) => (
              <tr key={i} className="transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{rule.name}</td>
                <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
                <td className="px-6 py-4 font-bold text-slate-700">{rule.threshold} <span className="text-xs text-slate-400 font-normal">Occurrences</span></td>
                <td className="px-6 py-4 text-slate-600 font-medium">{rule.penaltyDays > 0 ? `Deduct ${rule.penaltyDays} Day(s)` : 'Warning Only'}</td>
                <td className="px-6 py-4">
                  <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden w-fit">
                    <button onClick={() => openModal('EDIT_VIOLATION_RULE', rule)} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-r border-slate-200 dark:border-slate-700" title="Edit Rule"><Edit className="w-3.5 h-3.5"/></button>
                    <button onClick={() => {
                      const orphanCount = violationsData.filter(v => v.ruleId === rule.id).length;
                      const msg = orphanCount > 0
                        ? `Delete "${rule.name}"? ${orphanCount} violation record(s) reference this rule and will lose their rule link.`
                        : `Delete the "${rule.name}" rule?`;
                      openConfirm(msg, () => setViolationRules(prev => prev.filter(r => r.id !== rule.id)));
                    }} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" title="Delete Rule"><Trash2 className="w-3.5 h-3.5"/></button>
                  </div>
                </td>
              </tr>
            ))}
          </Card>
        )}

        {appealedViolations.length > 0 && (
          <Card title="Pending Reviews & Appeals" icon={AlertTriangle} className="border-purple-200 bg-purple-50/30">
            {renderTable(['Date', 'Employee', 'Violation Type', 'Severity', 'State', 'Penalty / Impact', 'Actions'], appealedViolations, renderViolationRow)}
          </Card>
        )}
        
        <Card 
          title="Violations Activity" 
          icon={AlertTriangle}
          action={currentUser?.role !== 'Employee' && (
            <button onClick={() => openModal('ADD_VIOLATION')} className="bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-700 flex items-center gap-2 shadow-sm transition-colors">
              <AlertTriangle className="w-4 h-4"/> Log Violation
            </button>
          )}
        >
          {renderTable(['Date', 'Employee', 'Violation Type', 'Severity', 'State', 'Penalty / Impact', 'Actions'], regularViolations, renderViolationRow)}
        </Card>
      </div>
    );
  };

  const renderRewardsContent = () => (
    <div className="animate-in fade-in duration-300">
      <Card 
        title="Reward & Bonus Nominations" 
        icon={Award}
        description="Direct mirror to Violations. Handles automated triggers or manual spot bonuses."
        action={currentUser?.role !== 'Employee' && (
          <button onClick={() => openModal('ADD_BONUS')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2 shadow-sm transition-colors">
            <Award className="w-4 h-4"/> Nominate Bonus
          </button>
        )}
      >
        {renderTable(['Employee', 'Bonus Type', 'Trigger Category', 'Amount', 'Reason', 'State', 'Actions'], rewards, (r, i) => (
          <tr
            key={r.id || i}
            role="button"
            tabIndex={0}
            onClick={() => openModal('VIEW_BONUS', r)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('VIEW_BONUS', r); } }}
            className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
          >
            <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === r.userId)?.name}</td>
            <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{r.type}</td>
            <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{r.category}</td>
            <td className="px-6 py-4 font-bold text-emerald-600 text-lg">+${r.amount}</td>
            <td className="px-6 py-4 text-slate-500 text-xs max-w-[220px]" title={r.reason}>{previewCell(r.reason)}</td>
            <td className="px-6 py-4"><Badge variant={r.status === 'Awarded' ? 'green' : 'yellow'}>{r?.status?.replace('_', ' ')}</Badge></td>
            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              {r?.status?.includes('Pending') && currentUser?.role === 'HR_Admin' && <button type="button" onClick={() => setRewardsData(prev => prev.map(reward => reward.id === r.id ? { ...reward, status: 'Awarded' } : reward))} className="text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all">Final Approve</button>}
              {r?.status?.includes('Pending') && currentUser?.role !== 'HR_Admin' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 ring-1 ring-amber-200/80">
                  <Clock4 className="w-3 h-3" /> Awaiting HR
                </span>
              )}
            </td>
          </tr>
        ))}
      </Card>
    </div>
  );

  const renderDirectoryContent = () => {
    const teamLeaders = usersData.filter(u => u.role === 'Team_Leader' || u.role === 'HR_Admin');
    return (
      <div className="animate-in fade-in duration-300">
        <Card title="Employee Directory" icon={Users} description="Manage team assignments and basic user profiles.">
          {renderTable(['Employee Name', 'Role', 'Department', 'Assigned Team Leader'], visibleUsers, (u, i) => {
            const leader = usersData.find(tl => tl.id === u.managerId);
            return (
              <ClickableRow
                rowKey={u.id || i}
                onOpen={() => openModal('VIEW_RECORD', {
                  title: 'Employee profile',
                  icon: Users,
                  description: `${u.name} · ${u.id}`,
                  actions: currentUser?.role === 'HR_Admin' && u.id !== currentUser.id && (
                    <select
                      value={u.managerId || ''}
                      onChange={(e) => setUsersData(prev => prev.map(user => user.id === u.id ? {...user, managerId: e.target.value} : user))}
                      className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-56 cursor-pointer"
                    >
                      <option value="">None</option>
                      {teamLeaders.map(tl => <option key={tl.id} value={tl.id}>{tl.name} ({tl?.role?.replace('_', ' ')})</option>)}
                    </select>
                  ),
                  fields: [
                    { label: 'Employee name', value: u.name },
                    { label: 'Employee ID', value: u.id },
                    { label: 'Role', value: u?.role?.replace('_', ' ') },
                    { label: 'Department', value: u.department },
                    { label: 'Status', value: u.status },
                    { label: 'Hire date', value: u.hireDate },
                    { label: 'Team leader', value: leader ? leader.name : 'N/A' },
                    ...(currentUser?.role === 'HR_Admin' ? [
                      { label: 'Base salary', value: u.baseSalary != null ? `$${Number(u.baseSalary).toLocaleString()}` : '' },
                      { label: 'Transfer type', value: u.bankDetails?.type ? BANK_TYPE_LABELS[u.bankDetails.type] : 'Not set' },
                      ...getBankSummaryRows(u.bankDetails),
                    ] : []),
                  ],
                })}
              >
                <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{u.name}</td>
                <td className="px-6 py-4"><Badge variant="purple">{u?.role?.replace('_', ' ')}</Badge></td>
                <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.department}</td>
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  {currentUser?.role === 'HR_Admin' && u.id !== currentUser.id ? (
                    <select 
                      value={u.managerId || ''}
                      onChange={(e) => setUsersData(prev => prev.map(user => user.id === u.id ? {...user, managerId: e.target.value} : user))}
                      className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-48 cursor-pointer"
                    >
                      <option value="">None</option>
                      {teamLeaders.map(tl => <option key={tl.id} value={tl.id}>{tl.name} ({tl?.role?.replace('_', ' ')})</option>)}
                    </select>
                  ) : (
                    <span className="text-slate-700 font-medium">{leader ? leader.name : 'N/A'}</span>
                  )}
                </td>
              </ClickableRow>
            )
          }, "No employees found")}
        </Card>
      </div>
    )
  };

  // --- CONSOLIDATED VIEWS ---
  const renderTimeAndLeaves = () => (
    <div>
      <SegmentControl
        options={[{id: 'leaves', label: 'Leave Requests'}]}
        active={subTab.time_leaves}
        onChange={(v) => setSubTab(prev => ({...prev, time_leaves: v}))}
      />
      {renderLeavesContent()}
    </div>
  );

  // --- ATTENDANCE REPORTS ---
  const getStatusCellInfo = (userId, dateStr, shift) => {
    const dayName = dateDayName(dateStr);
    const rec = attendanceData.find(r => r.userId === userId && r.date === dateStr);
    const historicDays = rec?.shiftDays || shift.days;
    const isWorkDay = historicDays.includes(dayName);
    if (!isWorkDay) return { type: 'off' };
    if (dateStr > REPORT_TODAY) return { type: 'future' };
    const isHoliday = calendar.some(h => dateStr >= h.startDate && dateStr <= h.endDate);
    if (isHoliday) return { type: 'off' };
    const leave = leavesData.find(l => l.userId === userId && l.status === 'Approved' && l.startDate <= dateStr && l.endDate >= dateStr);
    if (leave) return { type: 'leave', leave };
    if (!rec) return { type: 'absent' };
    const hours = calcWorkedHours(rec.clockIn, rec.clockOut);
    return { type: rec.status === 'Late' ? 'late' : rec.status === 'Absent' ? 'absent' : 'present', rec, hours };
  };

  const reportStatusBadge = (type) => {
    const map = { present: ['green', 'On Time'], late: ['yellow', 'Late'], absent: ['red', 'Absent'], leave: ['blue', 'On Leave'], off: ['gray', 'Day Off'], future: ['gray', '—'] };
    const [variant, label] = map[type] || ['gray', type];
    return <Badge variant={variant}>{label}</Badge>;
  };

  const renderDailyReport = () => {
    const rows = visibleUsers.map(user => {
      const shift = shifts.find(s => s.id === user.shiftId) || defaultShift;
      const cell = getStatusCellInfo(user.id, reportDate, shift);
      return { user, shift, cell, hours: cell.rec ? calcWorkedHours(cell.rec.clockIn, cell.rec.clockOut) : null };
    });
    const workingRows = rows.filter(r => r.cell.type !== 'off');
    const presentCount = workingRows.filter(r => r.cell.type === 'present' || r.cell.type === 'late').length;
    const lateCount = workingRows.filter(r => r.cell.type === 'late').length;
    const absentCount = workingRows.filter(r => r.cell.type === 'absent').length;
    const leaveCount = workingRows.filter(r => r.cell.type === 'leave').length;
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Daily Attendance Report</h2>
            <p className="text-sm text-slate-500 mt-0.5">Shift-aware attendance — all visible staff</p>
          </div>
          <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Scheduled', value: workingRows.length, cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
            { label: 'Present', value: presentCount, cls: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
            { label: 'Late', value: lateCount, cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
            { label: 'Absent', value: absentCount, cls: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' },
            { label: 'On Leave', value: leaveCount, cls: 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400' },
          ].map(s => (
            <div key={s.label} className={`rounded-2xl p-4 ${s.cls}`}>
              <div className="text-3xl font-black">{s.value}</div>
              <div className="text-xs font-semibold uppercase tracking-wider mt-1 opacity-70">{s.label}</div>
            </div>
          ))}
        </div>
        <Card title={`Attendance Log — ${fmtDateFull(reportDate)}`} icon={Clock}>
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {['Employee', 'Department', 'Shift', 'Scheduled', 'Clock In', 'Clock Out', 'Hours', 'Status', 'Notes'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.user.id} className={`border-b border-slate-50 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/50 dark:bg-slate-800/10' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-100">{row.user.name}</div>
                      <div className="text-xs text-slate-400">{row.user.id}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">{row.user.department}</td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">{row.shift.name}</div>
                      <div className="text-xs text-slate-400 font-mono">{row.shift.gracePeriod}m grace</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">{row.shift.clockIn} – {row.shift.clockOut}</td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">{row.cell.rec?.clockIn || '—'}</td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">{row.cell.rec?.clockOut || '—'}</td>
                    <td className="px-4 py-3 font-mono font-black text-slate-800 dark:text-slate-200">{row.hours ? `${row.hours.toFixed(1)}h` : '—'}</td>
                    <td className="px-4 py-3">{reportStatusBadge(row.cell.type)}</td>
                    <td className="px-4 py-3 text-xs text-slate-400 max-w-[180px] truncate">{row.cell.rec?.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  const renderWeeklyReport = () => {
    const weekDates = Array.from({length: 7}, (_, i) => shiftDate(reportWeekStart, i));
    const weekEnd = weekDates[6];
    const prevWeek = () => setReportWeekStart(shiftDate(reportWeekStart, -7));
    const nextWeek = () => setReportWeekStart(shiftDate(reportWeekStart, 7));
    const userRows = visibleUsers.map(user => {
      const shift = shifts.find(s => s.id === user.shiftId) || defaultShift;
      const cells = weekDates.map(date => ({ date, ...getStatusCellInfo(user.id, date, shift) }));
      const workDays = cells.filter(c => c.type !== 'off' && c.type !== 'future');
      const presentDays = workDays.filter(c => c.type === 'present' || c.type === 'late').length;
      const totalHrs = cells.reduce((s, c) => s + (c.hours || 0), 0);
      return { user, shift, cells, workDayCount: workDays.length, presentDays, lateDays: workDays.filter(c => c.type === 'late').length, absentDays: workDays.filter(c => c.type === 'absent').length, totalHrs };
    });
    const totalWD = userRows.reduce((s, r) => s + r.workDayCount, 0);
    const totalP = userRows.reduce((s, r) => s + r.presentDays, 0);
    const avgRate = totalWD > 0 ? Math.round(totalP / totalWD * 100) : 0;
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Weekly Attendance Heatmap</h2>
            <p className="text-sm text-slate-500 mt-0.5">Weeks run Saturday → Friday · hover cells for details</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevWeek} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            </button>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm whitespace-nowrap">
              {fmtDateShort(reportWeekStart)} – {fmtDateShort(weekEnd)}
            </span>
            <button onClick={nextWeek} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Team Attendance', value: `${avgRate}%`, cls: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' },
            { label: 'Total Late', value: userRows.reduce((s,r)=>s+r.lateDays,0), cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
            { label: 'Total Absent', value: userRows.reduce((s,r)=>s+r.absentDays,0), cls: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' },
            { label: 'Hours Logged', value: `${userRows.reduce((s,r)=>s+r.totalHrs,0).toFixed(0)}h`, cls: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
          ].map(s => (
            <div key={s.label} className={`rounded-2xl p-4 ${s.cls}`}>
              <div className="text-3xl font-black">{s.value}</div>
              <div className="text-xs font-semibold uppercase tracking-wider mt-1 opacity-70">{s.label}</div>
            </div>
          ))}
        </div>
        <Card>
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider" style={{minWidth:'160px'}}>Employee</th>
                  {weekDates.map(date => (
                    <th key={date} className="px-1 py-3 text-center" style={{minWidth:'56px'}}>
                      <div className="text-xs font-bold text-slate-500 uppercase">{dateDayName(date)}</div>
                      <div className="text-xs text-slate-400">{fmtDateShort(date)}</div>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Total Hrs</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Attend %</th>
                </tr>
              </thead>
              <tbody>
                {userRows.map((row, i) => (
                  <tr key={row.user.id} className={`border-b border-slate-50 dark:border-slate-800/40 ${i % 2 !== 0 ? 'bg-slate-50/30 dark:bg-slate-800/10' : ''}`}>
                    <td className="px-4 py-2">
                      <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">{row.user.name}</div>
                      <div className="text-xs text-slate-400">{row.shift.name}</div>
                    </td>
                    {row.cells.map(cell => (
                      <td key={cell.date} className="px-1 py-2">
                        <ReportHeatCell
                          type={cell.type}
                          hours={cell.hours}
                          tooltipContent={
                            <div className="space-y-1.5">
                              <div className="font-bold text-sm border-b border-slate-700 pb-1.5">{row.user.name}</div>
                              <div className="text-slate-400 text-[10px] uppercase tracking-wide">{fmtDateFull(cell.date)}</div>
                              <div className="text-[10px] text-slate-500">{row.shift.name} · {row.shift.clockIn}–{row.shift.clockOut}</div>
                              {cell.rec ? (
                                <div className="space-y-1 mt-1">
                                  <div className="flex justify-between gap-4"><span className="text-slate-400">In</span><span className="font-mono font-semibold">{cell.rec.clockIn}</span></div>
                                  <div className="flex justify-between gap-4"><span className="text-slate-400">Out</span><span className="font-mono font-semibold">{cell.rec.clockOut || '—'}</span></div>
                                  <div className="flex justify-between gap-4"><span className="text-slate-400">Hours</span><span className="font-mono font-bold text-emerald-400">{cell.hours ? `${cell.hours.toFixed(1)}h` : '—'}</span></div>
                                  {cell.rec.notes && <div className="text-amber-300 text-[10px] border-t border-slate-700 pt-1">{cell.rec.notes}</div>}
                                </div>
                              ) : cell.type === 'leave' ? (
                                <div className="text-sky-300 text-xs mt-1">Approved Leave</div>
                              ) : (
                                <div className="text-rose-300 text-xs mt-1">No clock-in recorded</div>
                              )}
                            </div>
                          }
                        />
                      </td>
                    ))}
                    <td className="px-4 py-2 text-center font-mono font-bold text-sm text-slate-700 dark:text-slate-300">{row.totalHrs.toFixed(1)}h</td>
                    <td className="px-4 py-2 text-center">
                      <span className={`text-sm font-black ${row.workDayCount > 0 && Math.round(row.presentDays/row.workDayCount*100) >= 80 ? 'text-emerald-600 dark:text-emerald-400' : row.workDayCount > 0 && Math.round(row.presentDays/row.workDayCount*100) >= 60 ? 'text-amber-500 dark:text-amber-400' : 'text-rose-500 dark:text-rose-400'}`}>
                        {row.workDayCount > 0 ? `${Math.round(row.presentDays/row.workDayCount*100)}%` : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {[['bg-emerald-500','On Time'],['bg-amber-400','Late'],['bg-rose-400','Absent'],['bg-sky-400','On Leave'],['bg-slate-100 dark:bg-slate-800','Day Off']].map(([cls,lbl]) => (
              <div key={lbl} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-sm ${cls}`} />
                <span className="text-xs text-slate-500 dark:text-slate-400">{lbl}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  };

  const renderMonthlyReport = () => {
    const [yearStr, monthStr] = reportMonth.split('-');
    const year = Number(yearStr), month = Number(monthStr);
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthDates = Array.from({length: daysInMonth}, (_, i) => _fmtDate(new Date(year, month-1, i+1)));
    const prevMonth = () => { const d = new Date(year, month-2, 1); setReportMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`); };
    const nextMonth = () => { const d = new Date(year, month, 1); setReportMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`); };
    const monthLabel = new Date(year, month-1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const userRows = visibleUsers.map(user => {
      const shift = shifts.find(s => s.id === user.shiftId) || defaultShift;
      const cells = monthDates.map(date => ({ date, ...getStatusCellInfo(user.id, date, shift) }));
      const workDays = cells.filter(c => c.type !== 'off' && c.type !== 'future');
      const presentDays = workDays.filter(c => c.type === 'present' || c.type === 'late').length;
      const totalHrs = cells.reduce((s,c) => s+(c.hours||0), 0);
      const attendRate = workDays.length > 0 ? Math.round(presentDays/workDays.length*100) : 0;
      return { user, shift, cells, workDayCount: workDays.length, presentDays, lateDays: workDays.filter(c=>c.type==='late').length, absentDays: workDays.filter(c=>c.type==='absent').length, leaveDays: workDays.filter(c=>c.type==='leave').length, totalHrs, attendRate };
    });
    const teamAvg = userRows.length > 0 ? Math.round(userRows.reduce((s,r)=>s+r.attendRate,0)/userRows.length) : 0;
    const smCellStyle = { present:'bg-emerald-400 dark:bg-emerald-500', late:'bg-amber-400 dark:bg-amber-500', absent:'bg-rose-400 dark:bg-rose-500', leave:'bg-sky-400 dark:bg-sky-500', off:'bg-slate-100 dark:bg-slate-800/40', future:'opacity-20 bg-slate-200 dark:bg-slate-700' };
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Monthly Attendance Report</h2>
            <p className="text-sm text-slate-500 mt-0.5">Full month overview · hover cells for details</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            </button>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm whitespace-nowrap">{monthLabel}</span>
            <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Avg Attendance', value: `${teamAvg}%`, cls: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' },
            { label: 'Total Late Days', value: userRows.reduce((s,r)=>s+r.lateDays,0), cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
            { label: 'Total Absent Days', value: userRows.reduce((s,r)=>s+r.absentDays,0), cls: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' },
            { label: 'Total Hours', value: `${userRows.reduce((s,r)=>s+r.totalHrs,0).toFixed(0)}h`, cls: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' },
          ].map(s => (
            <div key={s.label} className={`rounded-2xl p-4 ${s.cls}`}>
              <div className="text-3xl font-black">{s.value}</div>
              <div className="text-xs font-semibold uppercase tracking-wider mt-1 opacity-70">{s.label}</div>
            </div>
          ))}
        </div>
        <Card title="Day-by-Day Heatmap" icon={Calendar} className="mb-4">
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full" style={{borderCollapse:'separate',borderSpacing:0}}>
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="px-4 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-white dark:bg-slate-900" style={{minWidth:'140px',position:'sticky',left:0,zIndex:10}}>Employee</th>
                  {monthDates.map(date => (
                    <th key={date} className="py-2 text-center" style={{minWidth:'20px',width:'20px'}}>
                      <div className="text-[9px] font-bold text-slate-400 uppercase leading-none">{dateDayName(date).slice(0,1)}</div>
                      <div className="text-[9px] font-semibold text-slate-300 dark:text-slate-600 leading-none mt-0.5">{date.slice(8)}</div>
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">%</th>
                </tr>
              </thead>
              <tbody>
                {userRows.map((row,i) => (
                  <tr key={row.user.id} className={`border-b border-slate-50 dark:border-slate-800/40 ${i%2!==0?'bg-slate-50/30 dark:bg-slate-800/10':''}`}>
                    <td className="px-4 py-2 bg-white dark:bg-slate-900" style={{position:'sticky',left:0,zIndex:5}}>
                      <div className="font-semibold text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">{row.user.name}</div>
                    </td>
                    {row.cells.map(cell => (
                      <td key={cell.date} className="py-2" style={{width:'20px',padding:'4px 2px'}}>
                        <div className="relative group">
                          <div className={`w-4 h-4 rounded-sm mx-auto cursor-default ${smCellStyle[cell.type]||smCellStyle.off}`} />
                          {cell.type !== 'off' && cell.type !== 'future' && (
                            <div className="absolute bottom-[calc(100%+4px)] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-100 z-[200] pointer-events-none">
                              <div className="bg-slate-900 border border-slate-700/60 rounded-lg shadow-xl p-2 text-xs text-white" style={{minWidth:'160px'}}>
                                <div className="font-bold text-sm mb-0.5">{row.user.name}</div>
                                <div className="text-slate-400 text-[10px]">{fmtDateFull(cell.date)}</div>
                                <div className="text-[10px] font-bold mt-1" style={{color:cell.type==='present'?'#34d399':cell.type==='late'?'#fbbf24':cell.type==='absent'?'#f87171':'#38bdf8'}}>
                                  {cell.type==='present'?'On Time':cell.type==='late'?'Late':cell.type==='absent'?'Absent':'On Leave'}
                                </div>
                                {cell.rec && <div className="font-mono text-[10px] text-slate-300 mt-0.5">{cell.rec.clockIn} → {cell.rec.clockOut || '—'}</div>}
                                {cell.hours && <div className="font-mono text-[10px] text-slate-400">{cell.hours.toFixed(1)}h worked</div>}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    ))}
                    <td className="px-3 py-2 text-center">
                      <span className={`text-xs font-black ${row.attendRate>=90?'text-emerald-500':row.attendRate>=75?'text-amber-500':'text-rose-500'}`}>{row.attendRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {[['bg-emerald-400','On Time'],['bg-amber-400','Late'],['bg-rose-400','Absent'],['bg-sky-400','Leave'],['bg-slate-100 dark:bg-slate-800','Day Off']].map(([cls,lbl]) => (
              <div key={lbl} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-sm ${cls}`} />
                <span className="text-xs text-slate-500 dark:text-slate-400">{lbl}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Monthly Summary by Employee" icon={Users}>
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {['Employee','Shift','Sched. Days','Present','Late','Absent','On Leave','Total Hours','Attend %'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {userRows.map((row,i) => (
                  <tr key={row.user.id} className={`border-b border-slate-50 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${i%2!==0?'bg-slate-50/50 dark:bg-slate-800/10':''}`}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-100">{row.user.name}</div>
                      <div className="text-xs text-slate-400">{row.user.department}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{row.shift.name}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center">{row.workDayCount}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center text-emerald-600 dark:text-emerald-400">{row.presentDays}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center text-amber-600 dark:text-amber-400">{row.lateDays}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center text-rose-600 dark:text-rose-400">{row.absentDays}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center text-sky-600 dark:text-sky-400">{row.leaveDays}</td>
                    <td className="px-4 py-3 font-mono font-bold text-center">{row.totalHrs.toFixed(1)}h</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-black text-sm ${row.attendRate>=90?'text-emerald-600 dark:text-emerald-400':row.attendRate>=75?'text-amber-600 dark:text-amber-400':'text-rose-600 dark:text-rose-400'}`}>{row.attendRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  const renderAttendanceReports = () => (
    <div>
      <SegmentControl
        options={[{id:'daily',label:'Daily Report'},{id:'weekly',label:'Weekly Heatmap'},{id:'monthly',label:'Monthly Report'},{id:'logs',label:'Attendance Logs'}]}
        active={subTab.reports}
        onChange={v => setSubTab(prev => ({...prev, reports: v}))}
      />
      {subTab.reports === 'daily' && renderDailyReport()}
      {subTab.reports === 'weekly' && renderWeeklyReport()}
      {subTab.reports === 'monthly' && renderMonthlyReport()}
      {subTab.reports === 'logs' && renderAttendanceContent()}
    </div>
  );

  const renderScheduling = () => (
    <div>
      <SegmentControl 
        options={[{id: 'shifts', label: 'Shift Schedules'}, {id: 'calendar', label: 'Company Calendar'}]}
        active={subTab.scheduling}
        onChange={(v) => setSubTab(prev => ({...prev, scheduling: v}))}
      />
      {subTab.scheduling === 'shifts' ? renderShiftsContent() : renderCalendarContent()}
    </div>
  );

  const renderAuditLog = () => {
    const actionColors = {
      APPROVE_LEAVE: 'green', REJECT_LEAVE: 'red', CANCEL_LEAVE: 'red',
      ENFORCE_VIOLATION: 'red', UNDO_ENFORCEMENT: 'yellow', RETRACT_ENFORCEMENT: 'yellow',
      WAIVE_ATTENDANCE: 'green', EDIT_SALARY: 'blue', EDIT_ATTENDANCE: 'blue',
      EDIT_SHIFT: 'blue', ADD_VIOLATION_RULE: 'gray', DELETE_VIOLATION: 'red',
      ADD_BONUS: 'green', AWARD_BONUS: 'green',
    };
    const filtered = auditLog.filter(e => {
      const day = e.timestamp.slice(0, 10);
      if (auditFilterStart && day < auditFilterStart) return false;
      if (auditFilterEnd && day > auditFilterEnd) return false;
      return true;
    });
    const exportCsv = () => {
      const header = ['Timestamp', 'Actor', 'Action', 'Target Type', 'Target ID', 'Detail', 'Old Value', 'New Value'];
      const rows = filtered.map(e => [e.timestamp, e.actorName, e.action, e.targetType, e.targetId || '', e.detail, e.oldValue ?? '', e.newValue ?? '']);
      const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'audit_log.csv'; a.click();
      URL.revokeObjectURL(url);
    };
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <Card title="Audit Log" icon={ShieldCheck} description="All mutating HR actions with actor, timestamp, and before/after values."
          action={
            <div className="flex items-center gap-3">
              <input type="date" value={auditFilterStart} onChange={e => setAuditFilterStart(e.target.value)}
                className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
              <span className="text-slate-400 text-xs">→</span>
              <input type="date" value={auditFilterEnd} onChange={e => setAuditFilterEnd(e.target.value)}
                className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40" />
              <button onClick={exportCsv} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          }
        >
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">No audit entries yet.</p>
              <p className="text-xs mt-1">Actions like salary edits, leave approvals, and violation enforcement will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/60">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60">
                  <tr>
                    {['Timestamp', 'Actor', 'Action', 'Target', 'Detail', 'Change'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">{e.timestamp.replace('T', ' ').slice(0, 19)}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">{e.actorName}</td>
                      <td className="px-4 py-3 whitespace-nowrap"><Badge variant={actionColors[e.action] || 'gray'}>{e.action.replace(/_/g, ' ')}</Badge></td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{e.targetType}{e.targetId ? ` · ${e.targetId}` : ''}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">{e.detail}</td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {(e.oldValue !== null && e.oldValue !== undefined) || (e.newValue !== null && e.newValue !== undefined) ? (
                          <span className="font-mono">
                            <span className="text-rose-500">{String(e.oldValue ?? '—')}</span>
                            <span className="text-slate-400 mx-1">→</span>
                            <span className="text-emerald-600">{String(e.newValue ?? '—')}</span>
                          </span>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    );
  };

  const renderSettings = () => (
    <div>
      <SegmentControl
        options={[{ id: 'directory', label: 'Team Directory' }, { id: 'scheduling', label: 'Scheduling' }]}
        active={settingsSection}
        onChange={(v) => setSettingsSection(v)}
      />
      {settingsSection === 'directory' ? renderDirectoryContent() : renderScheduling()}
    </div>
  );

  const renderPerformance = () => (
    <div>
      <SegmentControl 
        options={[{id: 'disciplinary', label: 'Violation Records'}, {id: 'rewards', label: 'Rewards & Bonuses'}]}
        active={subTab.performance}
        onChange={(v) => setSubTab(prev => ({...prev, performance: v}))}
      />
      {subTab.performance === 'disciplinary' ? renderViolationsContent() : renderRewardsContent()}
    </div>
  );

  const renderDashboardContent = () => {
    const myAttendance = attendanceData.filter(a => a.userId === currentUser.id);
    const myAttendanceFiltered = myAttendance.filter(a => a.date >= myRecordsRange.start && a.date <= myRecordsRange.end);
    const myLeaves = leavesData.filter(l => l.userId === currentUser.id);
    const myViolations = violationsData.filter(v => v.userId === currentUser.id);
    const myRewards = rewardsData.filter(r => r.userId === currentUser.id);

    const annualLeaveEntitlement = 14;
    const approvedLeaveDays = myLeaves
      .filter(l => l.status === 'Approved' && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0) - (l.holidayRefundDays || 0), 0);
    const cancelledLeaveDaysUsed = myLeaves
      .filter(l => l.status === 'Cancelled' && l.type === 'Annual')
      .reduce((sum, l) => sum + ((l.days || 0) - (l.refundedDays ?? (l.days || 0))), 0);
    const pendingAnnualDays = myLeaves
      .filter(l => l.status?.includes('Pending') && l.type === 'Annual')
      .reduce((sum, l) => sum + (l.days || 0), 0);
    const leaveBalance = annualLeaveEntitlement - approvedLeaveDays - cancelledLeaveDaysUsed;
    const projectedBalance = leaveBalance - pendingAnnualDays;
    const pendingCount = currentUser?.role !== 'Employee'
      ? leaves.filter(l => l?.status?.includes('Pending')).length
      : myLeaves.filter(l => l?.status?.includes('Pending')).length;

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Leave Balance</p>
                <h4 className="text-3xl font-black text-slate-800 dark:text-slate-100 leading-none">{leaveBalance}<span className="text-sm font-semibold text-slate-400 ml-1">days</span></h4>
                <p className="text-xs text-slate-400 mt-2">{approvedLeaveDays + cancelledLeaveDaysUsed} of {annualLeaveEntitlement} used</p>
                {pendingAnnualDays > 0 && (
                  <p className="text-xs text-amber-500 mt-1 font-semibold flex items-center gap-1">
                    <Clock4 className="w-3 h-3" />{pendingAnnualDays} day(s) pending approval
                  </p>
                )}
                {pendingAnnualDays > 0 && projectedBalance < 0 && (
                  <p className="text-xs text-rose-500 mt-0.5 font-semibold">Projected deficit if approved</p>
                )}
              </div>
              <div className="w-10 h-10 bg-sky-100 dark:bg-sky-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <CalendarDays className="w-5 h-5 text-sky-600 dark:text-sky-400"/>
              </div>
            </div>
            <div className="mt-3 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div className="h-full bg-sky-400 rounded-l-full transition-all duration-700" style={{ width: `${Math.min(((approvedLeaveDays + cancelledLeaveDaysUsed) / annualLeaveEntitlement) * 100, 100)}%` }} />
              {pendingAnnualDays > 0 && (
                <div className="h-full bg-amber-300 transition-all duration-700" style={{ width: `${Math.min((pendingAnnualDays / annualLeaveEntitlement) * 100, 100 - ((approvedLeaveDays + cancelledLeaveDaysUsed) / annualLeaveEntitlement) * 100)}%` }} />
              )}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Active Violations</p>
                <h4 className="text-3xl font-black text-slate-800 dark:text-slate-100 leading-none">{myViolations.filter(v => v.status === 'Open').length}</h4>
                <p className="text-xs text-slate-400 mt-2">{myViolations.filter(v => v.status === 'Penalized').length} penalized total</p>
              </div>
              <div className="w-10 h-10 bg-rose-100 dark:bg-rose-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400"/>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">{currentUser?.role !== 'Employee' ? 'Pending Approvals' : 'Pending Requests'}</p>
                <h4 className="text-3xl font-black text-slate-800 dark:text-slate-100 leading-none">{pendingCount}</h4>
                <p className="text-xs text-slate-400 mt-2">awaiting action</p>
              </div>
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock4 className="w-5 h-5 text-amber-600 dark:text-amber-400"/>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card title="Quick Actions" icon={Activity}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Employee Facing Actions */}
                <button onClick={() => setClockedIn(!clockedIn)} className={`col-span-2 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm ${clockedIn ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border-2 border-rose-200' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-500/25 border-2 border-indigo-600'}`}>
                  <Clock className="w-4 h-4" />{clockedIn ? 'Clock Out' : 'Clock In'}
                </button>
                <button onClick={() => { 
                  setSubTab(prev => ({...prev, employee_dashboard: 'leaves'}));
                  openModal('REQUEST_LEAVE'); 
                }} className="col-span-2 py-3 px-4 rounded-xl font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm">
                  <FileText className="w-4 h-4 text-slate-400" />Request Leave
                </button>
                
                {/* Manager Facing Actions */}
                {currentUser?.role !== 'Employee' && (
                  <>
                    <button onClick={() => { setSubTab(prev => ({...prev, performance: 'disciplinary'})); openModal('ADD_VIOLATION'); }} className="col-span-2 py-3 px-4 rounded-xl font-bold bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 border-2 border-rose-100 dark:border-rose-900/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm">
                      <AlertTriangle className="w-4 h-4" />Log Violation
                    </button>
                    <button onClick={() => { setSubTab(prev => ({...prev, performance: 'rewards'})); openModal('ADD_BONUS'); }} className="col-span-2 py-3 px-4 rounded-xl font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 border-2 border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm">
                      <Award className="w-4 h-4" />Nominate Bonus
                    </button>
                  </>
                )}
              </div>
              {currentUser?.role === 'Employee' && (
                <p className="text-xs text-slate-500 mt-4 flex items-center gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Checking in late automatically triggers the T&A Webhook to the Violations Engine.
              </p>
            )}
          </Card>

          {/* Visual Analytics */}
          <div className={`grid grid-cols-1 ${currentUser?.role !== 'Employee' ? 'sm:grid-cols-2' : 'lg:w-1/2'} gap-4`}>
            <MiniBarChart data={attendanceChartData} title="Attendance Health" icon={BarChart3} />
            {currentUser?.role !== 'Employee' && (
              <MiniBarChart data={violationsChartData} title="Infraction Severity" icon={ShieldAlert} />
            )}
          </div>

          {/* Manager Specific: Pending Items summary */}
          {currentUser?.role !== 'Employee' && (
             <Card title="Pending Team Tasks" icon={CheckCircle2}>
               {leaves.filter(l => l?.status?.includes('Pending')).length === 0 && violations.filter(v => v.status === 'Under_Review').length === 0 && attendanceData.filter(a => a.appealStatus === 'Pending').length === 0 ? (
                 <EmptyState message="You're all caught up! No pending approvals or appeals." icon={CheckCircle2} />
               ) : (
                 <div className="space-y-3">
                   {leaves.filter(l => l?.status?.includes('Pending')).map((leave, i) => (
                     <div key={`l-${i}`} className="flex justify-between items-center p-3.5 rounded-xl border border-amber-100 dark:border-amber-900/30 bg-amber-50/60 dark:bg-amber-900/10">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                           <CalendarDays className="w-4 h-4 text-amber-600" />
                         </div>
                         <div>
                           <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === leave.userId)?.name}</p>
                           <p className="text-xs text-slate-500">{leave.type} Leave · {leave.days} days</p>
                         </div>
                       </div>
                       <button type="button" onClick={() => openLeaveReviewModal(leave)} className="text-xs font-bold text-amber-700 hover:text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors">Review</button>
                     </div>
                   ))}
                   {violations.filter(v => v.status === 'Under_Review').map((v, i) => (
                     <div key={`v-${i}`} className="flex justify-between items-center p-3.5 rounded-xl border border-violet-100 dark:border-violet-900/30 bg-violet-50/60 dark:bg-violet-900/10">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                           <AlertTriangle className="w-4 h-4 text-violet-600" />
                         </div>
                         <div>
                           <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === v.userId)?.name}</p>
                           <p className="text-xs text-slate-500">Violation appeal pending review</p>
                         </div>
                       </div>
                       <button type="button" onClick={() => openViolationReviewModal(v)} className="text-xs font-bold text-violet-700 hover:text-violet-900 bg-violet-100 hover:bg-violet-200 px-3 py-1.5 rounded-lg transition-colors">Review</button>
                     </div>
                   ))}
                   {attendanceData.filter(a => a.appealStatus === 'Pending').map((log, i) => (
                     <div key={`aa-${i}`} className="flex justify-between items-center p-3.5 rounded-xl border border-sky-100 dark:border-sky-900/30 bg-sky-50/60 dark:bg-sky-900/10">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-sky-100 dark:bg-sky-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                           <Clock className="w-4 h-4 text-sky-600" />
                         </div>
                         <div>
                           <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{usersData.find(u => u.id === log.userId)?.name}</p>
                           <p className="text-xs text-slate-500">Attendance appeal · {log.status} · {log.date}</p>
                         </div>
                       </div>
                       <button type="button" onClick={() => openAttendanceAppealReviewModal(log)} className="text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-100 hover:bg-sky-200 px-3 py-1.5 rounded-lg transition-colors">Review</button>
                     </div>
                   ))}
                 </div>
               )}
             </Card>
          )}

          {/* Unified Personal Records Tab for ALL Users */}
          <div className="mt-2 space-y-4">
            <div className="flex justify-between items-center">
               <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">My Personal Records</h3>
               {subTab.employee_dashboard === 'attendance' && (
                 <div className="flex items-center gap-2">
                   <input
                     type="date"
                     value={myRecordsRange.start}
                     onChange={(e) => setMyRecordsRange(prev => ({ ...prev, start: e.target.value }))}
                     className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                   />
                   <span className="text-slate-400 text-sm">—</span>
                   <input
                     type="date"
                     value={myRecordsRange.end}
                     onChange={(e) => setMyRecordsRange(prev => ({ ...prev, end: e.target.value }))}
                     className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                   />
                 </div>
               )}
            </div>
            <SegmentControl
              options={[{id: 'attendance', label: 'Attendance'}, {id: 'leaves', label: 'Leaves'}, {id: 'violations', label: 'Violations'}, {id: 'rewards', label: 'Rewards'}, {id: 'reviews', label: 'Reviews'}, {id: 'announcements', label: 'Announcements'}]}
              active={subTab.employee_dashboard}
              onChange={(v) => setSubTab(prev => ({...prev, employee_dashboard: v}))}
            />
            <Card>
              {subTab.employee_dashboard === 'attendance' && (
                  renderTable(['Date', 'Clock In', 'Clock Out', 'Status', 'Actions'], myAttendanceFiltered, (log, i) => {
                    const possibleRuleName = log.status === 'Late' ? 'Late Check-in' : log.status === 'Absent' ? 'Unauthorized Absence' : null;
                    const matchingRule = possibleRuleName ? violationRules.find(r => r.name === possibleRuleName) : null;
                    const matchingViolation = matchingRule ? violationsData.find(v => v.userId === log.userId && v.date === log.date && v.ruleId === matchingRule.id) : null;
                    return (
                    <tr
                      key={log.id || i}
                      role="button"
                      tabIndex={0}
                      onClick={() => openModal('VIEW_ATTENDANCE', log)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('VIEW_ATTENDANCE', log); } }}
                      className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{log.date}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.clockIn}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.clockOut}</td>
                      <td className="px-6 py-4"><Badge variant={log.status === 'On Time' || log.status === 'Excused' ? 'green' : log.status === 'Late' ? 'red' : 'gray'}>{log.status}</Badge></td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2 items-center">
                          {matchingViolation && matchingViolation.status === 'Open' && (
                            <button type="button" onClick={() => openModal('ADD_EXCUSE', { id: matchingViolation.id })} className="text-sky-700 bg-sky-50 dark:bg-sky-900/20 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 text-xs font-semibold transition-colors">Submit Excuse</button>
                          )}
                          {matchingViolation && matchingViolation.status === 'Penalized' && (
                            <button type="button" onClick={() => openModal('APPEAL_VIOLATION', { id: matchingViolation.id })} className="text-amber-700 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/40 hover:bg-amber-100 text-xs font-semibold transition-colors">Appeal Violation</button>
                          )}
                          {!matchingViolation && (log.status === 'Late' || log.status === 'Absent') && (
                            <>
                              {!log.appealStatus && (
                                <button type="button" onClick={() => openModal('APPEAL_ATTENDANCE', { id: log.id })} className="text-violet-700 bg-violet-50 dark:bg-violet-900/20 px-3 py-1.5 rounded-lg border border-violet-200 dark:border-violet-800/40 hover:bg-violet-100 text-xs font-semibold transition-colors">Appeal</button>
                              )}
                              {log.appealStatus === 'Pending' && (
                                <span className="text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-800/40 text-xs font-semibold">Under Review</span>
                              )}
                              {log.appealStatus === 'Rejected' && (
                                <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Rejected', text: log.appealRejectReason })} className="text-rose-700 bg-rose-50 dark:bg-rose-900/20 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800/40 hover:bg-rose-100 text-xs font-semibold transition-colors">View Rejection</button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )})
                )}
                {subTab.employee_dashboard === 'leaves' && (
                  renderTable(['Type', 'Duration', 'Days', 'State', 'Actions'], myLeaves, (leave, i) => (
                    <tr key={i} role="button" tabIndex={0} onClick={() => openLeaveReviewModal(leave)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLeaveReviewModal(leave); } }} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer">
                      <td className="px-6 py-4 text-slate-700 font-medium">{leave.type}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{leave.startDate} <span className="mx-1 text-slate-300">→</span> {leave.endDate}</td>
                      <td className="px-6 py-4 font-bold text-slate-700">{leave.days}d</td>
                      <td className="px-6 py-4"><Badge variant={leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'red' : leave?.status?.includes('Pending') ? 'yellow' : 'gray'}>{leave?.status?.replace('_', ' ')}</Badge></td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2 items-center flex-wrap">
                        {leave.reason && (
                          <button onClick={() => openModal('VIEW_REASON', { title: 'Leave Request Reason', text: leave.reason, attachment: leave.attachment })} className="text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800/40 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Reason</button>
                        )}
                        {leave.rejectReason && (
                          <button onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="text-rose-600 bg-rose-50 dark:bg-rose-900/20 px-2 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800/40 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Rejection</button>
                        )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
                {subTab.employee_dashboard === 'violations' && (
                  renderTable(['Violation Type', 'Severity', 'State', 'Penalty / Impact', 'Actions'], myViolations, (v, i) => {
                    const rule = violationRules.find(r => r.id === v.ruleId) || { name: 'Unknown Rule', severity: 'Unknown' };
                    const typeDisplay = getViolationTypeDisplay(v, rule);
                    return (
                      <tr key={i} role="button" tabIndex={0} onClick={() => openViolationReviewModal(v)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViolationReviewModal(v); } }} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer">
                        <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{typeDisplay}</td>
                        <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
                        <td className="px-6 py-4"><Badge variant={v.status === 'Open' ? 'blue' : v?.status?.includes('Review') ? 'purple' : v.status === 'Penalized' ? 'red' : 'green'}>{v?.status?.replace('_', ' ')}</Badge></td>
                        <td className="px-6 py-4 font-bold text-rose-600">{v.status === 'Penalized' ? (v.deductionDays > 0 ? `-${v.deductionDays} Day(s)` : 'Warning') : <span className="text-slate-400 font-normal text-xs italic">Pending</span>}</td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap gap-2 items-center">
                          {v.status === 'Open' && <button onClick={() => openModal('ADD_EXCUSE', { id: v.id })} className="text-sky-700 bg-sky-50 dark:bg-sky-900/20 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 text-xs font-semibold transition-colors">Submit Excuse</button>}
                          {v.status === 'Penalized' && <button onClick={() => openModal('APPEAL_VIOLATION', { id: v.id })} className="text-amber-700 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/40 hover:bg-amber-100 text-xs font-semibold transition-colors">Appeal Decision</button>}
                          {(v.appealReason || v.excuse) && (
                            <button onClick={() => openModal('VIEW_REASON', { title: v.appealReason ? 'Appeal Reason' : 'Excuse Details', text: v.appealReason || v.excuse, attachment: v.attachment })} className="text-violet-700 bg-violet-50 dark:bg-violet-900/20 px-2 py-1.5 rounded-lg border border-violet-200 dark:border-violet-800/40 hover:bg-violet-100 text-xs font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> {v.appealReason ? 'View Appeal' : 'View Excuse'}</button>
                          )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
                {subTab.employee_dashboard === 'rewards' && (
                renderTable(['Bonus Type', 'Trigger Category', 'Amount', 'Reason', 'State'], myRewards, (r, i) => (
                  <tr
                    key={r.id || i}
                    role="button"
                    tabIndex={0}
                    onClick={() => openModal('VIEW_BONUS', r)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('VIEW_BONUS', r); } }}
                    className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{r.type}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{r.category}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600 text-lg">+${r.amount}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs max-w-[200px]" title={r.reason}>{previewCell(r.reason)}</td>
                    <td className="px-6 py-4"><Badge variant={r.status === 'Awarded' ? 'green' : 'yellow'}>{r?.status?.replace('_', ' ')}</Badge></td>
                  </tr>
                ))
              )}
              {subTab.employee_dashboard === 'reviews' && (() => {
                const myReviewRecords = reviewRecords.filter(r => r.employeeId === currentUser.id);
                const statusBadgeVariant = (s) => ({ Pending_Self: 'yellow', Pending_Manager: 'blue', Pending_HR: 'indigo', Completed: 'green' }[s] || 'gray');
                if (!myReviewRecords.length) return (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3">
                      <ClipboardList className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-sm font-semibold text-slate-500">No review records yet</p>
                    <p className="text-xs text-slate-400 mt-1">Your performance reviews will appear here when a cycle is active.</p>
                  </div>
                );
                return renderTable(
                  ['Cycle', 'Period', 'Template', 'Status', 'Self Avg', 'Final Rating', 'Action'],
                  myReviewRecords,
                  (rec) => {
                    const cycle = reviewCycles.find(c => c.id === rec.cycleId);
                    const template = reviewTemplates.find(t => t.id === rec.templateId);
                    const selfAvg = rec.selfAssessment ? (Object.values(rec.selfAssessment.ratings).reduce((a, b) => a + b, 0) / Object.values(rec.selfAssessment.ratings).length).toFixed(1) : null;
                    return (
                      <ClickableRow key={rec.id} onOpen={() => openModal('VIEW_REVIEW', rec)}>
                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100 text-sm">{cycle?.name}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{cycle?.period}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{template?.name}</td>
                        <td className="px-6 py-4"><Badge variant={statusBadgeVariant(rec.status)}>{rec.status.replace(/_/g, ' ')}</Badge></td>
                        <td className="px-6 py-4 font-mono text-sm">
                          {selfAvg ? <span className={RATING_COLORS[Math.round(selfAvg)]}>{selfAvg}</span> : <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-6 py-4 font-mono text-sm">
                          {rec.hrFeedback ? <span className={RATING_COLORS[rec.hrFeedback.finalRating]}>{rec.hrFeedback.finalRating} <span className="text-xs font-normal text-slate-500">{RATING_LABELS[rec.hrFeedback.finalRating]}</span></span> : <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                          {rec.status === 'Pending_Self' && (
                            <button
                              onClick={() => openModal('SELF_ASSESSMENT', rec)}
                              className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
                            >
                              Start Assessment
                            </button>
                          )}
                          {rec.status !== 'Pending_Self' && (
                            <button
                              onClick={() => openModal('VIEW_REVIEW', rec)}
                              className="text-xs px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            >
                              View
                            </button>
                          )}
                        </td>
                      </ClickableRow>
                    );
                  }
                );
              })()}
              {subTab.employee_dashboard === 'announcements' && (() => {
                const myAnnouncements = getAnnouncementsForUser(currentUser).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
                if (!myAnnouncements.length) return (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3">
                      <Megaphone className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-sm font-semibold text-slate-500">No announcements for you yet</p>
                  </div>
                );
                return (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {myAnnouncements.map(ann => {
                      const isRead = announcementReads.some(r => r.announcementId === ann.id && r.userId === currentUser.id);
                      return (
                        <div key={ann.id} className={`p-5 ${isRead ? '' : 'bg-indigo-50/40 dark:bg-indigo-900/10'}`}>
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border capitalize ${PRIORITY_BADGE_CLASSES[ann.priority]}`}>{ann.priority}</span>
                                {!isRead && <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">● New</span>}
                                <span className="text-xs text-slate-400">{ann.createdAt}</span>
                              </div>
                              <p className="font-bold text-slate-900 dark:text-slate-100 text-sm mb-1">{ann.title}</p>
                              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{ann.body}</p>
                            </div>
                            {!isRead && (
                              <button
                                onClick={() => setAnnouncementReads(prev => [...prev, { announcementId: ann.id, userId: currentUser.id, readAt: new Date().toISOString() }])}
                                className="flex-shrink-0 text-xs font-bold px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                              >
                                Mark as Read
                              </button>
                            )}
                            {isRead && <span className="flex-shrink-0 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Read</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderPayroll = () => {
    const payrollData = visibleUsers.map(u => {
      const userViolations = violationsData.filter(v => v.userId === u.id && v.status === 'Penalized');
      const totalDeductionDays = userViolations.reduce((sum, v) => sum + (v.deductionDays || 0), 0);
      const dailyRate = (u.baseSalary || 0) / 30; // Assuming 30 days per month
      const deductionAmount = Math.round(totalDeductionDays * dailyRate);
      
      const userRewards = rewards.filter(r => r.userId === u.id && r.status === 'Awarded');
      const bonusAmount = userRewards.reduce((sum, r) => sum + (r.amount || 0), 0);
      const net = (u.baseSalary || 0) - deductionAmount + bonusAmount;
      
      return { userObj: u, name: u.name, baseSalary: u.baseSalary || 0, deductionAmount, bonusAmount, net, totalDeductionDays };
    });

    const handlePayrollExport = () => {
      const exportData = payrollData.map(row => ({ Employee_ID: row.userObj.id, Employee_Name: row.name, Base_Salary: row.baseSalary, Violations_Deduction_Amount: row.deductionAmount, Total_Deduction_Days: row.totalDeductionDays, Bonus_Addition_Amount: row.bonusAmount, Net_Pay: row.net, Bank_Transfer_Type: row.userObj.bankDetails?.type ? BANK_TYPE_LABELS[row.userObj.bankDetails.type] : 'Not Set', Bank_Full_Name: row.userObj.bankDetails?.fullName || '', Bank_Name: row.userObj.bankDetails?.bankName || '', Account_No: maskAccountNo(row.userObj.bankDetails?.accountNo), IBAN: row.userObj.bankDetails?.iban || '' }));
      exportToCSV('Payroll_Frozen_Ledger.csv', exportData); openModal('EXPORT_SUCCESS');
    };
    const handlePayrollExportHTML = () => {
      const exportData = payrollData.map(row => ({ Employee_ID: row.userObj.id, Employee_Name: row.name, Base_Salary: row.baseSalary, Violations_Deduction_Amount: row.deductionAmount, Total_Deduction_Days: row.totalDeductionDays, Bonus_Addition_Amount: row.bonusAmount, Net_Pay: row.net, Bank_Transfer_Type: row.userObj.bankDetails?.type ? BANK_TYPE_LABELS[row.userObj.bankDetails.type] : 'Not Set', Bank_Full_Name: row.userObj.bankDetails?.fullName || '', Bank_Name: row.userObj.bankDetails?.bankName || '', Account_No: maskAccountNo(row.userObj.bankDetails?.accountNo), IBAN: row.userObj.bankDetails?.iban || '' }));
      exportToHTML('Payroll_Frozen_Ledger.html', 'Payroll Frozen Ledger', exportData); openModal('EXPORT_SUCCESS');
    };

    return (
      <div className="animate-in fade-in duration-300">
        <Card 
          title={currentUser?.role === 'Employee' ? "My Monthly Ledger" : "Payroll Pre-Processing Engine"} 
          icon={DollarSign}
          action={currentUser?.role === 'HR_Admin' && (
            <div className="flex gap-2">
              <button onClick={handlePayrollExport} className="bg-slate-800 dark:bg-slate-700 text-white px-4 py-2 rounded-xl font-semibold text-sm hover:bg-slate-700 dark:hover:bg-slate-600 flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"><Download className="w-4 h-4"/> Export CSV</button>
              <button onClick={handlePayrollExportHTML} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold text-sm hover:bg-indigo-700 flex items-center gap-2 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]"><FileCode className="w-4 h-4"/> Export HTML</button>
            </div>
          )}
        >
          {currentUser?.role !== 'Employee' && (
            <div className="bg-indigo-50/60 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 p-5 rounded-2xl mb-6 flex items-start gap-4">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/60 rounded-xl flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mb-1">End-of-Month Synthesis Matrix</h4>
                <code className="text-xs text-indigo-700 dark:text-indigo-400 font-mono bg-white dark:bg-indigo-950/60 px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-800/40 inline-block">Base Salary − Violations − Unpaid Leave + Bonuses = Net Ledger</code>
              </div>
            </div>
          )}
          {renderTable(['Employee', 'Base Salary', 'Violations (Deduct)', 'Bonuses (Add)', 'Net Ledger'], payrollData, (row, i) => (
            <ClickableRow
              rowKey={row.userObj?.id || i}
              className="text-base"
              onOpen={() => openModal('VIEW_RECORD', {
                title: 'Payroll ledger row',
                icon: DollarSign,
                description: `${row.name} · ${row.userObj?.id || ''}`,
                actions: currentUser?.role === 'HR_Admin' && (
                  <button type="button" onClick={() => { closeModal(); openModal('EDIT_SALARY', row.userObj); }} className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700 dark:hover:bg-slate-600 shadow-sm transition-all active:scale-[0.98]">Edit base salary</button>
                ),
                fields: [
                  { label: 'Employee', value: row.name },
                  { label: 'Employee ID', value: row.userObj?.id || '' },
                  { label: 'Base salary', value: `$${Number(row.baseSalary).toLocaleString()}` },
                  { label: 'Violation deduction days', value: `${row.totalDeductionDays} day(s)` },
                  { label: 'Violation deduction amount', value: `-$${Number(row.deductionAmount).toLocaleString()}` },
                  { label: 'Bonuses amount', value: `+$${Number(row.bonusAmount).toLocaleString()}` },
                  { label: 'Net ledger', value: row.net < 0 ? `$${Number(row.net).toLocaleString()} ⚠ Deficit — deductions exceed base salary` : `$${Number(row.net).toLocaleString()}` },
                ],
              })}
            >
              <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{row.name}</td>
              <td className="px-6 py-4 font-medium text-slate-600 flex items-center gap-2">
                ${row.baseSalary.toLocaleString()}
                {currentUser?.role === 'HR_Admin' && (
                  <button onClick={(e) => { e.stopPropagation(); openModal('EDIT_SALARY', row.userObj); }} className="p-1 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit Base Salary"><Edit className="w-3.5 h-3.5"/></button>
                )}
              </td>
              <td className="px-6 py-4 text-rose-600 font-bold">
                -${row.deductionAmount.toLocaleString()} <span className="text-xs font-normal text-slate-400 block tracking-wide">({row.totalDeductionDays} days)</span>
              </td>
              <td className="px-6 py-4 text-emerald-600 font-bold">+${row.bonusAmount.toLocaleString()}</td>
              <td className={`px-6 py-4 font-black text-lg flex items-center gap-2 ${row.net < 0 ? 'text-rose-600' : 'text-slate-900 dark:text-slate-100'}`}>
                {row.net < 0 && <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />}
                ${row.net.toLocaleString()}
                {row.net < 0 && <span className="text-xs font-semibold text-rose-400 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded ml-1">Deficit</span>}
              </td>
            </ClickableRow>
          ))}
        </Card>
      </div>
    );
  };

  const avgRatings = (ratings) => {
    if (!ratings) return null;
    const vals = Object.values(ratings);
    if (!vals.length) return null;
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  };

  const renderPerformanceReviews = () => {
    const isHR = currentUser.role === 'HR_Admin';
    const tabs = isHR
      ? [{ id: 'cycles', label: 'Cycles' }, { id: 'reviews', label: 'Reviews' }, { id: 'analytics', label: 'Analytics' }, { id: 'templates', label: 'Templates' }]
      : [{ id: 'reviews', label: 'Reviews' }];

    const statusBadgeVariant = (s) => ({ Pending_Self: 'yellow', Pending_Manager: 'blue', Pending_HR: 'indigo', Completed: 'green' }[s] || 'gray');
    const cycleBadgeVariant = (s) => ({ Draft: 'gray', Active: 'green', Closed: 'blue' }[s] || 'gray');

    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Performance Reviews</h1>
        <SegmentControl
          options={tabs}
          active={subTab.performance_reviews}
          onChange={(id) => setSubTab(p => ({ ...p, performance_reviews: id }))}
        />

        {/* ── CYCLES TAB ── */}
        {subTab.performance_reviews === 'cycles' && isHR && (
          <Card
            title="Review Cycles"
            icon={CalendarDays}
            action={<button onClick={() => openModal('ADD_REVIEW_CYCLE')} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"><Plus className="w-4 h-4" />New Cycle</button>}
          >
            {renderTable(
              ['Cycle Name', 'Period', 'Dates', 'Status', 'Employees', 'Actions'],
              reviewCycles,
              (cycle) => (
                <ClickableRow key={cycle.id} onOpen={() => openModal('VIEW_CYCLE', cycle)}>
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">{cycle.name}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{cycle.period}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-mono text-xs">{cycle.startDate} → {cycle.endDate}</td>
                  <td className="px-6 py-4"><Badge variant={cycleBadgeVariant(cycle.status)}>{cycle.status}</Badge></td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{reviewRecords.filter(r => r.cycleId === cycle.id).length}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                      {cycle.status === 'Draft' && (
                        <button onClick={() => openModal('ACTIVATE_CYCLE', cycle)} className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 rounded-lg font-semibold hover:bg-emerald-200 transition-colors">Activate</button>
                      )}
                      {cycle.status === 'Active' && (
                        <button onClick={() => openModal('CLOSE_CYCLE', cycle)} className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 rounded-lg font-semibold hover:bg-slate-200 transition-colors">Close</button>
                      )}
                      {cycle.status === 'Draft' && (
                        <button onClick={() => openConfirm(`Delete cycle "${cycle.name}"? This cannot be undone.`, () => setReviewCycles(p => p.filter(c => c.id !== cycle.id)))} className="text-xs px-2.5 py-1 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-lg font-semibold hover:bg-rose-100 transition-colors">Delete</button>
                      )}
                    </div>
                  </td>
                </ClickableRow>
              ),
              'No review cycles yet.'
            )}
          </Card>
        )}

        {/* ── REVIEWS TAB ── */}
        {subTab.performance_reviews === 'reviews' && (() => {
          const visibleRecords = reviewRecords.filter(r => {
            if (isHR) return true;
            const emp = usersData.find(u => u.id === r.employeeId);
            return emp?.managerId === currentUser.id;
          });
          return (
            <Card title="Review Records" icon={ClipboardList}>
              {renderTable(
                ['Employee', 'Job Title', 'Cycle', 'Status', 'Self Avg', 'Mgr Avg', 'Final', 'Actions'],
                visibleRecords,
                (rec) => {
                  const emp = usersData.find(u => u.id === rec.employeeId);
                  const cycle = reviewCycles.find(c => c.id === rec.cycleId);
                  const selfAvg = avgRatings(rec.selfAssessment?.ratings);
                  const mgrAvg = avgRatings(rec.managerReview?.ratings);
                  return (
                    <ClickableRow key={rec.id} onOpen={() => openModal('VIEW_REVIEW', rec)}>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">{emp?.name}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{emp?.jobTitle}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-sm">{cycle?.name}</td>
                      <td className="px-6 py-4"><Badge variant={statusBadgeVariant(rec.status)}>{rec.status.replace(/_/g, ' ')}</Badge></td>
                      <td className="px-6 py-4 font-mono text-sm">{selfAvg ? <span className={RATING_COLORS[Math.round(selfAvg)]}>{selfAvg}</span> : <span className="text-slate-400">—</span>}</td>
                      <td className="px-6 py-4 font-mono text-sm">{mgrAvg ? <span className={RATING_COLORS[Math.round(mgrAvg)]}>{mgrAvg}</span> : <span className="text-slate-400">—</span>}</td>
                      <td className="px-6 py-4 font-mono text-sm">{rec.hrFeedback ? <span className={RATING_COLORS[rec.hrFeedback.finalRating]}>{rec.hrFeedback.finalRating}</span> : <span className="text-slate-400">—</span>}</td>
                      <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                        {rec.status === 'Pending_Manager' && (currentUser.id === rec.managerId || isHR) && (
                          <button onClick={() => openModal('MANAGER_REVIEW', rec)} className="text-xs px-2.5 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400 rounded-lg font-semibold hover:bg-indigo-200 transition-colors">Review</button>
                        )}
                        {rec.status === 'Pending_HR' && isHR && (
                          <button onClick={() => openModal('HR_FINALIZE', rec)} className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 rounded-lg font-semibold hover:bg-emerald-200 transition-colors">Finalize</button>
                        )}
                      </td>
                    </ClickableRow>
                  );
                },
                'No review records found.'
              )}
            </Card>
          );
        })()}

        {/* ── ANALYTICS TAB ── */}
        {subTab.performance_reviews === 'analytics' && isHR && (
          <AnalyticsDashboard reviewRecords={reviewRecords} reviewCycles={reviewCycles} reviewTemplates={reviewTemplates} />
        )}

        {/* ── TEMPLATES TAB ── */}
        {subTab.performance_reviews === 'templates' && isHR && (
          <Card
            title="Review Templates"
            icon={FileText}
            action={<button onClick={() => openModal('ADD_REVIEW_TEMPLATE')} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"><Plus className="w-4 h-4" />New Template</button>}
          >
            {renderTable(
              ['Template Name', 'Job Titles', 'Competencies', 'Actions'],
              reviewTemplates,
              (tmpl) => (
                <ClickableRow key={tmpl.id} onOpen={() => openModal('EDIT_REVIEW_TEMPLATE', tmpl)}>
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">{tmpl.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {tmpl.jobTitles.map(jt => <span key={jt} className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50 px-2 py-0.5 rounded-full">{jt}</span>)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-sm">{tmpl.competencies.map(c => c.name).join(', ')}</td>
                  <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-2">
                      <button onClick={() => openModal('EDIT_REVIEW_TEMPLATE', tmpl)} className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors text-indigo-600"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => openConfirm(`Delete template "${tmpl.name}"?`, () => setReviewTemplates(p => p.filter(t => t.id !== tmpl.id)))} className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors text-rose-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </ClickableRow>
              ),
              'No templates yet.'
            )}
          </Card>
        )}
      </div>
    );
  };

  const getAnnouncementsForUser = (user) => {
    return announcements.filter(a => {
      if (a.audience === 'all') return true;
      if (a.audience === user.department) return true;
      if (a.audience.startsWith('team:') && a.audience === 'team:' + user.managerId) return true;
      return false;
    });
  };



  const renderAnnouncements = () => {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Announcements</h2>
          <button onClick={() => openModal('ADD_ANNOUNCEMENT')} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 shadow-sm transition-all active:scale-[0.98]">
            <Plus className="w-4 h-4" /> New Announcement
          </button>
        </div>
        <Card>
          {renderTable(
            ['Title', 'Priority', 'Audience', 'Posted', 'Reads', 'Actions'],
            [...announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
            (ann) => {
              const readCount = announcementReads.filter(r => r.announcementId === ann.id).length;
              const audienceLabel = ann.audience === 'all' ? 'Everyone' : ann.audience.startsWith('team:') ? `Team (${ann.audience.slice(5)})` : ann.audience;
              return (
                <tr key={ann.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100 max-w-[220px]">
                    <div className="truncate" title={ann.title}>{ann.title}</div>
                    <div className="text-xs text-slate-400 font-normal mt-0.5 truncate" title={ann.body}>{ann.body.slice(0, 60)}{ann.body.length > 60 ? '…' : ''}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${PRIORITY_BADGE_CLASSES[ann.priority]}`}>{ann.priority}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{audienceLabel}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">{ann.createdAt}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">{readCount} read</span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => openConfirm(`Delete "${ann.title}"?`, () => setAnnouncements(p => p.filter(a => a.id !== ann.id)))} className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              );
            },
            'No announcements yet.'
          )}
        </Card>
      </div>
    );
  };

  const renderOrgChart = () => {
    const tree = buildTree(usersData);
    if (!tree) return null;
    return (
      <div>
        <style>{`
          .org-chart-root > ul { padding-top: 0 !important; }
          .org-chart-root > ul > li::before,
          .org-chart-root > ul > li::after { display: none !important; }
          .org-chart-root ul { padding: 20px 0 0 0; position: relative; display: flex; justify-content: center; list-style: none; margin: 0; }
          .org-chart-root li { display: flex; flex-direction: column; align-items: center; position: relative; padding: 20px 12px 0; }
          .org-chart-root li::before, .org-chart-root li::after { content: ''; position: absolute; top: 0; right: 50%; border-top: 2px solid #cbd5e1; width: 50%; height: 20px; }
          .org-chart-root li::after { right: auto; left: 50%; border-left: 2px solid #cbd5e1; }
          .org-chart-root li:first-child::before { border: 0 none; }
          .org-chart-root li:last-child::after { border: 0 none; }
          .org-chart-root li:last-child::before { border-right: 2px solid #cbd5e1; border-radius: 0 5px 0 0; }
          .org-chart-root li:first-child::after { border-radius: 5px 0 0 0; }
          .org-chart-root li:only-child::after, .org-chart-root li:only-child::before { display: none; }
          .org-chart-root ul ul::before { content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%); border-left: 2px solid #cbd5e1; width: 0; height: 20px; }
          html.dark .org-chart-root li::before,
          html.dark .org-chart-root li::after,
          html.dark .org-chart-root li:last-child::before,
          html.dark .org-chart-root ul ul::before { border-color: #475569; }
        `}</style>
        <div className="mb-6 flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-violet-500" />
            <span className="text-xs text-slate-500 dark:text-slate-400">HR Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="text-xs text-slate-500 dark:text-slate-400">Team Leader</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-400" />
            <span className="text-xs text-slate-500 dark:text-slate-400">Employee</span>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-600 ml-auto">Click a card for details</span>
        </div>
        <Card>
          <div className="org-chart-root py-8 overflow-x-auto">
            <ul>
              <OrgNode node={tree} allUsers={usersData} />
            </ul>
          </div>
        </Card>
      </div>
    );
  };

  const baseNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'time_leaves', label: 'Team Time & Leaves', icon: Clock, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'reports', label: 'Attendance Reports', icon: BarChart3, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'performance', label: 'Team Performance', icon: ShieldAlert, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'performance_reviews', label: 'Performance Reviews', icon: ClipboardList, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'announcements', label: 'Announcements', icon: Megaphone, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'org_chart', label: 'Org Chart', icon: Network, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, roles: ['HR_Admin'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'audit_log', label: 'Audit Log', icon: ShieldCheck, roles: ['HR_Admin'] },
  ];
  
  const navItems = baseNavItems.filter(item => !item.roles || item.roles.includes(currentUser?.role));

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      {/* SIDEBAR */}
      <aside className="w-60 flex flex-col flex-shrink-0 z-20" style={{ backgroundColor: 'var(--sidebar-bg)' }}>
        {/* Logo */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/5 flex-shrink-0">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40 flex-shrink-0">
            <Briefcase className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-black text-white text-sm tracking-tight leading-none">NexusHR</div>
            <div className="text-[9px] text-slate-500 font-bold tracking-widest uppercase mt-0.5">Core Demo</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                activeTab === item.id
                  ? 'bg-white/10 text-white shadow-[inset_3px_0_0_#818cf8]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <item.icon className={`w-4 h-4 flex-shrink-0 ${activeTab === item.id ? 'text-indigo-400' : 'text-slate-600'}`} />
              {item.label}
              {activeTab === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />}
            </button>
          ))}
        </nav>

        {/* RBAC Simulator */}
        <div className="p-3 border-t border-white/5 flex-shrink-0">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-xs font-bold uppercase tracking-widest mb-2.5 flex items-center gap-1.5 text-slate-500">
              <Users className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" /> Role Simulator
            </div>
            <select
              value={currentUserId}
              onChange={(e) => { setCurrentUserId(e.target.value); setActiveTab('dashboard'); }}
              className="w-full bg-white/10 border-0 text-slate-200 text-xs font-semibold rounded-lg focus:ring-1 focus:ring-indigo-500 block p-2 outline-none cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
            >
              {usersData.map(u => (
                <option key={u.id} value={u.id} style={{ background: '#1a1f2e', color: '#e2e8f0' }}>
                  {u.name} ({u?.role?.replace('_', ' ')})
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-600 mt-2 leading-snug">Switch to change module access and data scope.</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* HEADER */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 bg-white dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              {navItems.find(i => i.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => openModal('NOTIFICATIONS')}
              className="relative w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {notifications.filter(n => n.userId === currentUserId && !n.read).length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-950" />
              )}
            </button>
            <ThemeToggle />
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 pl-1.5 pr-3 py-1.5 rounded-xl transition-colors focus:outline-none"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                  {currentUser?.name?.charAt(0)}
                </div>
                <div className="hidden md:block text-left">
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-[13px] leading-tight">{currentUser.name}</p>
                  <p className="text-xs font-bold tracking-widest uppercase text-indigo-500 leading-tight">{currentUser?.role?.replace('_', ' ')}</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-76 bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-slate-900/50 border border-slate-100 dark:border-slate-800 z-50 p-5" style={{ animation: 'modalPop 0.15s ease-out forwards', width: '300px' }}>
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-xl flex items-center justify-center font-black text-xl shadow-md flex-shrink-0">
                        {currentUser?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{currentUser.name}</p>
                        <Badge variant="purple">{currentUser?.role?.replace('_', ' ')}</Badge>
                      </div>
                    </div>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 text-xs font-medium">Employee ID</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono">{currentUser.id}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 text-xs font-medium">Assigned Shift</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{currentUserShift.name}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 text-xs font-medium">Status</span>
                        <Badge variant="green">{currentUser.status}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 text-xs font-medium">Hire Date</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{currentUser.hireDate}</span>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bank Details</span>
                          <button onClick={() => { setIsProfileOpen(false); openModal('EDIT_BANK_DETAILS', currentUser); }} className="text-indigo-600 text-xs font-bold hover:text-indigo-700">Edit</button>
                        </div>
                        {currentUser.bankDetails?.type ? (
                          <>
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-slate-500 text-xs font-medium shrink-0">Type</span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs text-right">{BANK_TYPE_LABELS[currentUser.bankDetails.type]}</span>
                            </div>
                            {getBankSummaryRows(currentUser.bankDetails).map(row => (
                              <div key={row.label} className="flex justify-between items-center gap-2">
                                <span className="text-slate-500 text-xs font-medium shrink-0">{row.label}</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs font-mono text-right">{row.value || '—'}</span>
                              </div>
                            ))}
                          </>
                        ) : (
                          <p className="text-xs text-slate-400 dark:text-slate-500">Not set</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-6" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="max-w-6xl mx-auto pb-12">
            {activeTab === 'dashboard' && renderDashboardContent()}
            {activeTab === 'time_leaves' && renderTimeAndLeaves()}
            {activeTab === 'reports' && renderAttendanceReports()}
            {activeTab === 'settings' && renderSettings()}
            {activeTab === 'performance' && renderPerformance()}
            {activeTab === 'performance_reviews' && renderPerformanceReviews()}
            {activeTab === 'announcements' && renderAnnouncements()}
            {activeTab === 'org_chart' && renderOrgChart()}
            {activeTab === 'payroll' && renderPayroll()}
            {activeTab === 'audit_log' && renderAuditLog()}
          </div>
        </div>
      </main>

      {/* MODALS */}
      {modalConfig.isOpen && (
        <Modal
          title={
            modalConfig.type === 'ADD_VIOLATION_RULE' ? 'Define Violation Matrix Rule' :
            modalConfig.type === 'ADD_VIOLATION' ? 'Log New Violation' :
            modalConfig.type === 'VIOLATION_ALERT' ? 'Violation Notice Dispatched' :
            modalConfig.type === 'EDIT_VIOLATION' ? 'Edit Violation' :
            modalConfig.type === 'DELETE_VIOLATION' ? 'Confirm Deletion' :
            modalConfig.type === 'ADD_SHIFT' ? 'Add Shift Schedule' :
            modalConfig.type === 'EDIT_SHIFT' ? 'Edit Shift Schedule' :
            modalConfig.type === 'ADD_HOLIDAY' ? 'Add Company Holiday' :
            modalConfig.type === 'REQUEST_LEAVE' ? 'Request Leave' :
            modalConfig.type === 'REJECT_LEAVE' ? 'Reject Leave Request' :
            modalConfig.type === 'CANCEL_LEAVE' ? 'Cancel Approved Leave' :
            modalConfig.type === 'ADD_EXCUSE' ? 'Add Excuse' :
            modalConfig.type === 'APPEAL_VIOLATION' ? 'Appeal Violation' :
            modalConfig.type === 'ENFORCE_VIOLATION' ? 'Enforce Violation' :
            modalConfig.type === 'ADD_BONUS' ? 'Nominate Bonus' :
            modalConfig.type === 'EDIT_BANK_DETAILS' ? 'Edit Bank Details' :
            modalConfig.type === 'EDIT_SALARY' ? 'Edit Base Salary' :
            modalConfig.type === 'EDIT_ATTENDANCE' ? 'Edit Attendance Log' :
            modalConfig.type === 'WAIVE_ATTENDANCE' ? 'Waive Penalty (Add Excuse)' :
            modalConfig.type === 'EXPORT_SUCCESS' ? 'Export Successful' :
            modalConfig.type === 'VIEW_BONUS' ? 'Bonus details' :
            modalConfig.type === 'VIEW_ATTENDANCE' ? 'Attendance log' :
            modalConfig.type === 'VIEW_RECORD' ? modalConfig.data?.title :
            modalConfig.type === 'VIEW_REASON' ? modalConfig.data?.title :
            modalConfig.type === 'CONFIRM' ? 'Confirm Action' :
            modalConfig.type === 'EDIT_VIOLATION_RULE' ? 'Edit Violation Rule' :
            modalConfig.type === 'NOTIFICATIONS' ? 'Notifications' :
            modalConfig.type === 'ADD_REVIEW_TEMPLATE' ? 'New Review Template' :
            modalConfig.type === 'EDIT_REVIEW_TEMPLATE' ? 'Edit Review Template' :
            modalConfig.type === 'ADD_REVIEW_CYCLE' ? 'New Review Cycle' :
            modalConfig.type === 'ACTIVATE_CYCLE' ? `Activate: ${modalConfig.data?.name}` :
            modalConfig.type === 'CLOSE_CYCLE' ? 'Close Review Cycle' :
            modalConfig.type === 'SELF_ASSESSMENT' ? 'Self-Assessment' :
            modalConfig.type === 'MANAGER_REVIEW' ? 'Manager Review' :
            modalConfig.type === 'HR_FINALIZE' ? 'Finalize Review' :
            modalConfig.type === 'VIEW_REVIEW' ? 'Performance Review' :
            modalConfig.type === 'DEV_PLAN' ? 'Development Plan' :
            modalConfig.type === 'ADD_ANNOUNCEMENT' ? 'New Announcement' : ''
          }
          wide={modalConfig.type === 'VIEW_RECORD' || modalConfig.type === 'NOTIFICATIONS'}
          onClose={closeModal}
        >
          {modalConfig.type === 'ADD_VIOLATION_RULE' && <AddViolationRuleForm onClose={closeModal} onSave={(data) => { setViolationRules(prev => [...prev, { id: 'VR' + Date.now(), ...data }]); logAudit(setAuditLog, currentUser.id, currentUser.name, 'ADD_VIOLATION_RULE', 'ViolationRule', null, `Added rule: ${data.name} (${data.severity})`, null, data.name); closeModal(); }} />}
          {modalConfig.type === 'ADD_VIOLATION' && (
            <AddViolationForm users={visibleUsers} rules={violationRules} onClose={closeModal} onSave={(data) => {
                const ruleMeta = violationRules.find(r => r.id === data.ruleId);
                const violationLabel = getViolationTypeDisplay(
                  { ruleId: data.ruleId, customViolationType: data.customViolationType },
                  ruleMeta
                );
                setViolationsData(prev => [...prev, {
                  id: 'V' + Date.now(),
                  userId: data.userId,
                  ruleId: data.ruleId,
                  date: new Date().toISOString().split('T')[0],
                  time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                  status: 'Open',
                  deductionDays: 0,
                  loggedDetails: data.loggedDetails,
                  loggedAttachment: data.loggedAttachment || null,
                  customViolationType: data.customViolationType || '',
                }]); closeModal();
                setTimeout(() => { openModal('VIOLATION_ALERT', { user: usersData.find(u => u.id === data.userId), rule: ruleMeta, violationLabel }); }, 150);
              }} />
          )}
          {modalConfig.type === 'VIOLATION_ALERT' && (
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/50 rounded-2xl flex items-center justify-center mb-4 ring-4 ring-indigo-50 dark:ring-indigo-900/20">
                <MessageSquare className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 text-center">Alert Dispatched via Slack/WhatsApp</h4>
              <p className="text-slate-500 text-sm text-center mt-2 mb-5 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300">{modalConfig.data?.user?.name}</strong> has been notified about their <strong className="text-slate-700 dark:text-slate-300">{modalConfig.data?.violationLabel || modalConfig.data?.rule?.name}</strong> violation.
              </p>
              <div className="bg-[#0d1117] text-emerald-400 p-4 rounded-xl text-xs font-mono w-full leading-relaxed border border-slate-700">
                <p className="text-slate-500">▶ Sending payload to notification queue...</p>
                <p className="mt-1">▶ To: {modalConfig.data?.user?.name}</p>
                <p>▶ Channel: Slack DM / WhatsApp (+1xxx)</p>
                <p className="mt-3 text-rose-400 leading-relaxed">"Notice: An official <span className="text-yellow-400">{modalConfig.data?.violationLabel || modalConfig.data?.rule?.name}</span> violation has been logged against your record. Log into NexusHR to view details or provide an excuse."</p>
              </div>
              <button onClick={closeModal} className="mt-5 w-full px-4 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-sm text-sm">Acknowledge</button>
            </div>
          )}
          {modalConfig.type === 'EDIT_VIOLATION' && <EditViolationForm violation={modalConfig.data} rules={violationRules} onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, ruleId: data.ruleId, loggedDetails: data.loggedDetails } : v)); closeModal(); }} />}
          {modalConfig.type === 'DELETE_VIOLATION' && (
            <div>
              <p className="text-slate-600 mb-6 text-sm">Are you sure you want to completely remove this violation record? This action cannot be undone.</p>
              <div className="flex justify-end gap-3"><button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button><button onClick={() => { setViolationsData(prev => prev.filter(v => v.id !== modalConfig.data.id)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'DELETE_VIOLATION', 'Violation', modalConfig.data.id, 'Deleted violation record', null, null); closeModal(); }} className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm">Delete Record</button></div>
            </div>
          )}
          {modalConfig.type === 'ADD_SHIFT' && (
            <AddShiftForm onClose={closeModal} onSave={(data) => {
                const formatTime = (t) => { if (!t) return ''; const [h, m] = t.split(':'); const ampm = parseInt(h, 10) >= 12 ? 'PM' : 'AM'; return `${(parseInt(h, 10) % 12 || 12).toString().padStart(2, '0')}:${m} ${ampm}`; };
                setShifts(prev => [...prev, { id: 'SH' + Date.now(), name: data.name, clockIn: formatTime(data.clockIn), clockOut: formatTime(data.clockOut), days: data.days, gracePeriod: data.gracePeriod }]); closeModal();
              }} />
          )}
          {modalConfig.type === 'EDIT_SHIFT' && (
            <EditShiftForm shift={modalConfig.data} onClose={closeModal} onSave={(data) => {
                const formatTime = (t) => { if (!t) return ''; const [h, m] = t.split(':'); const ampm = parseInt(h, 10) >= 12 ? 'PM' : 'AM'; return `${(parseInt(h, 10) % 12 || 12).toString().padStart(2, '0')}:${m} ${ampm}`; };
                const newClockIn = formatTime(data.clockIn); const newClockOut = formatTime(data.clockOut);
                setShifts(prev => prev.map(s => s.id === modalConfig.data.id ? { ...s, name: data.name, clockIn: newClockIn, clockOut: newClockOut, days: data.days, gracePeriod: data.gracePeriod } : s));
                logAudit(setAuditLog, currentUser.id, currentUser.name, 'EDIT_SHIFT', 'Shift', modalConfig.data.id, `Edited shift: ${data.name}`, `${modalConfig.data.clockIn}–${modalConfig.data.clockOut}`, `${newClockIn}–${newClockOut}`);
                closeModal();
              }} />
          )}
          {modalConfig.type === 'ADD_HOLIDAY' && <AddHolidayForm onClose={closeModal} onSave={(data) => {
            const newHoliday = { id: 'C' + Date.now(), name: data.name, startDate: data.startDate, endDate: data.endDate, type: data.type };
            setCalendar(prev => [...prev, newHoliday]);
            setLeavesData(prev => prev.map(l => {
              if (l.status !== 'Approved' || l.type !== 'Annual') return l;
              if (l.endDate < data.startDate || l.startDate > data.endDate) return l;
              const overlapStart = l.startDate > data.startDate ? l.startDate : data.startDate;
              const overlapEnd = l.endDate < data.endDate ? l.endDate : data.endDate;
              const user = usersData.find(u => u.id === l.userId);
              const userShift = shifts.find(s => s.id === user?.shiftId) || defaultShift;
              const refund = countWorkingDays(overlapStart, overlapEnd, userShift.days, []);
              if (refund === 0) return l;
              return { ...l, holidayRefundDays: (l.holidayRefundDays || 0) + refund };
            }));
            closeModal();
          }} />}
          {modalConfig.type === 'REQUEST_LEAVE' && (
            <RequestLeaveForm
              existingLeaves={leavesData.filter(l => l.userId === currentUserId && l.status !== 'Rejected' && l.status !== 'Cancelled')}
              shiftDays={currentUserShift.days}
              holidays={calendar}
              onClose={closeModal}
              onSave={(data) => {
                setLeavesData(prev => [...prev, { id: 'L' + Date.now(), userId: currentUserId, type: data.type, startDate: data.startDate, endDate: data.endDate, status: 'Pending_Manager', days: data.days, reason: data.reason, attachment: data.attachment }]);
                closeModal();
              }}
            />
          )}
          {modalConfig.type === 'REJECT_LEAVE' && <ReasonForm allowAttachment={false} label="Reason for Rejection" submitText="Reject Leave" submitClass="bg-rose-600 hover:bg-rose-700" onClose={closeModal} onSave={(data) => {
                  const _rejLeave = leavesData.find(l => l.id === modalConfig.data.id);
                  setLeavesData(prev => prev.map(l => l.id === modalConfig.data.id ? { ...l, status: 'Rejected', rejectReason: data.reason } : l));
                  if (_rejLeave) pushNotification(setNotifications, _rejLeave.userId, 'leave_rejected', 'Leave Rejected', `Your ${_rejLeave.type} leave request (${_rejLeave.startDate}–${_rejLeave.endDate}) was rejected.`);
                  logAudit(setAuditLog, currentUser.id, currentUser.name, 'REJECT_LEAVE', 'Leave', modalConfig.data.id, `Rejected leave`, 'Pending', 'Rejected');
                  closeModal();
                }} />}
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
                logAudit(setAuditLog, currentUser.id, currentUser.name, 'CANCEL_LEAVE', 'Leave', modalConfig.data.leave.id, `Cancelled leave`, 'Approved', 'Cancelled');
                closeModal();
              }}
            />
          )}
          {modalConfig.type === 'ADD_EXCUSE' && <ReasonForm label="Reason / Excuse" submitText="Submit Excuse" onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, status: 'Under_Review', excuse: data.reason, attachment: data.attachment } : v)); closeModal(); }} />}
          {modalConfig.type === 'APPEAL_VIOLATION' && <ReasonForm label="Reason for Appeal" submitText="Submit Appeal" onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, status: 'Under_Review', appealReason: data.reason, attachment: data.attachment } : v)); closeModal(); }} />}
          {modalConfig.type === 'APPEAL_ATTENDANCE' && <ReasonForm label="Reason for Appeal" submitText="Submit Appeal" onClose={closeModal} onSave={(data) => { setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { ...a, appealStatus: 'Pending', appealReason: data.reason, appealAttachment: data.attachment } : a)); closeModal(); }} />}
          {modalConfig.type === 'REJECT_ATTENDANCE_APPEAL' && <ReasonForm allowAttachment={false} label="Reason for Rejection" submitText="Reject Appeal" submitClass="bg-rose-600 hover:bg-rose-700" onClose={closeModal} onSave={(data) => {
                  const _appRec = attendanceData.find(a => a.id === modalConfig.data.id);
                  setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { ...a, appealStatus: 'Rejected', appealRejectReason: data.reason } : a));
                  if (_appRec) pushNotification(setNotifications, _appRec.userId, 'attendance_appeal_result', 'Appeal Rejected', `Your attendance appeal for ${_appRec.date} was rejected.`);
                  closeModal();
                }} />}
          {modalConfig.type === 'WAIVE_ATTENDANCE' && <ReasonForm label="Reason for Waiving Penalty" submitText="Waive & Excuse" onClose={closeModal} onSave={(data) => {
                setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { ...a, status: 'Excused', notes: (a.notes ? a.notes + ' | ' : '') + `[${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}] Excused: ` + data.reason + (data.attachment ? ` [Attached: ${data.attachment}]` : '') } : a));
                logAudit(setAuditLog, currentUser.id, currentUser.name, 'WAIVE_ATTENDANCE', 'Attendance', modalConfig.data.id, `Waived penalty: ${data.reason}`, modalConfig.data.status, 'Excused');
                closeModal();
              }} />}
          {modalConfig.type === 'ENFORCE_VIOLATION' && <EnforceViolationForm violation={modalConfig.data.violation} rule={modalConfig.data.rule} allUserViolations={violationsData.filter(v => v.userId === modalConfig.data.violation.userId)} onClose={closeModal} onSave={(data) => {
                  setViolationsData(prev => prev.map(v => v.id === modalConfig.data.violation.id ? { ...v, status: 'Penalized', deductionDays: data.deductionDays, appealRejectReason: data.appealRejectReason || v.appealRejectReason || '' } : v));
                  pushNotification(setNotifications, modalConfig.data.violation.userId, 'violation_enforced', 'Violation Penalized', `A violation on ${modalConfig.data.violation.date} has been penalized.${data.deductionDays > 0 ? ` Deduction: ${data.deductionDays} day(s).` : ' Warning issued.'}`);
                  logAudit(setAuditLog, currentUser.id, currentUser.name, 'ENFORCE_VIOLATION', 'Violation', modalConfig.data.violation.id, `Enforced: ${data.deductionDays} deduction day(s)`, modalConfig.data.violation.status, `Penalized (${data.deductionDays}d)`);
                  closeModal();
                }} />}
          {modalConfig.type === 'ADD_BONUS' && <AddBonusForm users={visibleUsers} onClose={closeModal} onSave={(data) => { setRewardsData(prev => [...prev, { id: 'R' + Date.now(), userId: data.userId, type: data.type, category: data.category, date: new Date().toISOString().split('T')[0], status: 'Pending_HR', amount: data.amount, reason: data.reason }]); logAudit(setAuditLog, currentUser.id, currentUser.name, 'ADD_BONUS', 'Bonus', null, `Nominated ${usersData.find(u => u.id === data.userId)?.name} for ${data.type}: $${data.amount}`, null, data.amount); closeModal(); }} />}
          {modalConfig.type === 'EDIT_BANK_DETAILS' && <EditBankDetailsForm user={modalConfig.data} onClose={closeModal} onSave={(data) => { setUsersData(prev => prev.map(u => u.id === modalConfig.data.id ? { ...u, bankDetails: data } : u)); closeModal(); }} />}
          {modalConfig.type === 'EDIT_SALARY' && <EditSalaryForm user={modalConfig.data} onClose={closeModal} onSave={(data) => { setUsersData(prev => prev.map(u => u.id === modalConfig.data.id ? { ...u, baseSalary: data.salary } : u)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'EDIT_SALARY', 'Employee', modalConfig.data.id, `Salary updated for ${modalConfig.data.name}`, modalConfig.data.baseSalary, data.salary); closeModal(); }} />}
          {modalConfig.type === 'EDIT_ATTENDANCE' && <EditAttendanceForm record={modalConfig.data} onClose={closeModal} onSave={(data) => { setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { shiftId: a.shiftId, shiftDays: a.shiftDays, shiftGrace: a.shiftGrace, ...a, ...data } : a)); logAudit(setAuditLog, currentUser.id, currentUser.name, 'EDIT_ATTENDANCE', 'Attendance', modalConfig.data.id, `Edited attendance: ${modalConfig.data.date}`, modalConfig.data.status, data.status || modalConfig.data.status); closeModal(); }} />}

          {modalConfig.type === 'VIEW_BONUS' && modalConfig.data && (
            <div className="space-y-6">
              <Card
                title={usersData.find(u => u.id === modalConfig.data.userId)?.name || 'Employee'}
                icon={Award}
                description={`Recorded ${modalConfig.data.date}`}
                action={modalConfig.data?.status?.includes('Pending') && currentUser?.role === 'HR_Admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setRewardsData(prev => prev.map(reward => reward.id === modalConfig.data.id ? { ...reward, status: 'Awarded' } : reward));
                      pushNotification(setNotifications, modalConfig.data.userId, 'bonus_awarded', 'Bonus Awarded', `Your ${modalConfig.data.type} of $${(modalConfig.data.amount || 0).toLocaleString()} has been awarded.`);
                      logAudit(setAuditLog, currentUser.id, currentUser.name, 'AWARD_BONUS', 'Bonus', modalConfig.data.id, `Awarded bonus to ${usersData.find(u => u.id === modalConfig.data.userId)?.name}: $${modalConfig.data.amount}`, 'Pending_HR', 'Awarded');
                      closeModal();
                    }}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]"
                  >
                    Final Approve
                  </button>
                )}
              >
                {modalConfig.data?.status?.includes('Pending') && currentUser?.role !== 'HR_Admin' && (
                  <div className="mb-4 flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 p-3 rounded-xl">
                    <Clock4 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold leading-snug">
                      This nomination is pending final approval by HR. No action required from you.
                    </p>
                  </div>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bonus type</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{modalConfig.data.type}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trigger category</dt>
                    <dd className="mt-1 text-slate-800">{modalConfig.data.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</dt>
                    <dd className="mt-1 text-lg font-black text-emerald-600">+${Number(modalConfig.data.amount).toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">State</dt>
                    <dd className="mt-1"><Badge variant={modalConfig.data.status === 'Awarded' ? 'green' : 'yellow'}>{modalConfig.data?.status?.replace('_', ' ')}</Badge></dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reason</dt>
                    <dd className="mt-2 text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-100 rounded-lg px-4 py-3">{modalConfig.data.reason?.trim() || '—'}</dd>
                  </div>
                </dl>
              </Card>
              <div className="flex justify-end"><button type="button" onClick={closeModal} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Close</button></div>
            </div>
          )}

          {modalConfig.type === 'VIEW_ATTENDANCE' && modalConfig.data && (
            <div className="space-y-6">
              {(() => {
                const possibleRuleName = modalConfig.data.status === 'Late' ? 'Late Check-in' : modalConfig.data.status === 'Absent' ? 'Unauthorized Absence' : null;
                const matchingRule = possibleRuleName ? violationRules.find(r => r.name === possibleRuleName) : null;
                const matchingViolation = matchingRule ? violationsData.find(v => v.userId === modalConfig.data.userId && v.date === modalConfig.data.date && v.ruleId === matchingRule.id) : null;

                const actionNode = currentUser?.role !== 'Employee' ? (
                  <div className="flex gap-2 items-center">
                    <button type="button" onClick={() => { closeModal(); openModal('EDIT_ATTENDANCE', modalConfig.data); }} className="bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-700 shadow-sm transition-all active:scale-[0.98]">Edit</button>
                    {modalConfig.data.status === 'Late' && (
                      <button type="button" onClick={() => { closeModal(); openModal('WAIVE_ATTENDANCE', modalConfig.data); }} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 shadow-sm shadow-emerald-500/20 transition-all active:scale-[0.98]">Waive</button>
                    )}
                  </div>
                ) : (
                  <div className="flex gap-2 items-center">
                    {matchingViolation && matchingViolation.status === 'Open' && (
                      <button type="button" onClick={() => { closeModal(); openModal('ADD_EXCUSE', { id: matchingViolation.id }); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-sm transition-colors">Submit Excuse</button>
                    )}
                    {matchingViolation && matchingViolation.status === 'Penalized' && (
                      <button type="button" onClick={() => { closeModal(); openModal('APPEAL_VIOLATION', { id: matchingViolation.id }); }} className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-amber-700 shadow-sm transition-colors">Appeal</button>
                    )}
                  </div>
                );

                return (
              <Card
                title={usersData.find(u => u.id === modalConfig.data.userId)?.name || 'Employee'}
                icon={Clock}
                description={`${modalConfig.data.date} · ${modalConfig.data.clockIn} – ${modalConfig.data.clockOut}`}
                action={actionNode}
              >
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</dt>
                    <dd className="mt-1"><Badge variant={modalConfig.data.status === 'On Time' || modalConfig.data.status === 'Excused' ? 'green' : modalConfig.data.status === 'Late' ? 'red' : 'gray'}>{modalConfig.data.status}</Badge></dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{modalConfig.data.date}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Clock in</dt>
                    <dd className="mt-1 text-slate-800">{modalConfig.data.clockIn}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Clock out</dt>
                    <dd className="mt-1 text-slate-800">{modalConfig.data.clockOut}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reason</dt>
                    <dd className="mt-2 text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-100 rounded-lg px-4 py-3">{modalConfig.data.reason?.trim() || '—'}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">System notes</dt>
                    <dd className="mt-2 text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-100 rounded-lg px-4 py-3">{modalConfig.data.notes?.trim() || '—'}</dd>
                  </div>
                </dl>
              </Card>
                );
              })()}
              <div className="flex justify-end"><button type="button" onClick={closeModal} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Close</button></div>
            </div>
          )}

          {modalConfig.type === 'VIEW_RECORD' && modalConfig.data && (
            <div className="space-y-5">
              {/* Hero row: icon + description */}
              <div className="flex items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
                {modalConfig.data.icon && (() => { const RecordIcon = modalConfig.data.icon; return (
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl flex items-center justify-center flex-shrink-0 ring-1 ring-indigo-200/60 dark:ring-indigo-700/40">
                    <RecordIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                ); })()}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Record details</p>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-snug">{modalConfig.data.description}</p>
                </div>
              </div>
              {/* Fields grid */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(modalConfig.data.fields || [])
                  .filter(f => String(f?.value || '').trim().length > 0)
                  .map((f, idx) => (
                    <div key={idx} className={`${f.full ? 'sm:col-span-2' : ''} bg-slate-50 dark:bg-slate-800/60 rounded-xl px-4 py-3.5 border border-slate-200/70 dark:border-slate-700/50`}>
                      <dt className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">{f.label}</dt>
                      <dd className="text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">{String(f.value)}</dd>
                    </div>
                  ))}
              </dl>
              {/* Footer: actions + close */}
              <div className={`flex items-center ${modalConfig.data.actions ? 'justify-between' : 'justify-end'} pt-2 border-t border-slate-100 dark:border-slate-800`}>
                {modalConfig.data.actions && <div className="flex gap-2 flex-wrap">{modalConfig.data.actions}</div>}
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-[0.98]">Close</button>
              </div>
            </div>
          )}
          
          {modalConfig.type === 'EXPORT_SUCCESS' && (
            <div>
              <div className="flex flex-col items-center justify-center p-4 text-center">
                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl flex items-center justify-center mb-4 ring-4 ring-emerald-50 dark:ring-emerald-900/20">
                  <Check className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Ledger Exported Successfully</h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 leading-relaxed">The payroll ledger has been finalized and downloaded to your machine.</p>
              </div>
              <div className="flex justify-center mt-5">
                <button onClick={closeModal} className="px-8 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Done</button>
              </div>
            </div>
          )}
          {modalConfig.type === 'VIEW_REASON' && (
            <div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap leading-relaxed font-medium">
                {modalConfig.data?.text || "No reason provided."}
                {modalConfig.data?.attachment && (
                  <div className="mt-5 p-3 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-between text-indigo-700">
                    <div className="flex items-center gap-2 font-semibold">
                      <Paperclip className="w-4 h-4" /> <span>Attached Proof</span>
                    </div>
                    <span className="text-xs truncate max-w-[150px]">{modalConfig.data.attachment}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-end mt-6"><button onClick={closeModal} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98]">Close</button></div>
            </div>
          )}

          {modalConfig.type === 'CONFIRM' && (
            <div>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">{confirmAction?.message}</p>
              <div className="flex justify-end gap-3">
                <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
                <button onClick={() => { confirmAction?.action(); closeModal(); }} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">Confirm</button>
              </div>
            </div>
          )}

          {modalConfig.type === 'EDIT_VIOLATION_RULE' && <EditViolationRuleForm rule={modalConfig.data} onClose={closeModal} onSave={(data) => { setViolationRules(prev => prev.map(r => r.id === modalConfig.data.id ? { ...r, ...data } : r)); closeModal(); }} />}

          {modalConfig.type === 'NOTIFICATIONS' && (
            <NotificationsInbox
              notifications={notifications}
              setNotifications={setNotifications}
              currentUserId={currentUserId}
              setActiveTab={setActiveTab}
              openModal={openModal}
            />
          )}

                    {modalConfig.type === 'ADD_REVIEW_TEMPLATE' && (
            <ReviewTemplateForm onClose={closeModal} onSave={(data) => {
              setReviewTemplates(p => [...p, { id: 'RT' + Date.now(), ...data }]);
              closeModal();
            }} />
          )}
          {modalConfig.type === 'EDIT_REVIEW_TEMPLATE' && modalConfig.data && (
            <ReviewTemplateForm initial={modalConfig.data} onClose={closeModal} onSave={(data) => {
              setReviewTemplates(p => p.map(t => t.id === modalConfig.data.id ? { ...t, ...data } : t));
              closeModal();
            }} />
          )}
          {modalConfig.type === 'ADD_REVIEW_CYCLE' && (
            <AddReviewCycleForm onClose={closeModal} onSave={(data) => {
              setReviewCycles(p => [...p, { id: 'RC' + Date.now(), ...data, status: 'Draft', createdAt: new Date().toISOString().split('T')[0] }]);
              closeModal();
            }} />
          )}
          {modalConfig.type === 'ACTIVATE_CYCLE' && modalConfig.data && (
            <ActivateCycleModal
              cycle={modalConfig.data}
              templates={reviewTemplates}
              users={usersData}
              onClose={closeModal}
              onActivate={(newRecords) => {
                setReviewCycles(p => p.map(c => c.id === modalConfig.data.id ? { ...c, status: 'Active' } : c));
                setReviewRecords(p => [...p, ...newRecords]);
                closeModal();
              }}
            />
          )}
          {modalConfig.type === 'CLOSE_CYCLE' && modalConfig.data && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600 dark:text-slate-400">Close <strong className="text-slate-800 dark:text-slate-200">{modalConfig.data.name}</strong>? No further reviews can be submitted after closing. In-progress reviews will remain in their current state.</p>
              <div className="flex justify-end gap-3">
                <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
                <button onClick={() => { setReviewCycles(p => p.map(c => c.id === modalConfig.data.id ? { ...c, status: 'Closed' } : c)); closeModal(); }}
                  className="px-4 py-2 text-sm font-semibold text-white bg-slate-700 hover:bg-slate-800 rounded-lg shadow-sm transition-all">Close Cycle</button>
              </div>
            </div>
          )}
          {modalConfig.type === 'SELF_ASSESSMENT' && modalConfig.data && (() => {
            const rec = modalConfig.data;
            const template = reviewTemplates.find(t => t.id === rec.templateId);
            const emp = usersData.find(u => u.id === rec.employeeId);
            return (
              <SelfAssessmentForm record={rec} template={template} employeeName={emp?.name} employee={emp} onClose={closeModal} onSave={(sa) => {
                const { _goals, ...assessment } = sa;
                setReviewRecords(p => p.map(r => r.id === rec.id ? { ...r, selfAssessment: assessment, goals: _goals || r.goals || [], status: 'Pending_Manager' } : r));
                closeModal();
              }} />
            );
          })()}
          {modalConfig.type === 'MANAGER_REVIEW' && modalConfig.data && (() => {
            const rec = modalConfig.data;
            const template = reviewTemplates.find(t => t.id === rec.templateId);
            const emp = usersData.find(u => u.id === rec.employeeId);
            return (
              <ManagerReviewForm record={rec} template={template} employeeName={emp?.name} employee={emp} onClose={closeModal} onSave={(mr) => {
                setReviewRecords(p => p.map(r => r.id === rec.id ? { ...r, managerReview: mr, status: 'Pending_HR' } : r));
                closeModal();
              }} />
            );
          })()}
          {modalConfig.type === 'HR_FINALIZE' && modalConfig.data && (() => {
            const rec = modalConfig.data;
            const template = reviewTemplates.find(t => t.id === rec.templateId);
            const emp = usersData.find(u => u.id === rec.employeeId);
            return (
              <HRFinalizeForm record={rec} template={template} employeeName={emp?.name} onClose={closeModal} onSave={(fb) => {
                setReviewRecords(p => p.map(r => r.id === rec.id ? { ...r, hrFeedback: fb, status: 'Completed' } : r));
                closeModal();
              }} />
            );
          })()}
          {modalConfig.type === 'VIEW_REVIEW' && modalConfig.data && (() => {
            const rec = modalConfig.data;
            const freshRec = reviewRecords.find(r => r.id === rec.id) || rec;
            const template = reviewTemplates.find(t => t.id === freshRec.templateId);
            const emp = usersData.find(u => u.id === freshRec.employeeId);
            const mgr = usersData.find(u => u.id === freshRec.managerId);
            const cycle = reviewCycles.find(c => c.id === freshRec.cycleId);
            const isHRViewer = currentUser.role === 'HR_Admin';
            const canCreateDevPlan = freshRec.status === 'Completed' && !freshRec.devPlan && (currentUser.id === freshRec.managerId || isHRViewer);
            const statusBadgeVariant = (s) => ({ Pending_Self: 'yellow', Pending_Manager: 'blue', Pending_HR: 'indigo', Completed: 'green' }[s] || 'gray');

            const RatingRow = ({ label, selfVal, mgrVal, selfNote, mgrNote }) => (
              <>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2.5 pr-4 text-sm font-medium text-slate-700 dark:text-slate-300">{label}</td>
                  <td className="py-2.5 px-3 text-center"><ReviewRatingInput value={selfVal} disabled /></td>
                  <td className="py-2.5 px-3 text-center"><ReviewRatingInput value={mgrVal} disabled /></td>
                </tr>
                {(selfNote || mgrNote) && (
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                    <td colSpan={3} className="py-2 px-4">
                      <div className="flex gap-4">
                        {selfNote && <p className="text-xs text-slate-500 italic flex-1"><span className="font-semibold not-italic text-slate-400">Self: </span>{selfNote}</p>}
                        {mgrNote && <p className="text-xs text-slate-500 italic flex-1"><span className="font-semibold not-italic text-slate-400">Manager: </span>{mgrNote}</p>}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            );

            const selfCustomAnswers = freshRec.selfAssessment?.customFieldAnswers || {};
            const mgrCustomAnswers = freshRec.managerReview?.customFieldAnswers || {};
            const applicableSelfFields = (template?.customFields || []).filter(f => f.respondents === 'both' || f.respondents === 'self');
            const applicableMgrFields = (template?.customFields || []).filter(f => f.respondents === 'both' || f.respondents === 'manager');

            return (
              <div className="space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{emp?.name} <span className="text-slate-400 font-normal">·</span> <span className="text-slate-500 text-sm">{emp?.jobTitle}</span></p>
                    <p className="text-xs text-slate-500 mt-0.5">{cycle?.name} · {cycle?.period}</p>
                  </div>
                  <Badge variant={statusBadgeVariant(freshRec.status)}>{freshRec.status.replace(/_/g, ' ')}</Badge>
                </div>

                {(freshRec.goals?.length > 0) && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Goals &amp; OKRs</p>
                    <div className="border border-slate-200 dark:border-slate-700/60 rounded-xl overflow-hidden">
                      {freshRec.goals.map(g => (
                        <div key={g.id} className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1.5">{g.objective || 'Untitled Objective'}</p>
                          {g.keyResults.map(kr => {
                            const result = freshRec.managerReview?.goalResults?.[kr.id];
                            const resultStyle = { met: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400', partial: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400', missed: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400' };
                            return (
                              <div key={kr.id} className="flex items-center gap-2 pl-4 py-1 text-xs">
                                <span className="text-slate-400">↳</span>
                                <span className="flex-1 text-slate-600 dark:text-slate-400">{kr.description} <span className="text-slate-400">(Target: {kr.target} {kr.unit})</span></span>
                                {result && <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${resultStyle[result]}`}>{result.charAt(0).toUpperCase() + result.slice(1)}</span>}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {template && (freshRec.selfAssessment || freshRec.managerReview) && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Competency Scores</p>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/60">
                      <table className="w-full">
                        <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Competency</th>
                            <th className="px-4 py-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Self</th>
                            <th className="px-4 py-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Manager</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900/50">
                          {template.competencies.map(c => (
                            <RatingRow key={c.id} label={c.name}
                              selfVal={freshRec.selfAssessment?.ratings?.[c.id]}
                              mgrVal={freshRec.managerReview?.ratings?.[c.id]}
                              selfNote={freshRec.selfAssessment?.competencyNotes?.[c.id]}
                              mgrNote={freshRec.managerReview?.competencyNotes?.[c.id]}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {(applicableSelfFields.length > 0 && freshRec.selfAssessment) && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Additional Questions — Self</p>
                    <div className="space-y-2">
                      {applicableSelfFields.filter(f => selfCustomAnswers[f.id] !== undefined && selfCustomAnswers[f.id] !== '').map(f => (
                        <div key={f.id} className="bg-slate-50 dark:bg-slate-800/60 rounded-lg px-4 py-2.5">
                          <p className="text-xs font-bold text-slate-500 mb-1">{f.label}</p>
                          <CustomFieldRenderer field={f} value={selfCustomAnswers[f.id]} disabled />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(applicableMgrFields.length > 0 && freshRec.managerReview) && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Additional Questions — Manager</p>
                    <div className="space-y-2">
                      {applicableMgrFields.filter(f => mgrCustomAnswers[f.id] !== undefined && mgrCustomAnswers[f.id] !== '').map(f => (
                        <div key={f.id} className="bg-slate-50 dark:bg-slate-800/60 rounded-lg px-4 py-2.5">
                          <p className="text-xs font-bold text-slate-500 mb-1">{f.label}</p>
                          <CustomFieldRenderer field={f} value={mgrCustomAnswers[f.id]} disabled />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {freshRec.selfAssessment?.comment && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Employee Comment</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-4 py-3">{freshRec.selfAssessment.comment}</p>
                  </div>
                )}
                {freshRec.managerReview?.comment && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Manager Feedback</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-4 py-3">{freshRec.managerReview.comment}</p>
                  </div>
                )}
                {isHRViewer && freshRec.managerReview?.privateNote && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-xl p-3.5">
                    <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Manager Private Note (HR only)</p>
                    <p className="text-sm text-amber-900 dark:text-amber-200">{freshRec.managerReview.privateNote}</p>
                  </div>
                )}
                {freshRec.hrFeedback && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">HR Finalization</p>
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-2">
                      <div className="flex items-center gap-2"><span className="text-xs text-slate-500">Final Rating:</span><ReviewRatingInput value={freshRec.hrFeedback.finalRating} disabled /></div>
                      {freshRec.hrFeedback.comment && <p className="text-sm text-slate-700 dark:text-slate-300">{freshRec.hrFeedback.comment}</p>}
                    </div>
                  </div>
                )}

                {freshRec.devPlan && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Development Plan</p>
                    <div className="border border-emerald-200 dark:border-emerald-700/60 rounded-xl overflow-hidden">
                      {freshRec.devPlan.items.map((item, i) => {
                        const comp = template?.competencies?.find(c => c.id === item.competencyId);
                        return (
                          <div key={i} className="px-4 py-3 border-b border-emerald-100 dark:border-emerald-900/40 last:border-0 bg-emerald-50/40 dark:bg-emerald-900/10">
                            <div className="flex items-center gap-3 mb-1.5">
                              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{comp?.name || item.competencyId}</span>
                              {item.currentRating > 0 && <span className={`text-xs font-mono ${RATING_COLORS[item.currentRating]}`}>{item.currentRating}★</span>}
                              <span className="text-slate-400 text-xs">→</span>
                              {item.targetRating > 0 && <span className={`text-xs font-mono ${RATING_COLORS[item.targetRating]}`}>{item.targetRating}★ target</span>}
                            </div>
                            {item.resources?.map((r, j) => (
                              <div key={j} className="text-xs text-slate-500 pl-4 py-0.5">
                                • {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline">{r.label}</a> : r.label}
                                {r.note && <span className="text-slate-400"> — {r.note}</span>}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2 flex-wrap">
                  {freshRec.status === 'Pending_Manager' && (currentUser.id === freshRec.managerId || isHRViewer) && (
                    <button onClick={() => { closeModal(); openModal('MANAGER_REVIEW', freshRec); }} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all">Submit Review</button>
                  )}
                  {freshRec.status === 'Pending_HR' && isHRViewer && (
                    <button onClick={() => { closeModal(); openModal('HR_FINALIZE', freshRec); }} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all">Finalize</button>
                  )}
                  {canCreateDevPlan && (
                    <button onClick={() => { closeModal(); openModal('DEV_PLAN', freshRec); }} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all">Create Dev Plan</button>
                  )}
                  <button onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Close</button>
                </div>
              </div>
            );
          })()}
          {modalConfig.type === 'DEV_PLAN' && modalConfig.data && (() => {
            const rec = reviewRecords.find(r => r.id === modalConfig.data.id) || modalConfig.data;
            const template = reviewTemplates.find(t => t.id === rec.templateId);
            const emp = usersData.find(u => u.id === rec.employeeId);
            return (
              <DevPlanForm record={rec} template={template} employeeName={emp?.name} onClose={closeModal} onSave={(plan) => {
                setReviewRecords(p => p.map(r => r.id === rec.id ? { ...r, devPlan: { ...plan, createdBy: currentUser.id } } : r));
                closeModal();
              }} />
            );
          })()}
        </Modal>
      )}
      </div>
    </ThemeProvider>
  );
}





















