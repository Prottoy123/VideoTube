import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { APP_ROUTES } from "../../utils/constants";
import { BrandLogo } from "../ui/BrandLogo";
import { ThemeToggle } from "../ui/ThemeToggle";

export function AuthShell({
  title,
  subtitle,
  error,
  footer,
  maxWidthClass = "max-w-md",
  children,
}) {
  const errorRef = useRef(null);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [error]);

  return (
    <main className="relative flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-indigo-500/[0.08] via-teal-500/[0.04] to-transparent dark:from-indigo-500/[0.12] dark:via-teal-500/[0.04]"
      />

      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          to={APP_ROUTES.HOME}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Discover
        </Link>
        <ThemeToggle showLabel />
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-12">
        <div
          className={`w-full ${maxWidthClass} rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] sm:p-8`}
        >
          <div className="mb-6 text-center">
            <div className="mb-4 flex justify-center">
              <BrandLogo />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                {subtitle}
              </p>
            )}
          </div>

          {error && (
            <div
              ref={errorRef}
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-center text-sm text-[var(--text-muted)]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
