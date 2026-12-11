import { Link } from "react-router-dom";
import { Activity, Layers, PlaySquare, RefreshCw, ShieldCheck } from "lucide-react";
import { checkHealth } from "../api/healthcheck.api";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../hooks/useAuth";
import { APP_ROUTES } from "../utils/constants";
import { Button } from "../components/ui/Button";

function Home() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const {
    data: healthData,
    error: healthError,
    isLoading: isHealthLoading,
    execute: recheckHealth,
  } = useAsync(checkHealth, { immediate: true });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600/20 text-red-500">
              <PlaySquare className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                VideoTube Frontend Foundation
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                API clients, auth session management, toast notifications, layout
                shell, UI primitives, and route guards are ready for feature
                development.
              </p>
            </div>
          </div>

          {!isAuthLoading && !isAuthenticated && (
            <div className="flex shrink-0 items-center gap-2">
              <Link to={APP_ROUTES.LOGIN}>
                <Button variant="secondary" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to={APP_ROUTES.REGISTER}>
                <Button variant="primary" size="sm">
                  Create account
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-medium text-zinc-200">
              <Activity className="h-4 w-4 text-zinc-400" />
              Backend API
            </span>
            <button
              type="button"
              onClick={() => recheckHealth().catch(() => {})}
              disabled={isHealthLoading}
              aria-label="Recheck backend health"
              className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isHealthLoading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
          <p className="mt-3 text-sm">
            {isHealthLoading ? (
              <span className="text-zinc-400">Checking connection...</span>
            ) : healthError ? (
              <span className="text-amber-400">
                Offline or unreachable ({healthError})
              </span>
            ) : (
              <span className="text-emerald-400">
                Connected ({healthData?.status || "OK"})
                {healthData?.dbConnected === false ? " — DB disconnected" : ""}
              </span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <span className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <ShieldCheck className="h-4 w-4 text-zinc-400" />
            Auth Session
          </span>
          <p className="mt-3 text-sm text-zinc-400">
            {isAuthLoading
              ? "Restoring session..."
              : isAuthenticated
                ? `Signed in as @${user?.username}`
                : "Guest mode (no active session)"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <span className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Layers className="h-4 w-4 text-zinc-400" />
            API Modules
          </span>
          <p className="mt-3 text-sm text-zinc-400">
            Users, Videos, Comments, Likes, Playlists, Subscriptions, Tweets,
            and Dashboard wired to <code className="text-zinc-300">/api/v1</code>.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
