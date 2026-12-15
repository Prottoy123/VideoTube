import { Loader2 } from "lucide-react";

const SIZE_CLASSES = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export function Spinner({ size = "md", className = "", label = "Loading..." }) {
  return (
    <Loader2
      aria-label={label}
      className={`animate-spin text-[var(--text-muted)] ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    />
  );
}

export function FullPageLoader({ message = "Loading VideoTube..." }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
      <Spinner
        size="lg"
        className="text-[var(--accent)]"
        label={message}
      />
      <p className="text-sm text-[var(--text-muted)]">{message}</p>
    </div>
  );
}
