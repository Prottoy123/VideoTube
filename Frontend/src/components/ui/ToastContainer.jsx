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
    classes: "border-emerald-500/30 bg-zinc-900 text-emerald-300",
  },
  error: {
    icon: AlertCircle,
    classes: "border-rose-500/30 bg-zinc-900 text-rose-300",
  },
  warning: {
    icon: AlertTriangle,
    classes: "border-amber-500/30 bg-zinc-900 text-amber-300",
  },
  info: {
    icon: Info,
    classes: "border-zinc-700 bg-zinc-900 text-zinc-200",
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
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl ${config.classes}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 text-sm text-zinc-100">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-0.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
