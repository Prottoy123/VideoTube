import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput({
  label,
  error,
  helperText,
  id,
  className = "",
  containerClassName = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={isVisible ? "text" : "password"}
          className={`w-full rounded-xl border bg-[var(--bg-surface-2)] py-2.5 pr-10 pl-3.5 text-sm text-[var(--text-primary)] shadow-2xs placeholder:text-[var(--text-muted)] transition-colors focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-offset-0 focus:outline-none ${
            error
              ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20"
              : "border-[var(--border-strong)] focus:border-[var(--accent)] focus:ring-indigo-500/20"
          } disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[var(--text-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
}
