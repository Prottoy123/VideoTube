import { Link } from "react-router-dom";
import { Construction } from "lucide-react";
import { Button } from "../components/ui/Button";
import { APP_ROUTES } from "../utils/constants";

export function PlaceholderPage({
  title = "Upcoming Feature",
  description = "This route is configured and ready for feature implementation.",
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[var(--shadow-card)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
        <Construction className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-semibold text-[var(--text-primary)]">
        {title}
      </h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">{description}</p>
      <Link to={APP_ROUTES.HOME} className="mt-6">
        <Button variant="secondary" size="sm" className="rounded-full">
          Back to Discover
        </Button>
      </Link>
    </div>
  );
}
