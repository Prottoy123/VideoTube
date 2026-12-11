import { NavLink } from "react-router-dom";
import {
  Clapperboard,
  Clock,
  Heart,
  Home,
  ListVideo,
  MessageSquareText,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { APP_ROUTES } from "../../utils/constants";

function SidebarLink({ to, icon: Icon, label, collapsed, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === APP_ROUTES.HOME}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? "bg-zinc-800 text-white"
            : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
        } ${collapsed ? "lg:justify-center lg:px-2" : ""}`
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
    </NavLink>
  );
}

export function Sidebar({ isMobileOpen, onCloseMobile, isCollapsed }) {
  const { isAuthenticated, user } = useAuth();

  const mainItems = [
    { to: APP_ROUTES.HOME, label: "Home", icon: Home },
    { to: APP_ROUTES.SUBSCRIPTIONS, label: "Subscriptions", icon: Users },
    { to: APP_ROUTES.TWEETS, label: "Community", icon: MessageSquareText },
  ];

  const libraryItems = [
    { to: APP_ROUTES.HISTORY, label: "History", icon: Clock },
    { to: APP_ROUTES.LIKED_VIDEOS, label: "Liked Videos", icon: Heart },
    { to: APP_ROUTES.PLAYLISTS, label: "Playlists", icon: ListVideo },
  ];

  const studioItems = [
    { to: APP_ROUTES.STUDIO, label: "Creator Studio", icon: Clapperboard },
    { to: APP_ROUTES.SETTINGS, label: "Settings", icon: Settings },
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-full flex-col border-r border-zinc-800/80 bg-zinc-950 transition-all duration-200 lg:sticky lg:top-16 lg:z-20 lg:h-[calc(100vh-4rem)] ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "w-64 lg:w-[72px]" : "w-64"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-4 lg:hidden">
          <span className="text-base font-bold text-zinc-100">VideoTube</span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {mainItems.map((item) => (
              <SidebarLink
                key={item.to}
                {...item}
                collapsed={isCollapsed}
                onClick={onCloseMobile}
              />
            ))}
          </div>

          <div className="border-t border-zinc-800/80 pt-4">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                Library
              </p>
            )}
            <div className="space-y-1">
              {libraryItems.map((item) => (
                <SidebarLink
                  key={item.to}
                  {...item}
                  collapsed={isCollapsed}
                  onClick={onCloseMobile}
                />
              ))}
            </div>
          </div>

          {isAuthenticated && (
            <div className="border-t border-zinc-800/80 pt-4">
              {!isCollapsed && (
                <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                  Channel
                </p>
              )}
              <div className="space-y-1">
                {user?.username && (
                  <SidebarLink
                    to={`/channel/${user.username}`}
                    label="My Channel"
                    icon={Users}
                    collapsed={isCollapsed}
                    onClick={onCloseMobile}
                  />
                )}
                {studioItems.map((item) => (
                  <SidebarLink
                    key={item.to}
                    {...item}
                    collapsed={isCollapsed}
                    onClick={onCloseMobile}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
