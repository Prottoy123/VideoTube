import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowDownUp, Film, Plus, SearchX, X } from "lucide-react";
import { getAllVideos } from "../api/video.api";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { VideoCard, VideoCardSkeleton } from "../components/video";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  APP_ROUTES,
  DEFAULT_PAGINATION,
  VIDEO_SORT_OPTIONS,
} from "../utils/constants";
import { getApiErrorMessage } from "../utils/validators";

const SKELETON_COUNT = 8;

function resolveSortOption(sortBy, sortType) {
  return (
    VIDEO_SORT_OPTIONS.find(
      (option) => option.sortBy === sortBy && option.sortType === sortType
    ) || VIDEO_SORT_OPTIONS[0]
  );
}

function Home() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = (searchParams.get("q") || "").trim();
  const activeSort = resolveSortOption(
    searchParams.get("sortBy"),
    searchParams.get("sortType")
  );
  const { sortBy, sortType } = activeSort;

  const [reloadKey, setReloadKey] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const requestKey = `${query}|${sortBy}|${sortType}|${reloadKey}`;
  const [feed, setFeed] = useState({
    resolvedKey: "",
    docs: [],
    page: 1,
    totalDocs: 0,
    hasNextPage: false,
    error: "",
  });

  const isInitialLoading = feed.resolvedKey !== requestKey;

  useEffect(() => {
    let ignore = false;

    async function fetchInitialVideos() {
      try {
        const data = await getAllVideos({
          page: 1,
          limit: DEFAULT_PAGINATION.limit,
          ...(query ? { query } : {}),
          sortBy,
          sortType,
        });

        if (ignore) return;

        setFeed({
          resolvedKey: requestKey,
          docs: Array.isArray(data?.docs) ? data.docs : [],
          page: Number(data?.page) || 1,
          totalDocs: Number(data?.totalDocs) || 0,
          hasNextPage: Boolean(data?.hasNextPage),
          error: "",
        });
      } catch (err) {
        if (ignore) return;

        setFeed({
          resolvedKey: requestKey,
          docs: [],
          page: 1,
          totalDocs: 0,
          hasNextPage: false,
          error: getApiErrorMessage(err, "Could not load videos right now."),
        });
      }
    }

    fetchInitialVideos();

    return () => {
      ignore = true;
    };
  }, [query, sortBy, sortType, requestKey]);

  function handleSortChange(option) {
    const nextParams = new URLSearchParams(searchParams);
    if (
      option.sortBy === VIDEO_SORT_OPTIONS[0].sortBy &&
      option.sortType === VIDEO_SORT_OPTIONS[0].sortType
    ) {
      nextParams.delete("sortBy");
      nextParams.delete("sortType");
    } else {
      nextParams.set("sortBy", option.sortBy);
      nextParams.set("sortType", option.sortType);
    }
    setSearchParams(nextParams);
  }

  function handleClearSearch() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("q");
    setSearchParams(nextParams);
  }

  async function handleLoadMore() {
    if (isLoadingMore || isInitialLoading || !feed.hasNextPage) return;

    const activeKey = requestKey;
    const nextPage = feed.page + 1;
    setIsLoadingMore(true);

    try {
      const data = await getAllVideos({
        page: nextPage,
        limit: DEFAULT_PAGINATION.limit,
        ...(query ? { query } : {}),
        sortBy,
        sortType,
      });

      const incomingDocs = Array.isArray(data?.docs) ? data.docs : [];
      setFeed((prev) => {
        if (prev.resolvedKey !== activeKey) return prev;
        const seenIds = new Set(prev.docs.map((item) => item._id));
        const uniqueIncoming = incomingDocs.filter(
          (item) => item?._id && !seenIds.has(item._id)
        );
        return {
          ...prev,
          docs: [...prev.docs, ...uniqueIncoming],
          page: Number(data?.page) || nextPage,
          totalDocs: Number(data?.totalDocs) || prev.totalDocs,
          hasNextPage: Boolean(data?.hasNextPage),
        };
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load more videos."));
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {query ? `Results for "${query}"` : "Discover"}
            </h1>
            {!isInitialLoading && !feed.error && (
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                {feed.totalDocs} {feed.totalDocs === 1 ? "video" : "videos"}
              </span>
            )}
            {query && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3 w-3" />
                Clear search
              </button>
            )}
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            {query
              ? "Showing published videos matching your search."
              : "Watch fresh uploads and curated stories from creators."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 hidden items-center gap-1 text-xs font-medium text-[var(--text-muted)] sm:inline-flex">
            <ArrowDownUp className="h-3.5 w-3.5" />
            Sort
          </span>
          <div
            role="group"
            aria-label="Sort videos"
            className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-2xs"
          >
            {VIDEO_SORT_OPTIONS.map((option) => {
              const isSelected =
                option.sortBy === activeSort.sortBy &&
                option.sortType === activeSort.sortType;

              return (
                <button
                  key={`${option.sortBy}-${option.sortType}`}
                  type="button"
                  onClick={() => handleSortChange(option)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-[var(--accent)] text-white shadow-2xs"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {isInitialLoading ? (
        <section
          aria-label="Loading videos"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <VideoCardSkeleton key={index} />
          ))}
        </section>
      ) : feed.error ? (
        <ErrorState
          title="Unable to load videos"
          message={feed.error}
          onRetry={() => setReloadKey((prev) => prev + 1)}
        />
      ) : feed.docs.length === 0 ? (
        query ? (
          <EmptyState
            icon={SearchX}
            title="No matching videos"
            description={`No published videos matched "${query}". Try a different keyword or clear the search filter.`}
            action={
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full"
                onClick={handleClearSearch}
              >
                Clear search
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Film}
            title="No videos published yet"
            description="When creators publish videos, they will appear here ready to watch."
            action={
              isAuthenticated ? (
                <Link to={APP_ROUTES.STUDIO}>
                  <Button variant="primary" size="sm" className="rounded-full">
                    <Plus className="h-4 w-4" />
                    Upload first video
                  </Button>
                </Link>
              ) : (
                <Link to={APP_ROUTES.REGISTER}>
                  <Button variant="primary" size="sm" className="rounded-full">
                    Create account to upload
                  </Button>
                </Link>
              )
            }
          />
        )
      ) : (
        <>
          <section
            aria-label="Video feed"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {feed.docs.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </section>

          {feed.hasNextPage && (
            <div className="flex flex-col items-center gap-2 pt-4">
              <p className="text-xs text-[var(--text-muted)]">
                Showing {feed.docs.length} of {feed.totalDocs} videos
              </p>
              <Button
                variant="secondary"
                size="md"
                className="rounded-full"
                isLoading={isLoadingMore}
                onClick={handleLoadMore}
              >
                {isLoadingMore ? "Loading..." : "Load more videos"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
