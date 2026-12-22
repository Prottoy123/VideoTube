export function VideoCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]"
    >
      <div className="aspect-video w-full animate-pulse bg-[var(--bg-muted)]" />
      <div className="space-y-3 p-4">
        <div className="space-y-2">
          <div className="h-4 w-11/12 animate-pulse rounded-md bg-[var(--bg-muted)]" />
          <div className="h-4 w-2/3 animate-pulse rounded-md bg-[var(--bg-muted)]" />
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 animate-pulse rounded-full bg-[var(--bg-muted)]" />
            <div className="h-3 w-20 animate-pulse rounded-md bg-[var(--bg-muted)]" />
          </div>
          <div className="h-3 w-24 animate-pulse rounded-md bg-[var(--bg-muted)]" />
        </div>
      </div>
    </div>
  );
}
