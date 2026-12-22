import { useState } from "react";
import { Link } from "react-router-dom";
import { Film, Play } from "lucide-react";
import {
  formatCompactNumber,
  formatDuration,
  formatRelativeTime,
} from "../../utils/formatters";
import { Avatar } from "../ui/Avatar";

export function VideoCard({ video, showOwner = true, actionSlot = null }) {
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  if (!video?._id) return null;

  const watchPath = `/watch/${video._id}`;
  const owner = video.owner;
  const ownerName = owner?.fullName || owner?.username || "Creator";
  const channelPath = owner?.username ? `/channel/${owner.username}` : null;
  const showThumbnail = Boolean(video.thumbnail) && !thumbnailFailed;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]">
      <Link
        to={watchPath}
        className="relative block aspect-video w-full overflow-hidden bg-[var(--bg-muted)]"
      >
        {showThumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            onError={() => setThumbnailFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
            <Film className="h-9 w-9" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg backdrop-blur-xs">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>

        {video.duration !== undefined && video.duration !== null && (
          <span className="absolute right-2.5 bottom-2.5 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-medium tracking-wide text-white backdrop-blur-xs">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={watchPath}
            className="line-clamp-2 text-[15px] leading-snug font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]"
          >
            {video.title}
          </Link>
          {actionSlot && <div className="shrink-0">{actionSlot}</div>}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3 pt-1">
          {showOwner ? (
            channelPath ? (
              <Link
                to={channelPath}
                className="flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <Avatar src={owner?.avatar} name={ownerName} size="xs" />
                <span className="truncate">{ownerName}</span>
              </Link>
            ) : (
              <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <Avatar src={owner?.avatar} name={ownerName} size="xs" />
                <span className="truncate">{ownerName}</span>
              </div>
            )
          ) : (
            <span />
          )}

          <div className="flex shrink-0 items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <span>{formatCompactNumber(video.views || 0)} views</span>
            {video.createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>{formatRelativeTime(video.createdAt)}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
