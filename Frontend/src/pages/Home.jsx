import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clapperboard,
  Clock,
  ListVideo,
  MessageSquareText,
  RefreshCw,
  Users,
} from "lucide-react";
import { checkHealth } from "../api/healthcheck.api";
import { Button } from "../components/ui/Button";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../hooks/useAuth";
import { APP_ROUTES } from "../utils/constants";

const QUICK_SPACES = [
  {
    to: APP_ROUTES.STUDIO,
    title: "Creator Studio",
    description: "Publish videos, track analytics, and manage your uploads.",
    icon: Clapperboard,
  },
  {
    to: APP_ROUTES.SUBSCRIPTIONS,
    title: "Following",
    description: "Catch up with creators and channels you follow.",
    icon: Users,
  },
  {
    to: APP_ROUTES.PLAYLISTS,
    title: "Playlists",
    description: "Curate collections and organize videos by topic.",
    icon: ListVideo,
  },
  {
    to: APP_ROUTES.TWEETS,
    title: "Community",
    description: "Share short creator updates and join discussions.",
    icon: MessageSquareText,
  },
];

function Home() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const {
    data: healthData,
    error: healthError,
    isLoading: isHealthLoading,
    execute: recheckHealth,
  } = useAsync(checkHealth, { immediate: true });

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  isHealthLoading
                    ? "bg-slate-400"
                    : healthError
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                }`}
              />
              <span>
                {isHealthLoading
                  ? "Connecting to API..."
                  : healthError
                    ? "Backend offline"
                    : `Server ${healthData?.status || "Online"}`}
              </span>
              <button
                type="button"
                onClick={() => recheckHealth().catch(() => {})}
                disabled={isHealthLoading}
                aria-label="Refresh server status"
                className="ml-0.5 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3 w-3 ${isHealthLoading ? "animate-spin" : ""}`}
                />
              </button>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {isAuthenticated
                ? `Welcome back, ${user?.fullName || user?.username}`
                : "Stories, ideas, and creators in one calm space."}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {isAuthenticated
                ? "Your studio, playlists, watch history, and community posts are synced and ready."
                : "Discover independent videos, follow favorite channels, and curate playlists in bright or dark mode."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {!isAuthLoading &&
              (isAuthenticated ? (
                <>
                  <Link to={APP_ROUTES.STUDIO}>
                    <Button variant="primary" size="md" className="rounded-full">
                      Open Studio
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to={APP_ROUTES.HISTORY}>
                    <Button variant="secondary" size="md" className="rounded-full">
                      <Clock className="h-4 w-4" />
                      Watch History
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to={APP_ROUTES.LOGIN}>
                    <Button variant="secondary" size="md" className="rounded-full">
                      Sign in
                    </Button>
                  </Link>
                  <Link to={APP_ROUTES.REGISTER}>
                    <Button variant="primary" size="md" className="rounded-full">
                      Get started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Workspace Spaces
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Video discovery feed coming in Feature 2
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_SPACES.map(({ to, title, description, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {description}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)]">
                Open
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
