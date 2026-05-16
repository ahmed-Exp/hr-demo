const baseInput = `
  w-full px-3.5 py-2.5 rounded-lg border
  bg-white dark:bg-slate-800/60
  text-slate-900 dark:text-slate-100
  placeholder-slate-400 dark:placeholder-slate-500
  border-slate-200 dark:border-slate-700
  focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500
  disabled:opacity-50 disabled:cursor-not-allowed
  transition-all duration-150 text-sm
`.replace(/\s+/g, ' ').trim();

const labelClass = 'block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider';

export const Input = ({ label, error, disabled = false, className = '', ...props }) => (
  <div className="flex flex-col">
    {label && <label className={labelClass}>{label}</label>}
    <input
      disabled={disabled}
      className={`${baseInput} ${error ? 'border-rose-400 focus:ring-rose-400/30 focus:border-rose-400' : ''} ${className}`}
      {...props}
    />
    {error && <span className="text-xs text-rose-500 mt-1.5 font-medium">{error}</span>}
  </div>
);

export const Select = ({ label, options = [], error, disabled = false, className = '', ...props }) => (
  <div className="flex flex-col">
    {label && <label className={labelClass}>{label}</label>}
    <select
      disabled={disabled}
      className={`${baseInput} cursor-pointer ${error ? 'border-rose-400 focus:ring-rose-400/30 focus:border-rose-400' : ''} ${className}`}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <span className="text-xs text-rose-500 mt-1.5 font-medium">{error}</span>}
  </div>
);
