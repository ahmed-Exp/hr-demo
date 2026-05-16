import { X } from 'lucide-react';
import { Button } from './Button';

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  footer,
  className = '',
}) => {
  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
      />
      <div className={`relative bg-white dark:bg-dark-card rounded-xl shadow-lg w-full mx-4 ${sizes[size]} ${className}`}>
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-border px-6 py-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-dark-border rounded-lg"
          >
            <X className="w-5 h-5 text-slate-500 dark:text-dark-text-secondary" />
          </button>
        </div>
        <div className="p-6">{children}</div>
        {footer && (
          <div className="border-t border-slate-200 dark:border-dark-border px-6 py-4 flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
