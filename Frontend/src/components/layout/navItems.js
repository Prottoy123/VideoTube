import {
  Clapperboard,
  Clock,
  Compass,
  Heart,
  ListVideo,
  MessageSquareText,
  Settings,
  Users,
} from "lucide-react";
import { APP_ROUTES } from "../../utils/constants";

export const CORE_NAV_ITEMS = [
  { to: APP_ROUTES.HOME, label: "Discover", icon: Compass, end: true },
  { to: APP_ROUTES.SUBSCRIPTIONS, label: "Following", icon: Users },
  { to: APP_ROUTES.TWEETS, label: "Community", icon: MessageSquareText },
];

export const LIBRARY_NAV_ITEMS = [
  { to: APP_ROUTES.PLAYLISTS, label: "Playlists", icon: ListVideo },
  { to: APP_ROUTES.HISTORY, label: "Watch History", icon: Clock },
  { to: APP_ROUTES.LIKED_VIDEOS, label: "Liked Videos", icon: Heart },
];

export const PRIMARY_NAV_ITEMS = [...CORE_NAV_ITEMS, ...LIBRARY_NAV_ITEMS];

export const ACCOUNT_NAV_ITEMS = [
  { to: APP_ROUTES.STUDIO, label: "Creator Studio", icon: Clapperboard },
  { to: APP_ROUTES.SETTINGS, label: "Settings", icon: Settings },
];
