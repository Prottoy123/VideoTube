import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Download,
  Film,
  Lock,
  Share2,
  ThumbsUp,
} from "lucide-react";
import { toggleVideoLike } from "../api/like.api";
import { toggleSubscription } from "../api/subscription.api";
import {
  getAllVideos,
  getVideoById,
  getVideoDownloadUrl,
} from "../api/video.api";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { CommentSection } from "../components/video";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { APP_ROUTES } from "../utils/constants";
import { downloadVideoFromEndpoint } from "../utils/download";
import {
  formatCompactNumber,
  formatDate,
  formatDuration,
  formatRelativeTime,
} from "../utils/formatters";
import { getApiErrorMessage } from "../utils/validators";

function WatchSkeleton() {
  return (
    <div
      aria-label="Loading video"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div className="space-y-5 lg:col-span-8">
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-[var(--bg-muted)]" />
        <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="h-6 w-3/4 animate-pulse rounded-lg bg-[var(--bg-muted)]" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-[var(--bg-muted)]" />
              <div className="space-y-2">
                <div className="h-3.5 w-28 animate-pulse rounded bg-[var(--bg-muted)]" />
                <div className="h-3 w-20 animate-pulse rounded bg-[var(--bg-muted)]" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-24 animate-pulse rounded-full bg-[var(--bg-muted)]" />
              <div className="h-9 w-20 animate-pulse rounded-full bg-[var(--bg-muted)]" />
            </div>
          </div>
          <div className="h-20 w-full animate-pulse rounded-xl bg-[var(--bg-muted)]" />
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] lg:col-span-4">
        <div className="h-4 w-24 animate-pulse rounded bg-[var(--bg-muted)]" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex gap-3">
            <div className="aspect-video w-36 shrink-0 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-3.5 w-full animate-pulse rounded bg-[var(--bg-muted)]" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--bg-muted)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RelatedVideoItem({ video }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const ownerName =
    video.owner?.fullName || video.owner?.username || "Creator";

  return (
    <Link
      to={`/watch/${video._id}`}
      className="group flex gap-3 rounded-xl p-1.5 transition-colors hover:bg-[var(--bg-muted)]"
    >
      <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-muted)]">
        {video.thumbnail && !thumbFailed ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            onError={() => setThumbFailed(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
            <Film className="h-5 w-5" />
          </div>
        )}
        {video.duration !== undefined && video.duration !== null && (
          <span className="absolute right-1.5 bottom-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
            {formatDuration(video.duration)}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="line-clamp-2 text-xs leading-snug font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
          {video.title}
        </h3>
        <p className="mt-1 truncate text-[11px] text-[var(--text-secondary)]">
          {ownerName}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
          {formatCompactNumber(video.views || 0)} views
          {video.createdAt ? ` · ${formatRelativeTime(video.createdAt)}` : ""}
        </p>
      </div>
    </Link>
  );
}

function Watch() {
  const { videoId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [reloadKey, setReloadKey] = useState(0);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [isTogglingSub, setIsTogglingSub] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const requestKey = `${videoId}|${reloadKey}`;
  const [state, setState] = useState({
    resolvedKey: "",
    video: null,
    relatedVideos: [],
    error: "",
  });

  const isLoading = state.resolvedKey !== requestKey;

  useEffect(() => {
    let ignore = false;

    async function loadWatchData() {
      const [videoRes, relatedRes] = await Promise.allSettled([
        getVideoById(videoId),
        getAllVideos({ page: 1, limit: 8, sortBy: "createdAt", sortType: "desc" }),
      ]);

      if (ignore) return;

      if (videoRes.status === "rejected") {
        setState({
          resolvedKey: requestKey,
          video: null,
          relatedVideos: [],
          error: getApiErrorMessage(
            videoRes.reason,
            "Could not load this video."
          ),
        });
        return;
      }

      const relatedDocs =
        relatedRes.status === "fulfilled" && Array.isArray(relatedRes.value?.docs)
          ? relatedRes.value.docs.filter((item) => item?._id !== videoId)
          : [];

      setState({
        resolvedKey: requestKey,
        video: videoRes.value || null,
        relatedVideos: relatedDocs,
        error: "",
      });
    }

    loadWatchData();

    return () => {
      ignore = true;
    };
  }, [videoId, requestKey]);

  const video = state.video;
  const owner = video?.owner;
  const ownerName = owner?.fullName || owner?.username || "Creator";
  const isOwnVideo = Boolean(user?._id && owner?._id && user._id === owner._id);

  const descriptionText = video?.description || "";
  const isLongDescription =
    descriptionText.length > 180 || descriptionText.split("\n").length > 3;

  async function handleToggleLike() {
    if (!video?._id || isTogglingLike) return;
    if (!isAuthenticated) {
      toast.info("Please sign in to like videos.");
      return;
    }

    const wasLiked = Boolean(video.isLiked);
    const prevLikes = Number(video.likesCount) || 0;

    setIsTogglingLike(true);
    setState((prev) => ({
      ...prev,
      video: prev.video
        ? {
            ...prev.video,
            isLiked: !wasLiked,
            likesCount: Math.max(0, prevLikes + (wasLiked ? -1 : 1)),
          }
        : null,
    }));

    try {
      const result = await toggleVideoLike(video._id);
      if (typeof result?.isLiked === "boolean") {
        setState((prev) => ({
          ...prev,
          video: prev.video
            ? {
                ...prev.video,
                isLiked: result.isLiked,
                likesCount: Math.max(
                  0,
                  prevLikes +
                    (result.isLiked === wasLiked
                      ? 0
                      : result.isLiked
                        ? 1
                        : -1)
                ),
              }
            : null,
        }));
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        video: prev.video
          ? { ...prev.video, isLiked: wasLiked, likesCount: prevLikes }
          : null,
      }));
      toast.error(getApiErrorMessage(err, "Could not update like."));
    } finally {
      setIsTogglingLike(false);
    }
  }

  async function handleToggleSubscription() {
    if (!owner?._id || isTogglingSub) return;
    if (!isAuthenticated) {
      toast.info("Please sign in to subscribe to channels.");
      return;
    }
    if (isOwnVideo) return;

    const wasSubscribed = Boolean(owner.isSubscribed);
    const prevCount = Number(owner.subscribersCount) || 0;

    setIsTogglingSub(true);
    setState((prev) => ({
      ...prev,
      video: prev.video
        ? {
            ...prev.video,
            owner: {
              ...prev.video.owner,
              isSubscribed: !wasSubscribed,
              subscribersCount: Math.max(
                0,
                prevCount + (wasSubscribed ? -1 : 1)
              ),
            },
          }
        : null,
    }));

    try {
      const result = await toggleSubscription(owner._id);
      const finalSubscribed =
        typeof result?.isSubscribed === "boolean"
          ? result.isSubscribed
          : !wasSubscribed;

      setState((prev) => ({
        ...prev,
        video: prev.video
          ? {
              ...prev.video,
              owner: {
                ...prev.video.owner,
                isSubscribed: finalSubscribed,
                subscribersCount: Math.max(
                  0,
                  prevCount +
                    (finalSubscribed === wasSubscribed
                      ? 0
                      : finalSubscribed
                        ? 1
                        : -1)
                ),
              },
            }
          : null,
      }));
      toast.success(
        finalSubscribed
          ? `Subscribed to ${ownerName}`
          : `Unsubscribed from ${ownerName}`
      );
    } catch (err) {
      setState((prev) => ({
        ...prev,
        video: prev.video
          ? {
              ...prev.video,
              owner: {
                ...prev.video.owner,
                isSubscribed: wasSubscribed,
                subscribersCount: prevCount,
              },
            }
          : null,
      }));
      toast.error(getApiErrorMessage(err, "Could not update subscription."));
    } finally {
      setIsTogglingSub(false);
    }
  }

  async function handleCopyShareLink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setIsCopied(true);
        toast.success("Video link copied to clipboard");
        setTimeout(() => setIsCopied(false), 2000);
      } else {
        toast.info(window.location.href);
      }
    } catch {
      toast.error("Could not copy link automatically");
    }
  }

  async function handleDownloadVideo() {
    if (!video?._id || !video?.videoFile || isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadVideoFromEndpoint(
        getVideoDownloadUrl(video._id),
        video.title
      );
      toast.success("Download started");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not download this video."));
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Link
          to={APP_ROUTES.HOME}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Discover
        </Link>
      </div>

      {isLoading ? (
        <WatchSkeleton />
      ) : state.error || !video ? (
        <ErrorState
          title="Video unavailable"
          message={state.error || "This video could not be found."}
          onRetry={() => setReloadKey((prev) => prev + 1)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black shadow-[var(--shadow-elevated)]">
              <video
                key={video._id}
                src={video.videoFile}
                poster={video.thumbnail}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full bg-black object-contain"
              />
            </div>

            <section className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {video.isPublished === false && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                      <Lock className="h-3 w-3" />
                      Private
                    </span>
                  )}
                </div>
                <h1 className="text-xl leading-snug font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  {video.title}
                </h1>
              </div>

              <div className="flex flex-col gap-4 border-y border-[var(--border-subtle)] py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3.5">
                  {owner?.username ? (
                    <Link
                      to={`/channel/${owner.username}`}
                      className="flex items-center gap-3"
                    >
                      <Avatar src={owner.avatar} name={ownerName} size="md" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]">
                          {ownerName}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {formatCompactNumber(owner.subscribersCount || 0)}{" "}
                          {owner.subscribersCount === 1
                            ? "subscriber"
                            : "subscribers"}
                        </p>
                      </div>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Avatar src={owner?.avatar} name={ownerName} size="md" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {ownerName}
                        </p>
                      </div>
                    </div>
                  )}

                  {isOwnVideo ? (
                    <Link to={APP_ROUTES.STUDIO}>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="rounded-full"
                      >
                        <Clapperboard className="h-3.5 w-3.5" />
                        Manage in Studio
                      </Button>
                    </Link>
                  ) : (
                    owner?._id && (
                      <Button
                        variant={owner.isSubscribed ? "secondary" : "primary"}
                        size="sm"
                        className="rounded-full"
                        isLoading={isTogglingSub}
                        onClick={handleToggleSubscription}
                      >
                        {owner.isSubscribed ? (
                          <>
                            <BellOff className="h-3.5 w-3.5" />
                            Subscribed
                          </>
                        ) : (
                          <>
                            <Bell className="h-3.5 w-3.5" />
                            Subscribe
                          </>
                        )}
                      </Button>
                    )
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isTogglingLike}
                    onClick={handleToggleLike}
                    aria-pressed={Boolean(video.isLiked)}
                    className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors disabled:opacity-60 ${
                      video.isLiked
                        ? "border-transparent bg-[var(--accent-soft)] text-[var(--accent-text)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    }`}
                  >
                    <ThumbsUp
                      className={`h-4 w-4 ${video.isLiked ? "fill-current" : ""}`}
                    />
                    <span>{formatCompactNumber(video.likesCount || 0)}</span>
                  </button>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-9 rounded-full"
                    isLoading={isDownloading}
                    disabled={!video.videoFile}
                    onClick={handleDownloadVideo}
                  >
                    {!isDownloading && <Download className="h-4 w-4" />}
                    {isDownloading ? "Preparing..." : "Download"}
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-9 rounded-full"
                    onClick={handleCopyShareLink}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        Share
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-surface-2)] p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                  <span>
                    {formatCompactNumber(video.views || 0)}{" "}
                    {video.views === 1 ? "view" : "views"}
                  </span>
                  {video.createdAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Published {formatDate(video.createdAt)}</span>
                    </>
                  )}
                  {video.duration !== undefined && video.duration !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Duration {formatDuration(video.duration)}</span>
                    </>
                  )}
                </div>

                {descriptionText && (
                  <>
                    <p
                      className={`text-sm leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)] ${
                        isLongDescription && !isDescExpanded
                          ? "line-clamp-3"
                          : ""
                      }`}
                    >
                      {descriptionText}
                    </p>
                    {isLongDescription && (
                      <button
                        type="button"
                        onClick={() => setIsDescExpanded((prev) => !prev)}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:opacity-80"
                      >
                        {isDescExpanded ? (
                          <>
                            Show less
                            <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            Show more
                            <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>
            </section>

            <CommentSection key={video._id} videoId={video._id} />
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-22 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
              <h2 className="mb-3 px-1.5 text-sm font-semibold text-[var(--text-primary)]">
                Up next
              </h2>

              {state.relatedVideos.length === 0 ? (
                <EmptyState
                  icon={Film}
                  title="No other videos yet"
                  description="More published videos will appear here once uploaded."
                  className="py-8"
                />
              ) : (
                <div className="space-y-2">
                  {state.relatedVideos.map((related) => (
                    <RelatedVideoItem key={related._id} video={related} />
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Watch;
