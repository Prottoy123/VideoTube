export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "/api/v1";

export const API_ROUTES = {
  HEALTHCHECK: "/healthcheck",
  USERS: "/users",
  VIDEOS: "/videos",
  TWEETS: "/tweets",
  COMMENTS: "/comments",
  LIKES: "/likes",
  SUBSCRIPTIONS: "/subscriptions",
  PLAYLISTS: "/playlist",
  DASHBOARD: "/dashboard",
};

export const APP_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  WATCH: "/watch/:videoId",
  CHANNEL: "/channel/:username",
  SUBSCRIPTIONS: "/subscriptions",
  HISTORY: "/history",
  LIKED_VIDEOS: "/liked-videos",
  PLAYLISTS: "/playlists",
  PLAYLIST_DETAIL: "/playlists/:playlistId",
  TWEETS: "/tweets",
  STUDIO: "/studio",
  SETTINGS: "/settings",
};

export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 12,
};

export const VIDEO_SORT_OPTIONS = [
  { label: "Newest", sortBy: "createdAt", sortType: "desc" },
  { label: "Oldest", sortBy: "createdAt", sortType: "asc" },
  { label: "Most Viewed", sortBy: "views", sortType: "desc" },
  { label: "Longest", sortBy: "duration", sortType: "desc" },
  { label: "Title (A-Z)", sortBy: "title", sortType: "asc" },
];

export const UPLOAD_LIMITS = {
  MAX_IMAGE_MB: 5,
  MAX_VIDEO_MB: 100,
  ACCEPTED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  ACCEPTED_VIDEO_TYPES: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
};
