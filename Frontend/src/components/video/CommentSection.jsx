import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import {
  addComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../../api/comment.api";
import { toggleCommentLike } from "../../api/like.api";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { APP_ROUTES } from "../../utils/constants";
import { getApiErrorMessage } from "../../utils/validators";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { Modal } from "../ui/Modal";
import { Spinner } from "../ui/Spinner";
import { Textarea } from "../ui/Textarea";
import { CommentItem } from "./CommentItem";

const COMMENTS_PAGE_LIMIT = 10;

export function CommentSection({ videoId }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const location = useLocation();

  const [reloadKey, setReloadKey] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [composerError, setComposerError] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const requestKey = `${videoId}|${reloadKey}`;
  const [state, setState] = useState({
    resolvedKey: "",
    docs: [],
    page: 1,
    totalDocs: 0,
    hasNextPage: false,
    error: "",
  });

  const isLoading = state.resolvedKey !== requestKey;

  useEffect(() => {
    let ignore = false;

    async function loadComments() {
      try {
        const data = await getVideoComments(videoId, {
          page: 1,
          limit: COMMENTS_PAGE_LIMIT,
        });
        if (ignore) return;
        setState({
          resolvedKey: requestKey,
          docs: Array.isArray(data?.docs) ? data.docs : [],
          page: Number(data?.page) || 1,
          totalDocs: Number(data?.totalDocs) || 0,
          hasNextPage: Boolean(data?.hasNextPage),
          error: "",
        });
      } catch (err) {
        if (ignore) return;
        setState({
          resolvedKey: requestKey,
          docs: [],
          page: 1,
          totalDocs: 0,
          hasNextPage: false,
          error: getApiErrorMessage(err, "Could not load comments."),
        });
      }
    }

    loadComments();

    return () => {
      ignore = true;
    };
  }, [videoId, requestKey]);

  async function handlePostComment(event) {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setComposerError("Please write a comment before posting.");
      return;
    }

    setIsPosting(true);
    setComposerError("");
    try {
      const created = await addComment(videoId, trimmed);
      const hydrated = {
        ...created,
        likesCount: 0,
        isLiked: false,
        owner: {
          _id: user?._id,
          fullName: user?.fullName,
          username: user?.username,
          avatar: user?.avatar,
        },
      };

      setState((prev) => ({
        ...prev,
        docs: [hydrated, ...prev.docs],
        totalDocs: prev.totalDocs + 1,
      }));
      setCommentText("");
      toast.success("Comment posted");
    } catch (err) {
      const message = getApiErrorMessage(err, "Failed to post comment.");
      setComposerError(message);
    } finally {
      setIsPosting(false);
    }
  }

  async function handleLoadMore() {
    if (isLoadingMore || isLoading || !state.hasNextPage) return;

    const activeKey = requestKey;
    const nextPage = state.page + 1;
    setIsLoadingMore(true);

    try {
      const data = await getVideoComments(videoId, {
        page: nextPage,
        limit: COMMENTS_PAGE_LIMIT,
      });
      const incomingDocs = Array.isArray(data?.docs) ? data.docs : [];
      setState((prev) => {
        if (prev.resolvedKey !== activeKey) return prev;
        const existingIds = new Set(prev.docs.map((item) => item._id));
        const uniqueIncoming = incomingDocs.filter(
          (item) => item?._id && !existingIds.has(item._id)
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
      toast.error(getApiErrorMessage(err, "Could not load more comments."));
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function handleUpdateComment(commentId, nextContent) {
    try {
      const updated = await updateComment(commentId, nextContent);
      setState((prev) => ({
        ...prev,
        docs: prev.docs.map((item) =>
          item._id === commentId
            ? {
                ...item,
                content: updated?.content ?? nextContent,
                updatedAt: updated?.updatedAt ?? new Date().toISOString(),
              }
            : item
        ),
      }));
      toast.success("Comment updated");
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not update comment.");
      toast.error(message);
      throw new Error(message);
    }
  }

  async function handleConfirmDelete() {
    if (!commentToDelete?._id || isDeleting) return;
    const targetId = commentToDelete._id;
    setIsDeleting(true);

    try {
      await deleteComment(targetId);
      setState((prev) => ({
        ...prev,
        docs: prev.docs.filter((item) => item._id !== targetId),
        totalDocs: Math.max(0, prev.totalDocs - 1),
      }));
      setCommentToDelete(null);
      toast.success("Comment deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete comment."));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleToggleCommentLike(commentId) {
    if (!isAuthenticated) {
      toast.info("Sign in to like comments.");
      return;
    }

    const target = state.docs.find((item) => item._id === commentId);
    if (!target) return;

    const wasLiked = Boolean(target.isLiked);
    const prevLikes = Number(target.likesCount) || 0;

    setState((prev) => ({
      ...prev,
      docs: prev.docs.map((item) =>
        item._id === commentId
          ? {
              ...item,
              isLiked: !wasLiked,
              likesCount: Math.max(0, prevLikes + (wasLiked ? -1 : 1)),
            }
          : item
      ),
    }));

    try {
      const result = await toggleCommentLike(commentId);
      if (typeof result?.isLiked === "boolean") {
        setState((prev) => ({
          ...prev,
          docs: prev.docs.map((item) =>
            item._id === commentId
              ? {
                  ...item,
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
              : item
          ),
        }));
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        docs: prev.docs.map((item) =>
          item._id === commentId
            ? { ...item, isLiked: wasLiked, likesCount: prevLikes }
            : item
        ),
      }));
      toast.error(getApiErrorMessage(err, "Could not update comment like."));
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[var(--accent-text)]" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Discussion
          </h2>
          {!isLoading && !state.error && (
            <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
              {state.totalDocs}
            </span>
          )}
        </div>
      </div>

      {isAuthenticated ? (
        <form onSubmit={handlePostComment} className="mb-6 flex gap-3.5">
          <div className="pt-0.5">
            <Avatar
              src={user?.avatar}
              name={user?.fullName || user?.username}
              size="sm"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2.5">
            <Textarea
              rows={2}
              value={commentText}
              error={composerError}
              placeholder="Add a thoughtful comment..."
              onChange={(event) => {
                setCommentText(event.target.value);
                if (composerError) setComposerError("");
              }}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="rounded-full"
                isLoading={isPosting}
                disabled={!commentText.trim()}
              >
                <Send className="h-3.5 w-3.5" />
                Post comment
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-[var(--text-secondary)]">
            Sign in to share your thoughts or like comments.
          </p>
          <Link to={APP_ROUTES.LOGIN} state={{ from: location }}>
            <Button variant="secondary" size="sm" className="rounded-full">
              Sign in
            </Button>
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner size="md" label="Loading comments..." />
        </div>
      ) : state.error ? (
        <ErrorState
          title="Could not load comments"
          message={state.error}
          onRetry={() => setReloadKey((prev) => prev + 1)}
        />
      ) : state.docs.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No comments yet"
          description="Be the first to start the conversation on this video."
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {state.docs.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              currentUserId={user?._id}
              onToggleLike={handleToggleCommentLike}
              onUpdate={handleUpdateComment}
              onRequestDelete={setCommentToDelete}
            />
          ))}
        </div>
      )}

      {state.hasNextPage && (
        <div className="mt-4 flex justify-center border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full"
            isLoading={isLoadingMore}
            onClick={handleLoadMore}
          >
            {isLoadingMore ? "Loading..." : "Load more comments"}
          </Button>
        </div>
      )}

      <Modal
        isOpen={Boolean(commentToDelete)}
        onClose={() => {
          if (!isDeleting) setCommentToDelete(null);
        }}
        title="Delete comment"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Are you sure you want to delete this comment? This action cannot be
            undone.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={isDeleting}
              onClick={() => setCommentToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
