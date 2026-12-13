import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { User, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { BrandLogo } from "../ui/BrandLogo";
import { ThemeToggle } from "../ui/ThemeToggle";
import {
  ACCOUNT_NAV_ITEMS,
  CORE_NAV_ITEMS,
  LIBRARY_NAV_ITEMS,
} from "./navItems";

function DrawerLink({ to, label, icon: Icon, end, onClose }) {
  return (
    <NavLink
      to={to}
      end={Boolean(end)}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? "bg-[var(--accent-soft)] text-[var(--accent-text)]"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        }`
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

export function MobileNavDrawer({ isOpen, onClose }) {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs dark:bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)]">
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {CORE_NAV_ITEMS.map((item) => (
              <DrawerLink key={item.to} {...item} onClose={onClose} />
            ))}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Library
            </p>
            <div className="space-y-1">
              {LIBRARY_NAV_ITEMS.map((item) => (
                <DrawerLink key={item.to} {...item} onClose={onClose} />
              ))}
            </div>
          </div>

          {isAuthenticated && (
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Workspace
              </p>
              <div className="space-y-1">
                {user?.username && (
                  <DrawerLink
                    to={`/channel/${user.username}`}
                    label="My Channel"
                    icon={User}
                    onClose={onClose}
                  />
                )}
                {ACCOUNT_NAV_ITEMS.map((item) => (
                  <DrawerLink key={item.to} {...item} onClose={onClose} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            Appearance
          </span>
          <ThemeToggle showLabel />
        </div>
      </aside>
    </div>
  );
}
