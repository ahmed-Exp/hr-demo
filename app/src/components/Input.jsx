export const Input = ({
  label,
  error,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-dark-text">
          {label}
        </label>
      )}
      <input
        disabled={disabled}
        className={`px-4 py-2 rounded-lg border border-slate-300 dark:border-dark-border bg-white dark:bg-dark-card text-slate-900 dark:text-dark-text placeholder-slate-400 dark:placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
        {...props}
      />
      {error && (
        <span className="text-sm text-rose-600 dark:text-rose-400">{error}</span>
      )}
    </div>
  );
};

export const Select = ({
  label,
  options = [],
  error,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-dark-text">
          {label}
        </label>
      )}
      <select
        disabled={disabled}
        className={`px-4 py-2 rounded-lg border border-slate-300 dark:border-dark-border bg-white dark:bg-dark-card text-slate-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="text-sm text-rose-600 dark:text-rose-400">{error}</span>
      )}
    </div>
  );
};
