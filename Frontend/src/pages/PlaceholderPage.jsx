import { Link } from "react-router-dom";
import { Construction } from "lucide-react";
import { APP_ROUTES } from "../utils/constants";
import { Button } from "../components/ui/Button";

export function PlaceholderPage({
  title = "Upcoming Feature",
  description = "This route is configured and ready for feature implementation.",
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/50 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-zinc-300">
        <Construction className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-semibold text-zinc-100">{title}</h1>
      <p className="mt-2 text-sm text-zinc-400">{description}</p>
      <Link to={APP_ROUTES.HOME} className="mt-6">
        <Button variant="secondary" size="sm">
          Back to Home
        </Button>
      </Link>
    </div>
  );
}
