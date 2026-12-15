import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

export function ThemeToggle({ className = "", showLabel = false }) {
  const { isDark, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Appearance mode"
      className={`relative inline-grid grid-cols-2 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[var(--bg-surface)] shadow-xs ring-1 ring-black/5 transition-transform duration-200 ease-out dark:ring-white/10 ${
          isDark ? "translate-x-full" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-label="Bright mode"
        aria-pressed={!isDark}
        title="Bright mode"
        className={`relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
          showLabel ? "px-2.5" : "px-2"
        } ${
          !isDark
            ? "text-amber-600"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        <Sun className="h-3.5 w-3.5 shrink-0" />
        {showLabel && <span>Bright</span>}
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-label="Dark mode"
        aria-pressed={isDark}
        title="Dark mode"
        className={`relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
          showLabel ? "px-2.5" : "px-2"
        } ${
          isDark
            ? "text-indigo-400"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        <Moon className="h-3.5 w-3.5 shrink-0" />
        {showLabel && <span>Dark</span>}
      </button>
    </div>
  );
}
