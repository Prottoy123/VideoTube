import { useId } from "react";

export function Textarea({
  label,
  error,
  helperText,
  id,
  rows = 4,
  className = "",
  containerClassName = "",
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full rounded-xl border bg-[var(--bg-surface-2)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] shadow-2xs placeholder:text-[var(--text-muted)] transition-colors focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-offset-0 focus:outline-none ${
          error
            ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20"
            : "border-[var(--border-strong)] focus:border-[var(--accent)] focus:ring-indigo-500/20"
        } disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[var(--text-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
}
