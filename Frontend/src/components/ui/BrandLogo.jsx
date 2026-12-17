import { Link } from "react-router-dom";
import { APP_ROUTES } from "../../utils/constants";

export function BrandLogo({ to = APP_ROUTES.HOME, showWordmark = true }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2.5 rounded-xl px-1 py-1 text-[var(--text-primary)] transition-opacity hover:opacity-90"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-teal-500 text-white shadow-sm ring-1 ring-black/10 transition-transform duration-200 group-hover:scale-105 dark:ring-white/15">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M4.5 7.5A3 3 0 0 1 7.5 4.5H16.5A3 3 0 0 1 19.5 7.5V16.5A3 3 0 0 1 16.5 19.5H7.5A3 3 0 0 1 4.5 16.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="9.25" cy="12" r="2" fill="currentColor" />
          <path
            d="M13.75 9.6L17.25 12L13.75 14.4V9.6Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-lg font-bold tracking-tight">
          Video<span className="text-[var(--accent-text)]">Tube</span>
        </span>
      )}
    </Link>
  );
}
