import { useId } from 'react';

export default function Field({ label, error, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-label text-muted">{label}</label>
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-control w-full rounded-pill border border-border-strong bg-white px-6 text-body text-text placeholder:text-muted aria-[invalid=true]:border-error"
        {...props}
      />
      {error && <p id={`${id}-error`} className="mt-2 text-small text-error">{error}</p>}
    </div>
  );
}
