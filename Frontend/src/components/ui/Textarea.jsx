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
          className="block text-sm font-medium text-zinc-200"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full rounded-xl border bg-zinc-900 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
          error
            ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/30"
            : "border-zinc-800 focus:border-zinc-600 focus:ring-zinc-600/40"
        } disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-zinc-500">{helperText}</p>
      ) : null}
    </div>
  );
}
