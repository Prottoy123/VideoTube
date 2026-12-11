import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LogOut,
  Menu,
  PlaySquare,
  Search,
  Settings,
  Tv,
  Upload,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { APP_ROUTES } from "../../utils/constants";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";

function SearchForm({ initialQuery }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`${APP_ROUTES.HOME}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(APP_ROUTES.HOME);
    }
  }

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="flex max-w-xl flex-1 items-center"
    >
      <div className="relative flex w-full items-center">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search videos..."
          aria-label="Search videos"
          className="h-10 w-full rounded-l-full border border-zinc-800 bg-zinc-900 pr-9 pl-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              navigate(APP_ROUTES.HOME);
            }}
            aria-label="Clear search"
            className="absolute right-2 cursor-pointer rounded-full p-1 text-zinc-400 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <button
        type="submit"
        aria-label="Submit search"
        className="flex h-10 cursor-pointer items-center justify-center rounded-r-full border border-l-0 border-zinc-800 bg-zinc-800/80 px-4 text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}

export function Navbar({ onToggleSidebar }) {
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      setIsMenuOpen(false);
      toast.success("Signed out successfully");
      navigate(APP_ROUTES.HOME);
    } catch {
      toast.error("Failed to sign out cleanly");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/95 px-3 backdrop-blur-md sm:px-5">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="cursor-pointer rounded-xl p-2 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link
          to={APP_ROUTES.HOME}
          className="flex items-center gap-2 rounded-lg px-1 py-1 text-zinc-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shadow-sm">
            <PlaySquare className="h-4 w-4" />
          </span>
          <span className="hidden text-lg font-bold tracking-tight sm:inline">
            VideoTube
          </span>
        </Link>
      </div>

      <SearchForm key={urlQuery} initialQuery={urlQuery} />

      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <>
            <Link to={APP_ROUTES.STUDIO}>
              <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
                <Upload className="h-4 w-4" />
                Studio
              </Button>
            </Link>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label="Open account menu"
                aria-expanded={isMenuOpen}
                className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 transition-opacity hover:opacity-90"
              >
                <Avatar
                  src={user?.avatar}
                  name={user?.fullName || user?.username}
                  size="sm"
                />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl">
                  <div className="border-b border-zinc-800 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-zinc-100">
                      {user?.fullName || "Creator"}
                    </p>
                    <p className="truncate text-xs text-zinc-400">
                      @{user?.username}
                    </p>
                  </div>

                  <nav className="mt-1.5 space-y-0.5">
                    {user?.username && (
                      <Link
                        to={`/channel/${user.username}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                      >
                        <UserIcon className="h-4 w-4" />
                        Your Channel
                      </Link>
                    )}
                    <Link
                      to={APP_ROUTES.STUDIO}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      <Tv className="h-4 w-4" />
                      Creator Studio
                    </Link>
                    <Link
                      to={APP_ROUTES.SETTINGS}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </nav>

                  <div className="mt-1.5 border-t border-zinc-800 pt-1.5">
                    <button
                      type="button"
                      disabled={isLoggingOut}
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-400 transition-colors hover:bg-zinc-800 disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {isLoggingOut ? "Signing out..." : "Sign out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to={APP_ROUTES.LOGIN}>
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to={APP_ROUTES.REGISTER}>
              <Button variant="primary" size="sm">
                Sign up
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
