import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ChevronDown,
  Clapperboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { APP_ROUTES } from "../../utils/constants";
import { Avatar } from "../ui/Avatar";
import { BrandLogo } from "../ui/BrandLogo";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import { CORE_NAV_ITEMS, LIBRARY_NAV_ITEMS } from "./navItems";

function SearchField({ initialQuery }) {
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
      className="relative flex w-full items-center transition-all sm:w-56 md:w-64 lg:focus-within:w-80"
    >
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
      <input
        type="search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search..."
        aria-label="Search videos"
        className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] pr-8 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={() => {
            setSearchTerm("");
            navigate(APP_ROUTES.HOME);
          }}
          aria-label="Clear search"
          className="absolute right-2 cursor-pointer rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}

export function Navbar({ onOpenMobileMenu }) {
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const libraryRef = useRef(null);
  const accountRef = useRef(null);

  const isLibraryRouteActive = LIBRARY_NAV_ITEMS.some((item) =>
    location.pathname.startsWith(item.to)
  );

  useEffect(() => {
    if (!isLibraryOpen && !isAccountOpen) return undefined;

    function handleClickOutside(event) {
      if (libraryRef.current && !libraryRef.current.contains(event.target)) {
        setIsLibraryOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsLibraryOpen(false);
        setIsAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isLibraryOpen, isAccountOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      setIsAccountOpen(false);
      toast.success("Signed out successfully");
      navigate(APP_ROUTES.HOME);
    } catch {
      toast.error("Failed to sign out cleanly");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3 lg:gap-5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="cursor-pointer rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <BrandLogo />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 border-l border-[var(--border-subtle)] pl-4 lg:flex"
          >
            {CORE_NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={Boolean(end)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            <div className="relative" ref={libraryRef}>
              <button
                type="button"
                onClick={() => setIsLibraryOpen((prev) => !prev)}
                aria-expanded={isLibraryOpen}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isLibraryRouteActive
                    ? "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>Library</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    isLibraryOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isLibraryOpen && (
                <div className="absolute left-0 mt-2 w-52 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-elevated)]">
                  {LIBRARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setIsLibraryOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2.5">
          <div className="hidden sm:block">
            <SearchField key={urlQuery} initialQuery={urlQuery} />
          </div>

          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <Link to={APP_ROUTES.STUDIO} className="hidden sm:inline-flex">
                <Button variant="secondary" size="sm" className="rounded-full">
                  <Plus className="h-4 w-4 text-[var(--accent-text)]" />
                  Studio
                </Button>
              </Link>

              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setIsAccountOpen((prev) => !prev)}
                  aria-label="Open account menu"
                  aria-expanded={isAccountOpen}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 pr-2.5 shadow-2xs transition-colors hover:border-[var(--border-strong)]"
                >
                  <Avatar
                    src={user?.avatar}
                    name={user?.fullName || user?.username}
                    size="sm"
                  />
                  <span className="hidden max-w-24 truncate text-xs font-medium text-[var(--text-primary)] xl:inline">
                    {user?.username}
                  </span>
                </button>

                {isAccountOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]">
                    <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {user?.fullName || "Creator"}
                      </p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        @{user?.username}
                      </p>
                    </div>

                    <nav className="mt-1.5 space-y-0.5">
                      {user?.username && (
                        <Link
                          to={`/channel/${user.username}`}
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                        >
                          <UserIcon className="h-4 w-4" />
                          Your Channel
                        </Link>
                      )}
                      <Link
                        to={APP_ROUTES.STUDIO}
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                      >
                        <Clapperboard className="h-4 w-4" />
                        Creator Studio
                      </Link>
                      <Link
                        to={APP_ROUTES.SETTINGS}
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                      >
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                    </nav>

                    <div className="mt-1.5 border-t border-[var(--border-subtle)] pt-1.5">
                      <button
                        type="button"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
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
                <Button variant="ghost" size="sm" className="rounded-full">
                  Sign in
                </Button>
              </Link>
              <Link to={APP_ROUTES.REGISTER} className="hidden sm:inline-flex">
                <Button variant="primary" size="sm" className="rounded-full">
                  Get started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] px-4 py-2 sm:hidden">
        <SearchField key={`mobile-${urlQuery}`} initialQuery={urlQuery} />
      </div>
    </header>
  );
}
