import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  className = '',
  id,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  const messageId = error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined;
  const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'w-full px-3.5 py-2.5 rounded-md border bg-white text-sm text-ink placeholder:text-ink-300 outline-none transition-colors',
          error
            ? 'border-crimson focus:border-crimson focus:ring-2 focus:ring-crimson/20'
            : 'border-armor-300 hover:border-armor-400 focus:border-cobalt focus:ring-2 focus:ring-cobalt/20',
          className,
        ].join(' ')}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} role="status" className="text-xs font-medium text-crimson-700">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${inputId}-helper`} role="status" className="text-xs text-ink-500">
          {helperText}
        </p>
      )}
    </div>
  );
}
