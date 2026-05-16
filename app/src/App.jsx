import React, { useState, useMemo, useEffect } from 'react';
import {
  Users, Clock, CalendarDays, AlertTriangle, Award,
  DollarSign, LayoutDashboard, CheckCircle2, XCircle,
  Clock4, Briefcase, FileText, Bell, UserCircle, ChevronDown, Activity,
  Calendar, Settings, Edit, Trash2, Plus, MessageSquare, Download, FileCode, Check, ShieldAlert,
  Paperclip, BarChart3
} from 'lucide-react';
import { ThemeProvider, ThemeToggle } from './ThemeProvider';

// --- INITIAL DATA ---
const INITIAL_USERS = [
  { id: 'E001', name: 'Sarah Connor', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-01-15', baseSalary: 5000, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'E002', name: 'John Smith', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-06-01', baseSalary: 4500, shiftId: 'SH2', bankDetails: { bankName: 'Chase Bank', accountNo: '123456789012' } },
  { id: 'E003', name: 'Kyle Reese', role: 'Employee', department: 'Marketing', managerId: 'TL02', status: 'Active', hireDate: '2024-02-10', baseSalary: 4800, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'E004', name: 'Derek Reese', role: 'Employee', department: 'Marketing', managerId: 'TL02', status: 'Active', hireDate: '2024-03-15', baseSalary: 4200, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'E005', name: 'Miles Dyson', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2022-11-01', baseSalary: 6000, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'E006', name: 'Tarissa Dyson', role: 'Employee', department: 'Engineering', managerId: 'TL01', status: 'Active', hireDate: '2023-08-20', baseSalary: 5500, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'TL01', name: 'Marcus Wright', role: 'Team_Leader', department: 'Engineering', managerId: 'HR01', status: 'Active', hireDate: '2021-03-10', baseSalary: 8000, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'TL02', name: 'James Gordon', role: 'Team_Leader', department: 'Marketing', managerId: 'HR01', status: 'Active', hireDate: '2022-05-12', baseSalary: 7800, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
  { id: 'HR01', name: 'Eleanor Vance', role: 'HR_Admin', department: 'Human Resources', managerId: null, status: 'Active', hireDate: '2019-11-20', baseSalary: 9500, shiftId: 'SH1', bankDetails: { bankName: '', accountNo: '' } },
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

const INITIAL_ATTENDANCE = [
  { id: 'A1', userId: 'E001', date: '2026-05-07', clockIn: '09:00 AM', clockOut: '05:00 PM', status: 'On Time', notes: '', reason: '' },
  { id: 'A2', userId: 'E002', date: '2026-05-07', clockIn: '09:16 AM', clockOut: '05:00 PM', status: 'Late', notes: 'Grace period exceeded (+16m)', reason: 'Traffic and late train; notified manager by chat.' },
  { id: 'A3', userId: 'E001', date: '2026-05-06', clockIn: '08:55 AM', clockOut: '05:05 PM', status: 'On Time', notes: '', reason: '' },
];

const INITIAL_LEAVES = [
  { id: 'L1', userId: 'E001', type: 'Annual', startDate: '2026-06-01', endDate: '2026-06-05', status: 'Pending_Manager', days: 5, reason: 'Family vacation out of state.', attachment: null },
  { id: 'L2', userId: 'E002', type: 'Sick', startDate: '2026-05-02', endDate: '2026-05-03', status: 'Approved', days: 2, reason: 'Fever and flu.', attachment: null },
];

const INITIAL_REWARDS = [
  { id: 'R1', userId: 'E001', type: 'Perfect Attendance Bonus', category: 'Automated', date: '2026-04-30', status: 'Awarded', amount: 200, reason: 'Policy: no late or absent days in April 2026.' },
  { id: 'R2', userId: 'E002', type: 'Spot Bonus', category: 'Manual Nominated', date: '2026-05-05', status: 'Pending_HR', amount: 500, reason: 'Led client demo; team shipped milestone two days early.' },
];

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

const previewCell = (text, maxLen = 42) => {
  const s = text == null ? '' : String(text).trim();
  if (!s.length) return '—';
  return s.length > maxLen ? `${s.slice(0, maxLen)}…` : s;
};

// --- UI COMPONENTS ---
const Badge = ({ children, variant = 'gray' }) => {
  const colors = {
    green: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    red: 'bg-rose-50 text-rose-700 border border-rose-200',
    yellow: 'bg-amber-50 text-amber-700 border border-amber-200',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    gray: 'bg-slate-50 text-slate-700 border border-slate-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-medium tracking-wide dark:opacity-90 ${colors[variant] || colors.gray}`}>
      {children}
    </span>
  );
};

const Card = ({ title, icon: Icon, children, className = '', action, description }) => (
  <div className={`rounded-xl border shadow-sm overflow-hidden flex flex-col ${className}`} style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
    {(title || action) && (
      <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
        <div className="flex items-center gap-3">
          {Icon && <div className="p-2 bg-slate-50 dark:bg-dark-border rounded-lg"><Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /></div>}
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-dark-text">{title}</h3>
            {description && <p className="text-xs text-slate-500 dark:text-dark-text-secondary mt-0.5">{description}</p>}
          </div>
        </div>
        {action && <div>{action}</div>}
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
    className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${className}`}
  >
    {children}
  </tr>
);

const EmptyState = ({ message, icon: Icon }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div className="bg-slate-50 p-3 rounded-full mb-3">
      {Icon ? <Icon className="w-6 h-6 text-slate-400" /> : <Activity className="w-6 h-6 text-slate-400" />}
    </div>
    <p className="text-sm font-medium text-slate-600">{message}</p>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl dark:shadow-none w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
        <h3 className="font-semibold text-slate-800 text-lg">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors"><XCircle className="w-5 h-5"/></button>
      </div>
      <div className="p-6 overflow-y-auto bg-slate-50/50">{children}</div>
    </div>
  </div>
);

const MiniBarChart = ({ data, title, icon: Icon }) => {
  const max = Math.max(...data.map(d => d.value), 1); 
  return (
    <Card title={title} icon={Icon} className="col-span-1 h-64">
      <div className="flex items-end justify-around gap-2 h-36 mt-4 px-2">
        {data.map((item, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full">
            <div className="w-full max-w-[40px] relative flex justify-center items-end h-full">
               <div className={`w-full rounded-t-md ${item.color} transition-all duration-700 ease-out shadow-sm`} style={{ height: `${(item.value / max) * 100}%` }}></div>
               <span className="absolute -top-7 text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded shadow border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity z-10">{item.value}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter truncate w-full text-center">{item.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

const SegmentControl = ({ options, active, onChange }) => (
  <div className="flex bg-slate-200/60 p-1 rounded-xl w-fit mb-6 shadow-inner overflow-x-auto">
    {options.map(opt => (
      <button
        key={opt.id}
        onClick={() => onChange(opt.id)}
        className={`px-5 py-2 text-sm font-bold rounded-lg transition-all duration-200 whitespace-nowrap ${
          active === opt.id 
            ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-black/5' 
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Rule Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Missing ID Badge" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Severity</label><select value={severity} onChange={e => setSeverity(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"><option value="Minor">Minor</option><option value="Major">Major</option></select></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Threshold limit</label><input required type="number" min="1" value={threshold} onChange={e => setThreshold(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Escalation Penalty (Days Deducted)</label>
          <input required type="number" min="0" step="0.1" value={penaltyDays} onChange={e => setPenaltyDays(e.target.value)} placeholder="e.g. 0.5" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" />
          <p className="text-[10px] text-slate-500 mt-1.5 leading-tight">This numeric penalty is automatically suggested when the employee hits the threshold limit. Set to 0 for a warning.</p>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">Add Rule</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Rule Name</label><input required value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Severity</label><select value={severity} onChange={e => setSeverity(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"><option value="Minor">Minor</option><option value="Major">Major</option></select></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Threshold limit</label><input required type="number" min="1" value={threshold} onChange={e => setThreshold(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Penalty (Days Deducted)</label><input required type="number" min="0" step="0.5" value={penaltyDays} onChange={e => setPenaltyDays(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /><p className="text-[10px] text-slate-500 mt-1.5">Set to 0 for warning only.</p></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Save Changes</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Employee</label><select value={userId} onChange={e => setUserId(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Violation type</label>
          <select value={ruleId} onChange={e => setRuleId(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">
            {sortedRules.map(r => (
              <option key={r.id} value={r.id}>
                {r.id === ELSE_VIOLATION_RULE_ID ? `${r.name} — custom label & manual days at enforce` : `${r.name} (${r.severity})`}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-500 mt-1.5">Matrix rules use the admin threshold and automatic penalty. <strong>Else</strong>: you name the incident, add details/photo, then set deduction when enforcing.</p>
        </div>
        {ruleId === ELSE_VIOLATION_RULE_ID && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Custom violation type</label>
            <input required value={customViolationType} onChange={e => setCustomViolationType(e.target.value)} placeholder="e.g. Misuse of company equipment" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Incident details</label>
          <textarea required value={loggedDetails} onChange={e => setLoggedDetails(e.target.value)} placeholder="Describe what happened, when, and context…" className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-rose-500 min-h-[100px] resize-y" />
        </div>
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
          <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1"><Paperclip className="w-4 h-4"/> Photo / screenshot (optional)</label>
          <p className="text-[11px] text-slate-500 mb-2">Upload an image for the incident record (stored as filename in this demo).</p>
          <input type="file" accept="image/*" onChange={e => setLoggedAttachment(e.target.files[0]?.name || null)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 cursor-pointer" />
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Edit Violation Type</label><select value={ruleId} onChange={e => setRuleId(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">{sortedRules.map(r => <option key={r.id} value={r.id}>{r.name}{r.id === ELSE_VIOLATION_RULE_ID ? ' (manual)' : ''}</option>)}</select></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Incident Details</label><textarea value={loggedDetails} onChange={e => setLoggedDetails(e.target.value)} rows={3} placeholder="Describe the incident..." className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 resize-none" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Save Changes</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Shift Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Night Shift" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(day => (
              <button type="button" key={day} onClick={() => toggleDay(day)} className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${days.includes(day) ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-sm ring-1 ring-indigo-500/20' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>{day}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock In Time</label><input required type="time" value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock Out Time</label><input required type="time" value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Grace Period (Minutes)</label><input required type="number" min="0" value={gracePeriod} onChange={e => setGracePeriod(e.target.value)} placeholder="e.g. 15" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Shift Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Night Shift" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" disabled={shift.isDefault} />
        {shift.isDefault && <p className="text-[10px] text-slate-400 mt-1">Default shift name cannot be changed.</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(day => (
              <button type="button" key={day} onClick={() => toggleDay(day)} className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${days.includes(day) ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-sm ring-1 ring-indigo-500/20' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>{day}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock In Time</label><input required type="time" value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock Out Time</label><input required type="time" value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Grace Period (Minutes)</label><input required type="number" min="0" value={gracePeriod} onChange={e => setGracePeriod(e.target.value)} placeholder="e.g. 15" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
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
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Holiday Name</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Labor Day" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select value={type} onChange={e => setType(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"><option value="Public Holiday">Public Holiday</option><option value="Company Rest Day">Company Rest Day</option><option value="Company Holiday">Company Holiday</option></select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label><input required type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">End Date</label><input required type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Add Holiday</button>
      </div>
    </form>
  );
};

const RequestLeaveForm = ({ onSave, onClose }) => {
  const [type, setType] = useState('Annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reasonCategory, setReasonCategory] = useState('Personal Matters');
  const [customReason, setCustomReason] = useState('');
  const [attachment, setAttachment] = useState(null);

  // Dynamically calculate requested days
  const days = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1) || 1;
  }, [startDate, endDate]);

  const isSickLeaveOver2Days = type === 'Sick' && days > 2;

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalReason = reasonCategory === 'Other (Please specify)' ? customReason : `${reasonCategory} - ${customReason}`;
    onSave({ type, startDate, endDate, days, reason: finalReason, attachment });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">
            <option value="Annual">Annual</option>
            <option value="Sick">Sick</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Maternity/Paternity">Maternity/Paternity</option>
            <option value="Bereavement">Bereavement</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label><input required type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">End Date</label><input required type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        
        {days > 0 && (
          <div className="bg-indigo-50 text-indigo-700 p-2 rounded-lg text-xs font-semibold text-center border border-indigo-100">
            Total Requested: {days} Day(s)
          </div>
        )}

        {isSickLeaveOver2Days && (
          <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg animate-in fade-in slide-in-from-top-2">
            <label className="block text-sm font-bold text-rose-800 mb-1 flex items-center gap-1"><AlertTriangle className="w-4 h-4"/> Mandatory Doctor's Note</label>
            <p className="text-[11px] text-rose-600 mb-2">Company policy requires a medical certificate for sick leaves exceeding 2 days.</p>
            <input required type="file" onChange={e => setAttachment(e.target.files[0]?.name)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-rose-100 file:text-rose-700 hover:file:bg-rose-200 cursor-pointer" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Primary Reason</label>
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
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Submit Request</button>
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
          <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
          <textarea required value={reason} onChange={e => setReason(e.target.value)} placeholder="Please explain..." className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 h-28 resize-none" />
        </div>
        {allowAttachment && (
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1"><Paperclip className="w-4 h-4"/> Supporting Proof (Optional)</label>
            <p className="text-[11px] text-slate-500 mb-2">Upload a photo, screenshot, or PDF to support your case.</p>
            <input type="file" onChange={e => setAttachment(e.target.files[0]?.name)} className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors ${submitClass}`}>{submitText}</button>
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
      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 mb-6">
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
            <label className="block text-sm font-medium text-slate-700 mb-1">Manual deduction (days)</label>
            <input required type="number" min="0" step="0.1" value={manualDays} onChange={e => setManualDays(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500" />
          </div>
        )}
        {violation?.status === 'Under_Review' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Appeal rejection reason</label>
            <textarea required value={appealRejectReason} onChange={e => setAppealRejectReason(e.target.value)} placeholder="Explain why appeal rejected (shared with employee)..." className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-24 resize-none" />
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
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

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ userId, type, reason: reason.trim(), amount: parseFloat(amount) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Employee</label><select value={userId} onChange={e => setUserId(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Bonus Type</label><input required value={type} onChange={e => setType(e.target.value)} placeholder="e.g. Spot Bonus, Project Completion" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Reason</label><textarea required value={reason} onChange={e => setReason(e.target.value)} placeholder="Why this bonus is being nominated (visible in the record)" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 min-h-[88px] resize-y" /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label><input required type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 500" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm rounded-lg transition-colors">Nominate Bonus</button>
      </div>
    </form>
  );
};

const EditBankDetailsForm = ({ user, onSave, onClose }) => {
  const [bankName, setBankName] = useState(user?.bankDetails?.bankName || '');
  const [accountNo, setAccountNo] = useState(user?.bankDetails?.accountNo || '');

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ bankName, accountNo }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label><input required value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. Chase Bank" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Account Number</label><input required value={accountNo} onChange={e => setAccountNo(e.target.value)} placeholder="Account Number" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Save Details</button>
      </div>
    </form>
  );
};

const EditSalaryForm = ({ user, onSave, onClose }) => {
  const [salary, setSalary] = useState(user?.baseSalary || 0);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ salary: parseFloat(salary) }); }}>
      <div className="space-y-4 mb-6">
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Base Salary ($)</label><input required type="number" min="0" step="1" value={salary} onChange={e => setSalary(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Save Salary</button>
      </div>
    </form>
  );
};

const EditAttendanceForm = ({ record, onSave, onClose }) => {
  const [clockIn, setClockIn] = useState(record?.clockIn || '');
  const [clockOut, setClockOut] = useState(record?.clockOut || '');
  const [status, setStatus] = useState(record?.status || 'On Time');
  const [reason, setReason] = useState(record?.reason || '');
  const [notes, setNotes] = useState(record?.notes || '');

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ clockIn, clockOut, status, reason, notes }); }}>
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock In</label><input value={clockIn} onChange={e => setClockIn(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Clock Out</label><input value={clockOut} onChange={e => setClockOut(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500">
            <option value="On Time">On Time</option>
            <option value="Late">Late</option>
            <option value="Excused">Excused / Waived</option>
            <option value="Absent">Absent</option>
          </select>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Employee / payroll reason</label><textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Late due to appointment (employee-submitted)" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 min-h-[72px] resize-y" /></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">System Notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 h-20 resize-none" /></div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Save Changes</button>
      </div>
    </form>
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
    time_leaves: 'attendance',
    scheduling: 'shifts',
    performance: 'disciplinary'
  });

  // Editable State
  const [usersData, setUsersData] = useState(INITIAL_USERS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [calendar, setCalendar] = useState(INITIAL_CALENDAR);
  const [violationRules, setViolationRules] = useState(INITIAL_VIOLATION_RULES);
  const [violationsData, setViolationsData] = useState(INITIAL_VIOLATIONS);
  const [attendanceData, setAttendanceData] = useState(INITIAL_ATTENDANCE);
  const [leavesData, setLeavesData] = useState(INITIAL_LEAVES);
  const [rewardsData, setRewardsData] = useState(INITIAL_REWARDS);

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: null, data: null });
  const [confirmAction, setConfirmAction] = useState(null);
  const openModal = (type, data = null) => setModalConfig({ isOpen: true, type, data });
  const closeModal = () => { setModalConfig({ isOpen: false, type: null, data: null }); setConfirmAction(null); };
  const openConfirm = (message, action) => { setConfirmAction({ message, action }); setModalConfig({ isOpen: true, type: 'CONFIRM', data: null }); };

  const [showRulesMatrix, setShowRulesMatrix] = useState(false);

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

  const openLeaveReviewModal = (leave) => {
    openModal('VIEW_RECORD', {
      title: 'Leave request',
      icon: CalendarDays,
      description: `${usersData.find(u => u.id === leave.userId)?.name || 'Employee'} · ${leave.startDate} → ${leave.endDate}`,
      actions: (
        <div className="flex gap-2 items-center flex-wrap justify-end">
          {leave.reason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Leave Request Reason', text: leave.reason, attachment: leave.attachment })} className="px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors">View reason</button>
          )}
          {leave.rejectReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">View rejection</button>
          )}
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button type="button" onClick={() => openConfirm(`Approve ${usersData.find(u => u.id === leave.userId)?.name}'s leave request?`, () => { setLeavesData(prev => prev.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l)); })} className="px-3 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors">Approve</button>
              <button type="button" onClick={() => openModal('REJECT_LEAVE', { id: leave.id })} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">Reject</button>
            </>
          )}
        </div>
      ),
      fields: [
        { label: 'Employee', value: usersData.find(u => u.id === leave.userId)?.name || 'Unknown' },
        { label: 'Type', value: leave.type },
        { label: 'Start date', value: leave.startDate },
        { label: 'End date', value: leave.endDate },
        { label: 'Days', value: String(leave.days) },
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
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Excuse Details', text: v.excuse, attachment: v.attachment })} className="px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors">View excuse</button>
          )}
          {v.appealReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Reason', text: v.appealReason, attachment: v.attachment })} className="px-3 py-2 rounded-lg text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-colors">View appeal</button>
          )}
          {v.appealRejectReason && (
            <button type="button" onClick={() => openModal('VIEW_REASON', { title: 'Appeal Rejection Reason', text: v.appealRejectReason })} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">View rejection</button>
          )}
          {v.status === 'Open' && (
            <button type="button" onClick={() => { closeModal(); openModal('ENFORCE_VIOLATION', { violation: v, rule }); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">Enforce</button>
          )}
          {v.status === 'Under_Review' && (
            <>
              <button type="button" onClick={() => openConfirm('Accept this excuse and clear the violation?', () => setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Excused', deductionDays: 0 } : vi)))} className="px-3 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors">Accept excuse</button>
              <button type="button" onClick={() => { closeModal(); openModal('ENFORCE_VIOLATION', { violation: v, rule }); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">Reject & enforce</button>
            </>
          )}
        </div>
      ) : null,
    });
  };

  // Analytics Data Preparation
  const attendanceChartData = [
    { label: 'On Time', value: attendance.filter(a => a.status === 'On Time').length, color: 'bg-emerald-400' },
    { label: 'Excused', value: attendance.filter(a => a.status === 'Excused').length, color: 'bg-blue-400' },
    { label: 'Late', value: attendance.filter(a => a.status === 'Late').length, color: 'bg-rose-400' },
  ];

  const violationsChartData = [
    { label: 'Minor', value: violations.filter(v => violationRules.find(r => r.id === v.ruleId)?.severity === 'Minor').length, color: 'bg-amber-400' },
    { label: 'Major', value: violations.filter(v => violationRules.find(r => r.id === v.ruleId)?.severity === 'Major').length, color: 'bg-rose-500' },
  ];

  // --- SUB-RENDERERS ---
  const renderTable = (headers, data, renderRow, emptyMessage="No records found in this module.") => (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-200">
          <tr>{headers.map((h, i) => <th key={i} className="px-6 py-4 font-semibold tracking-wider">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length === 0 ? (
            <tr><td colSpan={headers.length} className="bg-slate-50/50"><EmptyState message={emptyMessage} /></td></tr>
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

    return (
      <div className="animate-in fade-in duration-300">
        <Card 
          title="Time & Attendance Tracking" 
          icon={Clock}
          description="Evaluates physical presence against Assigned Shift. Applies grace periods automatically."
          action={currentUser?.role !== 'Employee' && (
            <div className="flex items-center gap-4 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
              <div className="flex items-center gap-1 border-r border-slate-300 pr-3">
                 <span className="text-xs font-semibold text-slate-500 uppercase px-2">Weekly</span>
                 <button onClick={() => handleAttendanceExport('Weekly', 'csv')} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded transition-colors" title="Export CSV"><Download className="w-4 h-4"/></button>
                 <button onClick={() => handleAttendanceExport('Weekly', 'html')} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded transition-colors" title="Export HTML"><FileCode className="w-4 h-4"/></button>
              </div>
              <div className="flex items-center gap-1 pl-1">
                 <span className="text-xs font-semibold text-slate-500 uppercase px-2">Monthly</span>
                 <button onClick={() => handleAttendanceExport('Monthly', 'csv')} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded transition-colors" title="Export CSV"><Download className="w-4 h-4"/></button>
                 <button onClick={() => handleAttendanceExport('Monthly', 'html')} className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded transition-colors" title="Export HTML"><FileCode className="w-4 h-4"/></button>
              </div>
            </div>
          )}
        >
          {renderTable(headers, attendance, (log, i) => {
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
              className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer"
            >
              <td className="px-6 py-4 font-medium text-slate-700">{log.date}</td>
              <td className="px-6 py-4 font-semibold text-slate-800">{usersData.find(u => u.id === log.userId)?.name}</td>
              <td className="px-6 py-4 text-slate-600">{log.clockIn}</td>
              <td className="px-6 py-4 text-slate-600">{log.clockOut}</td>
              <td className="px-6 py-4"><Badge variant={log.status === 'On Time' || log.status === 'Excused' ? 'green' : log.status === 'Late' ? 'red' : 'gray'}>{log.status}</Badge></td>
              {currentUser?.role !== 'Employee' ? (
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-2 items-center">
                    <button type="button" onClick={() => openModal('EDIT_ATTENDANCE', log)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors" title="Edit Log"><Edit className="w-4 h-4"/></button>
                    {log.status === 'Late' && (
                      <button type="button" onClick={() => openModal('WAIVE_ATTENDANCE', log)} className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded hover:bg-emerald-100 transition-colors">Waive</button>
                    )}
                  </div>
                </td>
              ) : (
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  {matchingViolation && matchingViolation.status === 'Open' && (
                    <button type="button" onClick={() => openModal('ADD_EXCUSE', { id: matchingViolation.id })} className="text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 text-xs font-semibold shadow-sm transition-colors">Submit Excuse</button>
                  )}
                  {matchingViolation && matchingViolation.status === 'Penalized' && (
                    <button type="button" onClick={() => openModal('APPEAL_VIOLATION', { id: matchingViolation.id })} className="text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 hover:bg-amber-100 text-xs font-semibold shadow-sm transition-colors">Appeal</button>
                  )}
                  {!matchingViolation && (log.status === 'Late' || log.status === 'Absent') && (
                    <span className="text-slate-400 text-xs italic">No violation linked</span>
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
        <td className="px-6 py-4 font-semibold text-slate-800">{usersData.find(u => u.id === leave.userId)?.name}</td>
        <td className="px-6 py-4 text-slate-700 font-medium">{leave.type}</td>
        <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{leave.startDate} <span className="mx-1 text-slate-300">→</span> {leave.endDate}</td>
        <td className="px-6 py-4 font-bold text-slate-700">{leave.days}d</td>
        <td className="px-6 py-4"><Badge variant={leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'red' : leave?.status?.includes('Pending') ? 'yellow' : 'gray'}>{leave?.status?.replace('_', ' ')}</Badge></td>
        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-2 items-center flex-wrap">
          {leave.reason && (
            <button onClick={() => openModal('VIEW_REASON', { title: 'Leave Request Reason', text: leave.reason, attachment: leave.attachment })} className="text-indigo-600 bg-indigo-50 px-2 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Reason</button>
          )}
          {leave.rejectReason && (
            <button onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="text-rose-600 bg-rose-50 px-2 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Rejection</button>
          )}
          {currentUser?.role !== 'Employee' && leave?.status?.includes('Pending') && (
            <>
              <button onClick={() => openConfirm(`Approve ${usersData.find(u => u.id === leave.userId)?.name}'s leave request?`, () => setLeavesData(prev => prev.map(l => l.id === leave.id ? { ...l, status: 'Approved' } : l)))} className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all shadow-sm">Approve</button>
              <button onClick={() => openModal('REJECT_LEAVE', { id: leave.id })} className="text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all shadow-sm">Reject</button>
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
          <Card title="Rejected Leave Requests" icon={XCircle} className="border-rose-200 shadow-sm" >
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
          <button onClick={() => openModal('ADD_SHIFT')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"><Plus className="w-4 h-4"/> Add Shift</button>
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
                  <button type="button" onClick={() => { closeModal(); openModal('EDIT_SHIFT', s); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 shadow-sm transition-colors">Edit</button>
                  {!s.isDefault && (
                    <button type="button" onClick={() => { setShifts(prev => prev.filter(shift => shift.id !== s.id)); closeModal(); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">Delete</button>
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
            <td className="px-6 py-4 font-semibold text-slate-800">{s.name} {s.isDefault && <span className="ml-2 text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase tracking-wider">Default</span>}</td>
            <td className="px-6 py-4"><div className="flex gap-1 flex-wrap">{s.days?.map(d => <Badge key={d} variant="purple">{d}</Badge>)}</div></td>
            <td className="px-6 py-4 font-medium text-slate-600">{s.clockIn}</td>
            <td className="px-6 py-4 font-medium text-slate-600">{s.clockOut}</td>
            <td className="px-6 py-4 font-medium text-slate-600">{s.gracePeriod} min</td>
            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              {currentUser?.role === 'HR_Admin' && (
                <div className="flex gap-2 items-center">
                  <button onClick={() => openModal('EDIT_SHIFT', s)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Shift"><Edit className="w-4 h-4"/></button>
                  {!s.isDefault && (
                    <button onClick={() => setShifts(prev => prev.filter(shift => shift.id !== s.id))} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Shift"><Trash2 className="w-4 h-4"/></button>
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
                     className="border border-slate-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 w-56 shadow-sm cursor-pointer"
                   >
                     {shifts.map(s2 => <option key={s2.id} value={s2.id}>{s2.name} ({s2.clockIn} - {s2.clockOut})</option>)}
                   </select>
                 ),
                 fields: [
                   { label: 'Employee', value: u.name },
                   { label: 'Employee ID', value: u.id },
                   { label: 'Department', value: u.department },
                   { label: 'Assigned shift', value: shift?.name || 'Default' },
                   { label: 'Shift hours', value: `${shift?.clockIn || ''} - ${shift?.clockOut || ''}` },
                   { label: 'Working days', value: (shift?.days || []).join(', '), full: true },
                 ],
               })}
             >
               <td className="px-6 py-4 font-semibold text-slate-800">{u.name}</td>
               <td className="px-6 py-4 text-slate-600">{u.department}</td>
               <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                 {currentUser?.role === 'HR_Admin' ? (
                   <select value={u.shiftId || defaultShift.id} onChange={(e) => setUsersData(prev => prev.map(user => user.id === u.id ? {...user, shiftId: e.target.value} : user)) } className="border border-slate-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 w-48 shadow-sm cursor-pointer">
                     {shifts.map(s => <option key={s.id} value={s.id}>{s.name} ({s.clockIn} - {s.clockOut})</option>)}
                   </select>
                 ) : (
                   <Badge variant="gray">{shift.name}</Badge>
                 )}
               </td>
             </ClickableRow>
           );
         })}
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
          <button onClick={() => openModal('ADD_HOLIDAY')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"><Plus className="w-4 h-4"/> Add Holiday</button>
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
                 <button type="button" onClick={() => { setCalendar(prev => prev.filter(hol => hol.id !== c.id)); closeModal(); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors">Remove</button>
               ),
               fields: [
                 { label: 'Event name', value: c.name },
                 { label: 'Type', value: c.type },
                 { label: 'Start date', value: c.startDate },
                 { label: 'End date', value: c.endDate },
               ],
             })}
           >
              <td className="px-6 py-4 font-medium text-slate-700">{c.startDate === c.endDate ? c.startDate : `${c.startDate} to ${c.endDate}`}</td>
              <td className="px-6 py-4 font-semibold text-slate-800">{c.name}</td>
              <td className="px-6 py-4"><Badge variant="blue">{c.type}</Badge></td>
              <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                {currentUser?.role === 'HR_Admin' && (
                  <button onClick={() => setCalendar(prev => prev.filter(hol => hol.id !== c.id))} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Remove Holiday"><Trash2 className="w-4 h-4"/></button>
                )}
              </td>
           </ClickableRow>
        ))}
      </Card>
    </div>
  );

  const renderViolationsContent = () => {
    const appealedViolations = violations.filter(v => v.status === 'Under_Review');
    const regularViolations = violations.filter(v => v.status !== 'Under_Review');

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
          className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer"
        >
          <td className="px-6 py-4 font-medium text-slate-600 text-xs tracking-wide">{v.date}</td>
          <td className="px-6 py-4 font-semibold text-slate-800">{usersData.find(u => u.id === v.userId)?.name}</td>
          <td className="px-6 py-4 font-medium text-slate-700">{typeDisplay}</td>
          <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
          <td className="px-6 py-4"><Badge variant={v.status === 'Open' ? 'blue' : v?.status?.includes('Review') ? 'purple' : v.status === 'Penalized' ? 'red' : 'green'}>{v?.status?.replace('_', ' ')}</Badge></td>
          <td className="px-6 py-4 font-bold text-rose-600">{v.status === 'Penalized' ? (v.deductionDays > 0 ? `-${v.deductionDays} Day(s)` : 'Warning') : <span className="text-slate-400 font-normal text-xs italic">Pending</span>}</td>
          <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-wrap gap-2 items-center">
            {v.status === 'Open' && currentUser?.role === 'Employee' && <button onClick={() => openModal('ADD_EXCUSE', { id: v.id })} className="text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 text-xs font-semibold shadow-sm transition-colors">Submit Excuse</button>}
            {v.status === 'Penalized' && currentUser?.role === 'Employee' && <button onClick={() => openModal('APPEAL_VIOLATION', { id: v.id })} className="text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 hover:bg-amber-100 text-xs font-semibold shadow-sm transition-colors">Appeal Decision</button>}
            {currentUser?.role !== 'Employee' && (
              <>
                {v.status === 'Open' && <button onClick={() => openModal('ENFORCE_VIOLATION', { violation: v, rule })} className="text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all shadow-sm">Enforce</button>}
                {v.status === 'Under_Review' && <button onClick={() => openConfirm('Accept this excuse and clear the violation?', () => setViolationsData(prev => prev.map(vi => vi.id === v.id ? { ...vi, status: 'Excused', deductionDays: 0 } : vi)))} className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all shadow-sm">Accept Excuse</button>}
                {v.status === 'Under_Review' && <button onClick={() => openModal('ENFORCE_VIOLATION', { violation: v, rule })} className="text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-100 text-xs font-bold transition-all shadow-sm">Reject & Enforce</button>}
                <div className="flex border border-slate-200 rounded-lg overflow-hidden ml-1">
                  <button onClick={() => openModal('VIOLATION_ALERT', { user: usersData.find(u => u.id === v.userId), rule, violationLabel: getViolationTypeDisplay(v, rule) })} className="p-1.5 bg-white text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors border-r border-slate-200" title="Simulate Alert"><MessageSquare className="w-3.5 h-3.5"/></button>
                  <button onClick={() => openModal('EDIT_VIOLATION', v)} className="p-1.5 bg-white text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors border-r border-slate-200" title="Edit"><Edit className="w-3.5 h-3.5"/></button>
                  <button onClick={() => openModal('DELETE_VIOLATION', { id: v.id })} className="p-1.5 bg-white text-slate-400 hover:text-rose-600 hover:bg-slate-50 transition-colors" title="Delete"><Trash2 className="w-3.5 h-3.5"/></button>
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
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
           <div>
             <h2 className="text-lg font-bold text-slate-800">Violations Control Center</h2>
             <p className="text-xs text-slate-500">Manage accountability matrix and user infractions.</p>
           </div>
           {currentUser?.role === 'HR_Admin' && (
             <button onClick={() => setShowRulesMatrix(!showRulesMatrix)} className={`text-sm font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${showRulesMatrix ? 'bg-slate-800 text-white shadow-sm hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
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
                <td className="px-6 py-4 font-semibold text-slate-800">{rule.name}</td>
                <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
                <td className="px-6 py-4 font-bold text-slate-700">{rule.threshold} <span className="text-xs text-slate-400 font-normal">Occurrences</span></td>
                <td className="px-6 py-4 text-slate-600 font-medium">{rule.penaltyDays > 0 ? `Deduct ${rule.penaltyDays} Day(s)` : 'Warning Only'}</td>
                <td className="px-6 py-4">
                  <div className="flex border border-slate-200 rounded-lg overflow-hidden w-fit">
                    <button onClick={() => openModal('EDIT_VIOLATION_RULE', rule)} className="p-1.5 bg-white text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors border-r border-slate-200" title="Edit Rule"><Edit className="w-3.5 h-3.5"/></button>
                    <button onClick={() => openConfirm(`Delete the "${rule.name}" rule?`, () => setViolationRules(prev => prev.filter(r => r.id !== rule.id)))} className="p-1.5 bg-white text-slate-400 hover:text-rose-600 hover:bg-slate-50 transition-colors" title="Delete Rule"><Trash2 className="w-3.5 h-3.5"/></button>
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
            className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer"
          >
            <td className="px-6 py-4 font-semibold text-slate-800">{usersData.find(u => u.id === r.userId)?.name}</td>
            <td className="px-6 py-4 font-medium text-slate-700">{r.type}</td>
            <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{r.category}</td>
            <td className="px-6 py-4 font-bold text-emerald-600 text-lg">+${r.amount}</td>
            <td className="px-6 py-4 text-slate-500 text-xs max-w-[220px]" title={r.reason}>{previewCell(r.reason)}</td>
            <td className="px-6 py-4"><Badge variant={r.status === 'Awarded' ? 'green' : 'yellow'}>{r?.status?.replace('_', ' ')}</Badge></td>
            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              {r?.status?.includes('Pending') && currentUser?.role === 'HR_Admin' && <button type="button" onClick={() => setRewardsData(prev => prev.map(reward => reward.id === r.id ? { ...reward, status: 'Awarded' } : reward))} className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 text-xs font-bold transition-all shadow-sm">Final Approve</button>}
              {r?.status?.includes('Pending') && currentUser?.role !== 'HR_Admin' && <span className="text-slate-400 text-xs italic">Pending HR</span>}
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
                      className="border border-slate-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 w-56 shadow-sm cursor-pointer"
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
                      { label: 'Bank name', value: u.bankDetails?.bankName || '' },
                      { label: 'Account no.', value: maskAccountNo(u.bankDetails?.accountNo) || '' },
                    ] : []),
                  ],
                })}
              >
                <td className="px-6 py-4 font-semibold text-slate-800">{u.name}</td>
                <td className="px-6 py-4"><Badge variant="purple">{u?.role?.replace('_', ' ')}</Badge></td>
                <td className="px-6 py-4 text-slate-600">{u.department}</td>
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  {currentUser?.role === 'HR_Admin' && u.id !== currentUser.id ? (
                    <select 
                      value={u.managerId || ''}
                      onChange={(e) => setUsersData(prev => prev.map(user => user.id === u.id ? {...user, managerId: e.target.value} : user))}
                      className="border border-slate-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 w-48 shadow-sm cursor-pointer"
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
          })}
        </Card>
      </div>
    )
  };

  // --- CONSOLIDATED VIEWS ---
  const renderTimeAndLeaves = () => (
    <div>
      <SegmentControl 
        options={[{id: 'attendance', label: 'Attendance Logs'}, {id: 'leaves', label: 'Leave Requests'}]}
        active={subTab.time_leaves}
        onChange={(v) => setSubTab(prev => ({...prev, time_leaves: v}))}
      />
      {subTab.time_leaves === 'attendance' ? renderAttendanceContent() : renderLeavesContent()}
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
    const myLeaves = leavesData.filter(l => l.userId === currentUser.id);
    const myViolations = violationsData.filter(v => v.userId === currentUser.id);
    const myRewards = rewardsData.filter(r => r.userId === currentUser.id);

    const annualLeaveEntitlement = 14;
    const approvedLeaveDays = myLeaves.filter(l => l.status === 'Approved').reduce((sum, l) => sum + (l.days || 0), 0);
    const leaveBalance = annualLeaveEntitlement - approvedLeaveDays;
    const pendingCount = currentUser?.role !== 'Employee'
      ? leaves.filter(l => l?.status?.includes('Pending')).length
      : myLeaves.filter(l => l?.status?.includes('Pending')).length;

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="hover:border-blue-200 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Leave Balance</p>
                <h4 className="text-2xl font-bold text-slate-800 mt-1">{leaveBalance} Days</h4>
                <p className="text-xs text-slate-400 mt-0.5">{approvedLeaveDays} of {annualLeaveEntitlement} days used</p>
              </div>
              <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><CalendarDays className="w-5 h-5"/></div>
            </div>
          </Card>
          <Card className="hover:border-rose-200 transition-colors">
            <div className="flex justify-between items-start">
              <div><p className="text-sm font-medium text-slate-500">Active Violations</p><h4 className="text-2xl font-bold text-slate-800 mt-1">{myViolations.filter(v => v.status === 'Open').length}</h4></div>
              <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600"><AlertTriangle className="w-5 h-5"/></div>
            </div>
          </Card>
          <Card className="hover:border-amber-200 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">{currentUser?.role !== 'Employee' ? 'Pending Approvals' : 'Pending Requests'}</p>
                <h4 className="text-2xl font-bold text-slate-800 mt-1">{pendingCount}</h4>
              </div>
              <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600"><Clock4 className="w-5 h-5"/></div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Quick Actions" icon={Activity}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Employee Facing Actions */}
                <button onClick={() => setClockedIn(!clockedIn)} className={`col-span-2 py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${clockedIn ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm border border-indigo-600'}`}>
                  <Clock className="w-5 h-5" />{clockedIn ? 'Clock Out' : 'Clock In'}
                </button>
                <button onClick={() => { 
                  setSubTab(prev => ({...prev, employee_dashboard: 'leaves'}));
                  openModal('REQUEST_LEAVE'); 
                }} className="col-span-2 py-3 px-4 rounded-xl font-semibold bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                  <FileText className="w-5 h-5 text-slate-500" />Request Leave
                </button>
                
                {/* Manager Facing Actions */}
                {currentUser?.role !== 'Employee' && (
                  <>
                    <button onClick={() => { setSubTab(prev => ({...prev, performance: 'disciplinary'})); openModal('ADD_VIOLATION'); }} className="col-span-2 py-3 px-4 rounded-xl font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                      <AlertTriangle className="w-5 h-5 opacity-70" />Log Violation
                    </button>
                    <button onClick={() => { setSubTab(prev => ({...prev, performance: 'rewards'})); openModal('ADD_BONUS'); }} className="col-span-2 py-3 px-4 rounded-xl font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                      <Award className="w-5 h-5 opacity-70" />Nominate Bonus
                    </button>
                  </>
                )}
              </div>
              {currentUser?.role === 'Employee' && (
                <p className="text-[11px] text-slate-500 mt-4 flex items-center gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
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
               {leaves.filter(l => l?.status?.includes('Pending')).length === 0 && violations.filter(v => v.status === 'Under_Review').length === 0 ? (
                 <EmptyState message="You're all caught up! No pending approvals or appeals." icon={CheckCircle2} />
               ) : (
                 <div className="space-y-3">
                   {leaves.filter(l => l?.status?.includes('Pending')).map((leave, i) => (
                     <div key={`l-${i}`} className="flex justify-between items-center p-3 rounded-lg border border-amber-100 bg-amber-50/30">
                       <div>
                         <p className="text-sm font-semibold text-slate-800">{usersData.find(u => u.id === leave.userId)?.name}</p>
                         <p className="text-xs text-slate-500">{leave.type} Leave ({leave.days} days)</p>
                       </div>
                       <button type="button" onClick={() => openLeaveReviewModal(leave)} className="text-xs font-semibold text-amber-700 hover:underline">Review</button>
                     </div>
                   ))}
                   {violations.filter(v => v.status === 'Under_Review').map((v, i) => (
                     <div key={`v-${i}`} className="flex justify-between items-center p-3 rounded-lg border border-purple-100 bg-purple-50/30">
                       <div>
                         <p className="text-sm font-semibold text-slate-800">{usersData.find(u => u.id === v.userId)?.name}</p>
                         <p className="text-xs text-slate-500">Appealed Violation</p>
                       </div>
                       <button type="button" onClick={() => openViolationReviewModal(v)} className="text-xs font-semibold text-purple-700 hover:underline">Review</button>
                     </div>
                   ))}
                 </div>
               )}
             </Card>
          )}

          {/* Unified Personal Records Tab for ALL Users */}
          <div className="mt-8 space-y-4">
            <div className="flex justify-between items-center">
               <h3 className="text-xl font-bold text-slate-800 tracking-tight">My Personal Records</h3>
            </div>
            <SegmentControl 
              options={[{id: 'attendance', label: 'Attendance'}, {id: 'leaves', label: 'Leaves'}, {id: 'violations', label: 'Violations'}, {id: 'rewards', label: 'Rewards'}]}
              active={subTab.employee_dashboard}
              onChange={(v) => setSubTab(prev => ({...prev, employee_dashboard: v}))}
            />
            <Card>
              {subTab.employee_dashboard === 'attendance' && (
                  renderTable(['Date', 'Clock In', 'Clock Out', 'Status'], myAttendance, (log, i) => (
                    <tr
                      key={log.id || i}
                      role="button"
                      tabIndex={0}
                      onClick={() => openModal('VIEW_ATTENDANCE', log)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('VIEW_ATTENDANCE', log); } }}
                      className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 font-medium text-slate-700">{log.date}</td>
                      <td className="px-6 py-4 text-slate-600">{log.clockIn}</td>
                      <td className="px-6 py-4 text-slate-600">{log.clockOut}</td>
                      <td className="px-6 py-4"><Badge variant={log.status === 'On Time' || log.status === 'Excused' ? 'green' : log.status === 'Late' ? 'red' : 'gray'}>{log.status}</Badge></td>
                    </tr>
                  ))
                )}
                {subTab.employee_dashboard === 'leaves' && (
                  renderTable(['Type', 'Duration', 'Days', 'State', 'Actions'], myLeaves, (leave, i) => (
                    <tr key={i} role="button" tabIndex={0} onClick={() => openLeaveReviewModal(leave)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLeaveReviewModal(leave); } }} className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer">
                      <td className="px-6 py-4 text-slate-700 font-medium">{leave.type}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{leave.startDate} <span className="mx-1 text-slate-300">→</span> {leave.endDate}</td>
                      <td className="px-6 py-4 font-bold text-slate-700">{leave.days}d</td>
                      <td className="px-6 py-4"><Badge variant={leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'red' : leave?.status?.includes('Pending') ? 'yellow' : 'gray'}>{leave?.status?.replace('_', ' ')}</Badge></td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2 items-center flex-wrap">
                        {leave.reason && (
                          <button onClick={() => openModal('VIEW_REASON', { title: 'Leave Request Reason', text: leave.reason, attachment: leave.attachment })} className="text-indigo-600 bg-indigo-50 px-2 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Reason</button>
                        )}
                        {leave.rejectReason && (
                          <button onClick={() => openModal('VIEW_REASON', { title: 'Rejection Details', text: leave.rejectReason })} className="text-rose-600 bg-rose-50 px-2 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"><FileText className="w-3 h-3"/> View Rejection</button>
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
                      <tr key={i} role="button" tabIndex={0} onClick={() => openViolationReviewModal(v)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViolationReviewModal(v); } }} className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer">
                        <td className="px-6 py-4 font-medium text-slate-700">{typeDisplay}</td>
                        <td className="px-6 py-4"><Badge variant={rule.severity === 'Major' ? 'red' : rule.severity === 'Manual' ? 'gray' : 'yellow'}>{rule.severity}</Badge></td>
                        <td className="px-6 py-4"><Badge variant={v.status === 'Open' ? 'blue' : v?.status?.includes('Review') ? 'purple' : v.status === 'Penalized' ? 'red' : 'green'}>{v?.status?.replace('_', ' ')}</Badge></td>
                        <td className="px-6 py-4 font-bold text-rose-600">{v.status === 'Penalized' ? (v.deductionDays > 0 ? `-${v.deductionDays} Day(s)` : 'Warning') : <span className="text-slate-400 font-normal text-xs italic">Pending</span>}</td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap gap-2 items-center">
                          {v.status === 'Open' && <button onClick={() => openModal('ADD_EXCUSE', { id: v.id })} className="text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 text-xs font-semibold shadow-sm transition-colors">Submit Excuse</button>}
                          {v.status === 'Penalized' && <button onClick={() => openModal('APPEAL_VIOLATION', { id: v.id })} className="text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 hover:bg-amber-100 text-xs font-semibold shadow-sm transition-colors">Appeal Decision</button>}
                          {(v.appealReason || v.excuse) && (
                            <button onClick={() => openModal('VIEW_REASON', { title: v.appealReason ? 'Appeal Reason' : 'Excuse Details', text: v.appealReason || v.excuse, attachment: v.attachment })} className="text-purple-700 bg-purple-50 px-2 py-1.5 rounded-lg border border-purple-200 hover:bg-purple-100 text-xs font-medium flex items-center gap-1 shadow-sm transition-colors"><FileText className="w-3 h-3"/> {v.appealReason ? 'View Appeal' : 'View Excuse'}</button>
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
                    className="hover:bg-slate-50/80 dark:hover:bg-dark-border/50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 font-medium text-slate-700">{r.type}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs tracking-wide">{r.category}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600 text-lg">+${r.amount}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs max-w-[200px]" title={r.reason}>{previewCell(r.reason)}</td>
                    <td className="px-6 py-4"><Badge variant={r.status === 'Awarded' ? 'green' : 'yellow'}>{r?.status?.replace('_', ' ')}</Badge></td>
                  </tr>
                ))
              )}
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
      const exportData = payrollData.map(row => ({ Employee_ID: row.userObj.id, Employee_Name: row.name, Base_Salary: row.baseSalary, Violations_Deduction_Amount: row.deductionAmount, Total_Deduction_Days: row.totalDeductionDays, Bonus_Addition_Amount: row.bonusAmount, Net_Pay: row.net }));
      exportToCSV('Payroll_Frozen_Ledger.csv', exportData); openModal('EXPORT_SUCCESS');
    };
    const handlePayrollExportHTML = () => {
      const exportData = payrollData.map(row => ({ Employee_ID: row.userObj.id, Employee_Name: row.name, Base_Salary: row.baseSalary, Violations_Deduction_Amount: row.deductionAmount, Total_Deduction_Days: row.totalDeductionDays, Bonus_Addition_Amount: row.bonusAmount, Net_Pay: row.net }));
      exportToHTML('Payroll_Frozen_Ledger.html', 'Payroll Frozen Ledger', exportData); openModal('EXPORT_SUCCESS');
    };

    return (
      <div className="animate-in fade-in duration-300">
        <Card 
          title={currentUser?.role === 'Employee' ? "My Monthly Ledger" : "Payroll Pre-Processing Engine"} 
          icon={DollarSign}
          action={currentUser?.role === 'HR_Admin' && (
            <div className="flex gap-2">
              <button onClick={handlePayrollExport} className="bg-slate-800 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-slate-700 flex items-center gap-2 shadow-sm transition-colors"><Download className="w-4 h-4"/> Export CSV</button>
              <button onClick={handlePayrollExportHTML} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"><FileCode className="w-4 h-4"/> Export HTML</button>
            </div>
          )}
        >
          {currentUser?.role !== 'Employee' && (
            <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-xl mb-6 flex items-start gap-4">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><DollarSign className="w-6 h-6" /></div>
              <div>
                <h4 className="font-bold text-blue-900 text-base">End-of-Month Synthesis Matrix</h4>
                <p className="text-sm text-blue-700/80 mt-1 font-medium tracking-wide font-mono bg-white inline-block px-2 py-1 rounded shadow-sm border border-blue-100/50">Base Salary - (Unpaid Leave) - (Violation Penalties) + (Bonuses) = Clean Ledger</p>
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
                  <button type="button" onClick={() => { closeModal(); openModal('EDIT_SALARY', row.userObj); }} className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 shadow-sm transition-colors">Edit base salary</button>
                ),
                fields: [
                  { label: 'Employee', value: row.name },
                  { label: 'Employee ID', value: row.userObj?.id || '' },
                  { label: 'Base salary', value: `$${Number(row.baseSalary).toLocaleString()}` },
                  { label: 'Violation deduction days', value: `${row.totalDeductionDays} day(s)` },
                  { label: 'Violation deduction amount', value: `-$${Number(row.deductionAmount).toLocaleString()}` },
                  { label: 'Bonuses amount', value: `+$${Number(row.bonusAmount).toLocaleString()}` },
                  { label: 'Net ledger', value: `$${Number(row.net).toLocaleString()}` },
                ],
              })}
            >
              <td className="px-6 py-4 font-semibold text-slate-800">{row.name}</td>
              <td className="px-6 py-4 font-medium text-slate-600 flex items-center gap-2">
                ${row.baseSalary.toLocaleString()}
                {currentUser?.role === 'HR_Admin' && (
                  <button onClick={(e) => { e.stopPropagation(); openModal('EDIT_SALARY', row.userObj); }} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit Base Salary"><Edit className="w-3.5 h-3.5"/></button>
                )}
              </td>
              <td className="px-6 py-4 text-rose-600 font-bold">
                -${row.deductionAmount.toLocaleString()} <span className="text-xs font-normal text-slate-400 block tracking-wide">({row.totalDeductionDays} days)</span>
              </td>
              <td className="px-6 py-4 text-emerald-600 font-bold">+${row.bonusAmount.toLocaleString()}</td>
              <td className="px-6 py-4 font-black text-slate-900 text-lg">${row.net.toLocaleString()}</td>
            </ClickableRow>
          ))}
        </Card>
      </div>
    );
  };

  const baseNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'time_leaves', label: 'Team Time & Leaves', icon: Clock, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'performance', label: 'Team Performance', icon: ShieldAlert, roles: ['Team_Leader', 'HR_Admin'] },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, roles: ['HR_Admin'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['Team_Leader', 'HR_Admin'] },
  ];
  
  const navItems = baseNavItems.filter(item => !item.roles || item.roles.includes(currentUser?.role));

  return (
    <ThemeProvider>
      <div className="flex h-screen font-sans overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      {/* SIDEBAR */}
      <aside className="w-64 border-r flex flex-col flex-shrink-0 z-20" style={{ backgroundColor: 'var(--sidebar-bg)', borderColor: 'var(--border-color)' }}>
        <div className="p-6 border-b border-slate-100 dark:border-dark-border flex-shrink-0">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-2xl tracking-tight"><Briefcase className="w-7 h-7" /><span>NexusHR</span></div>
          <p className="text-[10px] text-slate-400 dark:text-dark-text-secondary mt-1.5 font-bold tracking-widest uppercase">Core Architecture Demo</p>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm ${activeTab === item.id ? 'bg-indigo-600 dark:bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'text-slate-600 dark:text-dark-text-secondary hover:bg-slate-100 dark:hover:bg-dark-border hover:text-slate-900 dark:hover:text-dark-text'}`}>
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-indigo-200' : 'text-slate-400 dark:text-dark-text-secondary'}`} />{item.label}
            </button>
          ))}
        </nav>
        
        {/* RBAC Simulator Box */}
        <div className="p-5 border-t border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-border text-slate-700 dark:text-dark-text flex-shrink-0">
          <div className="text-[11px] font-black uppercase tracking-widest mb-3 flex items-center gap-2 text-slate-500 dark:text-dark-text-secondary"><Users className="w-4 h-4 text-indigo-500 dark:text-indigo-400"/> RBAC Simulator</div>
          <select value={currentUserId} onChange={(e) => { setCurrentUserId(e.target.value); setActiveTab('dashboard'); }} className="w-full bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-slate-900 dark:text-dark-text text-sm font-medium rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 focus:border-indigo-500 dark:focus:border-indigo-600 block p-2.5 shadow-sm outline-none transition-shadow">
            {usersData.map(u => <option key={u.id} value={u.id}>{u.name} ({u?.role?.replace('_', ' ')})</option>)}
          </select>
          <p className="text-[10px] text-slate-600 dark:text-dark-text-secondary mt-3 leading-snug">Changing users instantly alters module visibility and data scope (Role-Based Access).</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* HEADER */}
        <header className="border-b px-8 py-5 flex justify-between items-center flex-shrink-0 sticky top-0 z-10" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-dark-text capitalize tracking-tight flex items-center gap-2">
              {navItems.find(i => i.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => openModal('NOTIFICATIONS')} className="relative p-2 text-slate-400 dark:text-dark-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-dark-border rounded-full transition-colors"><Bell className="w-5 h-5" />{(leaves.filter(l => l?.status?.includes('Pending')).length + violations.filter(v => v.status === 'Under_Review').length) > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 border-2 border-white dark:border-dark-card rounded-full"></span>}</button>
            <ThemeToggle />
            <div className="h-8 w-px bg-slate-200 dark:bg-dark-border"></div>
            
            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 focus:outline-none hover:bg-slate-50 dark:hover:bg-dark-border p-1.5 rounded-xl transition-colors"
              >
                <div className="hidden md:block text-right">
                  <p className="font-bold text-slate-800 dark:text-dark-text text-sm leading-tight">{currentUser.name}</p>
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-indigo-600 dark:text-indigo-400 leading-tight mt-0.5">{currentUser?.role?.replace('_', ' ')}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 text-white rounded-xl flex items-center justify-center font-bold shadow-sm ring-2 ring-white">
                  {currentUser?.name?.charAt(0)}
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 z-50 p-5 animate-in fade-in slide-in-from-top-2">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                      <UserCircle className="w-5 h-5 text-indigo-600" /> My Profile Context
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between items-center"><span className="text-slate-500">Employee ID</span><span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{currentUser.id}</span></div>
                      <div className="flex justify-between items-center"><span className="text-slate-500">System Role</span><Badge variant="purple">{currentUser?.role?.replace('_', ' ')}</Badge></div>
                      <div className="flex justify-between items-center"><span className="text-slate-500">Assigned Shift</span><span className="font-medium text-slate-800">{currentUserShift.name}</span></div>
                      <div className="flex justify-between items-center"><span className="text-slate-500">Status</span><Badge variant="green">{currentUser.status}</Badge></div>
                      <div className="flex justify-between items-center"><span className="text-slate-500">Hire Date</span><span className="font-medium text-slate-800">{currentUser.hireDate}</span></div>
                      
                      <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-semibold">Bank Details</span>
                          <button onClick={() => { setIsProfileOpen(false); openModal('EDIT_BANK_DETAILS', currentUser); }} className="text-indigo-600 text-xs font-semibold hover:underline">Edit</button>
                        </div>
                        <div className="flex justify-between items-center"><span className="text-slate-500">Bank Name</span><span className="font-medium text-slate-800">{currentUser.bankDetails?.bankName || 'Not Set'}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-500">Account No.</span><span className="font-medium text-slate-800 tracking-wider">{maskAccountNo(currentUser.bankDetails?.accountNo)}</span></div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-8" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="max-w-6xl mx-auto pb-12">
            {activeTab === 'dashboard' && renderDashboardContent()}
            {activeTab === 'time_leaves' && renderTimeAndLeaves()}
            {activeTab === 'settings' && renderSettings()}
            {activeTab === 'performance' && renderPerformance()}
            {activeTab === 'payroll' && renderPayroll()}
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
            modalConfig.type === 'NOTIFICATIONS' ? 'Notifications' : ''
          }
          onClose={closeModal}
        >
          {modalConfig.type === 'ADD_VIOLATION_RULE' && <AddViolationRuleForm onClose={closeModal} onSave={(data) => { setViolationRules(prev => [...prev, { id: 'VR' + Date.now(), ...data }]); closeModal(); }} />}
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
              <div className="bg-indigo-100 p-4 rounded-full mb-4 ring-4 ring-indigo-50"><MessageSquare className="w-8 h-8 text-indigo-600" /></div>
              <h4 className="text-lg font-bold text-slate-800 text-center">Alert Dispatched via Slack/WhatsApp</h4>
              <p className="text-slate-500 text-sm text-center mt-2 mb-6 leading-relaxed"><strong>{modalConfig.data?.user?.name}</strong> has been immediately notified about their <strong>{modalConfig.data?.violationLabel || modalConfig.data?.rule?.name}</strong> violation.</p>
              <div className="bg-slate-900 text-emerald-400 p-4 rounded-lg text-[11px] font-mono w-full shadow-inner leading-relaxed">
                <p className="text-slate-400">{'>'} Sending payload to notification queue...</p>
                <p>{'>'} To: {modalConfig.data?.user?.name}</p>
                <p>{'>'} Channel: Slack DM / WhatsApp (+1xxx)</p>
                <p className="mt-3 text-rose-400">"Notice: An official {modalConfig.data?.violationLabel || modalConfig.data?.rule?.name} violation has been logged against your record. Please log into NexusHR to view details or provide an excuse."</p>
              </div>
              <button onClick={closeModal} className="mt-6 w-full px-4 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-colors shadow-sm">Acknowledge</button>
            </div>
          )}
          {modalConfig.type === 'EDIT_VIOLATION' && <EditViolationForm violation={modalConfig.data} rules={violationRules} onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, ruleId: data.ruleId, loggedDetails: data.loggedDetails } : v)); closeModal(); }} />}
          {modalConfig.type === 'DELETE_VIOLATION' && (
            <div>
              <p className="text-slate-600 mb-6 text-sm">Are you sure you want to completely remove this violation record? This action cannot be undone.</p>
              <div className="flex justify-end gap-3"><button onClick={closeModal} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button><button onClick={() => { setViolationsData(prev => prev.filter(v => v.id !== modalConfig.data.id)); closeModal(); }} className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm">Delete Record</button></div>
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
                setShifts(prev => prev.map(s => s.id === modalConfig.data.id ? { ...s, name: data.name, clockIn: formatTime(data.clockIn), clockOut: formatTime(data.clockOut), days: data.days, gracePeriod: data.gracePeriod } : s)); closeModal();
              }} />
          )}
          {modalConfig.type === 'ADD_HOLIDAY' && <AddHolidayForm onClose={closeModal} onSave={(data) => { setCalendar(prev => [...prev, { id: 'C' + Date.now(), name: data.name, startDate: data.startDate, endDate: data.endDate, type: data.type }]); closeModal(); }} />}
          {modalConfig.type === 'REQUEST_LEAVE' && (
            <RequestLeaveForm onClose={closeModal} onSave={(data) => {
                setLeavesData(prev => [...prev, { id: 'L' + Date.now(), userId: currentUserId, type: data.type, startDate: data.startDate, endDate: data.endDate, status: 'Pending_Manager', days: data.days, reason: data.reason, attachment: data.attachment }]); closeModal();
              }} />
          )}
          {modalConfig.type === 'REJECT_LEAVE' && <ReasonForm allowAttachment={false} label="Reason for Rejection" submitText="Reject Leave" submitClass="bg-rose-600 hover:bg-rose-700" onClose={closeModal} onSave={(data) => { setLeavesData(prev => prev.map(l => l.id === modalConfig.data.id ? { ...l, status: 'Rejected', rejectReason: data.reason } : l)); closeModal(); }} />}
          {modalConfig.type === 'ADD_EXCUSE' && <ReasonForm label="Reason / Excuse" submitText="Submit Excuse" onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, status: 'Under_Review', excuse: data.reason, attachment: data.attachment } : v)); closeModal(); }} />}
          {modalConfig.type === 'APPEAL_VIOLATION' && <ReasonForm label="Reason for Appeal" submitText="Submit Appeal" onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.id ? { ...v, status: 'Under_Review', appealReason: data.reason, attachment: data.attachment } : v)); closeModal(); }} />}
          {modalConfig.type === 'WAIVE_ATTENDANCE' && <ReasonForm label="Reason for Waiving Penalty" submitText="Waive & Excuse" onClose={closeModal} onSave={(data) => { 
                setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { ...a, status: 'Excused', notes: (a.notes ? a.notes + ' | ' : '') + 'Excused: ' + data.reason + (data.attachment ? ` [Attached: ${data.attachment}]` : '') } : a)); closeModal(); 
              }} />}
          {modalConfig.type === 'ENFORCE_VIOLATION' && <EnforceViolationForm violation={modalConfig.data.violation} rule={modalConfig.data.rule} allUserViolations={violationsData.filter(v => v.userId === modalConfig.data.violation.userId)} onClose={closeModal} onSave={(data) => { setViolationsData(prev => prev.map(v => v.id === modalConfig.data.violation.id ? { ...v, status: 'Penalized', deductionDays: data.deductionDays, appealRejectReason: data.appealRejectReason || v.appealRejectReason || '' } : v)); closeModal(); }} />}
          {modalConfig.type === 'ADD_BONUS' && <AddBonusForm users={visibleUsers} onClose={closeModal} onSave={(data) => { setRewardsData(prev => [...prev, { id: 'R' + Date.now(), userId: data.userId, type: data.type, category: 'Manual Nominated', date: new Date().toISOString().split('T')[0], status: 'Pending_HR', amount: data.amount, reason: data.reason }]); closeModal(); }} />}
          {modalConfig.type === 'EDIT_BANK_DETAILS' && <EditBankDetailsForm user={modalConfig.data} onClose={closeModal} onSave={(data) => { setUsersData(prev => prev.map(u => u.id === modalConfig.data.id ? { ...u, bankDetails: { bankName: data.bankName, accountNo: data.accountNo } } : u)); closeModal(); }} />}
          {modalConfig.type === 'EDIT_SALARY' && <EditSalaryForm user={modalConfig.data} onClose={closeModal} onSave={(data) => { setUsersData(prev => prev.map(u => u.id === modalConfig.data.id ? { ...u, baseSalary: data.salary } : u)); closeModal(); }} />}
          {modalConfig.type === 'EDIT_ATTENDANCE' && <EditAttendanceForm record={modalConfig.data} onClose={closeModal} onSave={(data) => { setAttendanceData(prev => prev.map(a => a.id === modalConfig.data.id ? { ...a, ...data } : a)); closeModal(); }} />}

          {modalConfig.type === 'VIEW_BONUS' && modalConfig.data && (
            <div className="space-y-6">
              <Card
                title={usersData.find(u => u.id === modalConfig.data.userId)?.name || 'Employee'}
                icon={Award}
                description={`Recorded ${modalConfig.data.date}`}
                action={modalConfig.data?.status?.includes('Pending') && currentUser?.role === 'HR_Admin' && (
                  <button
                    type="button"
                    onClick={() => { setRewardsData(prev => prev.map(reward => reward.id === modalConfig.data.id ? { ...reward, status: 'Awarded' } : reward)); closeModal(); }}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-sm transition-colors"
                  >
                    Final Approve
                  </button>
                )}
              >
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
              <div className="flex justify-end"><button type="button" onClick={closeModal} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors">Close</button></div>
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
                    <button type="button" onClick={() => { closeModal(); openModal('EDIT_ATTENDANCE', modalConfig.data); }} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-700 shadow-sm transition-colors">Edit</button>
                    {modalConfig.data.status === 'Late' && (
                      <button type="button" onClick={() => { closeModal(); openModal('WAIVE_ATTENDANCE', modalConfig.data); }} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-sm transition-colors">Waive</button>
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
              <div className="flex justify-end"><button type="button" onClick={closeModal} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors">Close</button></div>
            </div>
          )}

          {modalConfig.type === 'VIEW_RECORD' && modalConfig.data && (
            <div className="space-y-6">
              <Card title={modalConfig.data.title} icon={modalConfig.data.icon} description={modalConfig.data.description} action={modalConfig.data.actions}>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
                  {(modalConfig.data.fields || [])
                    .filter(f => String(f?.value || '').trim().length > 0)
                    .map((f, idx) => (
                      <div key={idx} className={f.full ? 'sm:col-span-2' : ''}>
                        <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{f.label}</dt>
                        <dd className="mt-1 text-slate-800 whitespace-pre-wrap leading-relaxed">{String(f.value)}</dd>
                      </div>
                    ))}
                </dl>
              </Card>
              <div className="flex justify-end"><button type="button" onClick={closeModal} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors">Close</button></div>
            </div>
          )}
          
          {modalConfig.type === 'EXPORT_SUCCESS' && (
            <div>
              <div className="flex flex-col items-center justify-center p-4 text-center">
                <div className="bg-emerald-100 p-3 rounded-full mb-4 ring-4 ring-emerald-50"><Check className="w-8 h-8 text-emerald-600" /></div>
                <h4 className="text-lg font-bold text-slate-800">Ledger Exported Successfully</h4>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">The payroll ledger for this period has been finalized and downloaded to your machine.</p>
              </div>
              <div className="flex justify-center mt-6"><button onClick={closeModal} className="px-8 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors">Done</button></div>
            </div>
          )}
          {modalConfig.type === 'VIEW_REASON' && (
            <div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 text-slate-700 text-sm whitespace-pre-wrap leading-relaxed shadow-inner font-medium">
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
              <div className="flex justify-end mt-6"><button onClick={closeModal} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors">Close</button></div>
            </div>
          )}

          {modalConfig.type === 'CONFIRM' && (
            <div>
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">{confirmAction?.message}</p>
              <div className="flex justify-end gap-3">
                <button onClick={closeModal} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                <button onClick={() => { confirmAction?.action(); closeModal(); }} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">Confirm</button>
              </div>
            </div>
          )}

          {modalConfig.type === 'EDIT_VIOLATION_RULE' && <EditViolationRuleForm rule={modalConfig.data} onClose={closeModal} onSave={(data) => { setViolationRules(prev => prev.map(r => r.id === modalConfig.data.id ? { ...r, ...data } : r)); closeModal(); }} />}

          {modalConfig.type === 'NOTIFICATIONS' && (
            <div className="space-y-3">
              {leaves.filter(l => l?.status?.includes('Pending')).length === 0 && violations.filter(v => v.status === 'Under_Review').length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <div className="bg-emerald-50 p-3 rounded-full mb-3"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
                  <p className="text-sm font-medium text-slate-600">No pending notifications</p>
                </div>
              ) : (
                <>
                  {leaves.filter(l => l?.status?.includes('Pending')).map((leave, i) => (
                    <div key={`ln-${i}`} onClick={() => { closeModal(); openLeaveReviewModal(leave); }} className="flex items-start gap-3 p-3 rounded-xl border border-amber-100 bg-amber-50/40 cursor-pointer hover:bg-amber-50 transition-colors">
                      <div className="p-1.5 bg-amber-100 rounded-lg mt-0.5"><CalendarDays className="w-4 h-4 text-amber-600" /></div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{usersData.find(u => u.id === leave.userId)?.name}</p>
                        <p className="text-xs text-slate-500">{leave.type} leave · {leave.days} days · pending approval</p>
                      </div>
                    </div>
                  ))}
                  {violations.filter(v => v.status === 'Under_Review').map((v, i) => (
                    <div key={`vn-${i}`} onClick={() => { closeModal(); openViolationReviewModal(v); }} className="flex items-start gap-3 p-3 rounded-xl border border-purple-100 bg-purple-50/40 cursor-pointer hover:bg-purple-50 transition-colors">
                      <div className="p-1.5 bg-purple-100 rounded-lg mt-0.5"><AlertTriangle className="w-4 h-4 text-purple-600" /></div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{usersData.find(u => u.id === v.userId)?.name}</p>
                        <p className="text-xs text-slate-500">Violation appeal pending review</p>
                      </div>
                    </div>
                  ))}
                </>
              )}
              <div className="flex justify-end pt-2"><button onClick={closeModal} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">Close</button></div>
            </div>
          )}
        </Modal>
      )}
      </div>
    </ThemeProvider>
  );
}