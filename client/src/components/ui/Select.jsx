import { useId } from 'react';

export default function Select({ label, options, ...props }) {
  const id = useId();
  return (
    <div className="flex shrink-0 items-center gap-2">
      <label htmlFor={id} className="text-small text-muted">{label}</label>
      <select id={id} className="h-control-sm rounded-pill border border-border-strong bg-white px-4 text-small text-text" {...props}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}
