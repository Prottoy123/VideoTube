import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

const VARIANT_CONFIG = {
  success: {
    icon: CheckCircle2,
    classes: "border-emerald-200 text-emerald-600 dark:border-emerald-500/30 dark:text-emerald-400",
  },
  error: {
    icon: AlertCircle,
    classes: "border-rose-200 text-rose-600 dark:border-rose-500/30 dark:text-rose-400",
  },
  warning: {
    icon: AlertTriangle,
    classes: "border-amber-200 text-amber-600 dark:border-amber-500/30 dark:text-amber-400",
  },
  info: {
    icon: Info,
    classes: "border-[var(--border-subtle)] text-[var(--accent-text)]",
  },
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const config = VARIANT_CONFIG[toast.variant] || VARIANT_CONFIG.info;
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-elevated)] ${config.classes}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 text-sm text-[var(--text-primary)]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-0.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
