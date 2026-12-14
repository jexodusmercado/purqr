import { SelectHTMLAttributes } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
}

export function Select({ label, options, className = '', id, ...props }: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={[
          'w-full px-3.5 py-2.5 rounded-md border border-armor-300 bg-white text-sm text-ink cursor-pointer outline-none transition-colors',
          'hover:border-armor-400 focus:border-cobalt focus:ring-2 focus:ring-cobalt/20',
          className,
        ].join(' ')}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
