import { Spinner } from "./Spinner";

const VARIANT_CLASSES = {
  primary:
    "border-transparent bg-[var(--accent)] text-white shadow-xs hover:bg-[var(--accent-hover)] focus-visible:ring-indigo-500",
  secondary:
    "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs hover:bg-[var(--bg-muted)] focus-visible:ring-slate-400",
  ghost:
    "border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] focus-visible:ring-slate-400",
  danger:
    "border-transparent bg-rose-600 text-white shadow-xs hover:bg-rose-500 focus-visible:ring-rose-500",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3.5 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-sm gap-2",
};

export function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex cursor-pointer items-center justify-center rounded-xl border font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="sm" className="text-current" />}
      {children}
    </button>
  );
}
