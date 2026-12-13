import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../components/ui/Button";
import { APP_ROUTES } from "../utils/constants";

export function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to={APP_ROUTES.HOME} className="mt-6">
        <Button variant="primary" size="md" className="rounded-full">
          Go back to Discover
        </Button>
      </Link>
    </div>
  );
}
