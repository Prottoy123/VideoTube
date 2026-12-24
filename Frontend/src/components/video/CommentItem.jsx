import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, ThumbsUp, Trash2 } from "lucide-react";
import {
  formatCompactNumber,
  formatRelativeTime,
} from "../../utils/formatters";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Textarea";

export function CommentItem({
  comment,
  currentUserId,
  onToggleLike,
  onUpdate,
  onRequestDelete,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState(comment.content || "");
  const [editError, setEditError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingLike, setIsTogglingLike] = useState(false);

  const owner = comment.owner;
  const ownerId = typeof owner === "string" ? owner : owner?._id;
  const isOwner = Boolean(currentUserId && ownerId && currentUserId === ownerId);
  const ownerName = owner?.fullName || owner?.username || "User";
  const channelPath = owner?.username ? `/channel/${owner.username}` : null;
  const wasEdited =
    comment.updatedAt &&
    comment.createdAt &&
    new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() >
      2000;

  async function handleLikeClick() {
    if (isTogglingLike) return;
    setIsTogglingLike(true);
    try {
      await onToggleLike(comment._id);
    } finally {
      setIsTogglingLike(false);
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    const trimmed = draftContent.trim();
    if (!trimmed) {
      setEditError("Comment cannot be empty.");
      return;
    }

    if (trimmed === comment.content) {
      setIsEditing(false);
      setEditError("");
      return;
    }

    setIsSaving(true);
    setEditError("");
    try {
      await onUpdate(comment._id, trimmed);
      setIsEditing(false);
    } catch (err) {
      setEditError(err?.message || "Could not update comment.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="flex gap-3.5 py-4 first:pt-1 last:pb-1">
      {channelPath ? (
        <Link to={channelPath} className="shrink-0">
          <Avatar src={owner?.avatar} name={ownerName} size="sm" />
        </Link>
      ) : (
        <Avatar src={owner?.avatar} name={ownerName} size="sm" />
      )}

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {channelPath ? (
              <Link
                to={channelPath}
                className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]"
              >
                {ownerName}
              </Link>
            ) : (
              <span className="font-semibold text-[var(--text-primary)]">
                {ownerName}
              </span>
            )}
            {owner?.username && (
              <span className="text-[var(--text-muted)]">@{owner.username}</span>
            )}
            {comment.createdAt && (
              <span className="text-[var(--text-muted)]">
                · {formatRelativeTime(comment.createdAt)}
              </span>
            )}
            {wasEdited && (
              <span className="text-[var(--text-muted)]">(edited)</span>
            )}
          </div>

          {isOwner && !isEditing && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDraftContent(comment.content || "");
                  setEditError("");
                  setIsEditing(true);
                }}
                aria-label="Edit comment"
                className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(comment)}
                aria-label="Delete comment"
                className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="space-y-2.5 pt-1">
            <Textarea
              rows={2}
              value={draftContent}
              error={editError}
              onChange={(event) => {
                setDraftContent(event.target.value);
                if (editError) setEditError("");
              }}
              placeholder="Update your comment..."
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={() => {
                  setIsEditing(false);
                  setEditError("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSaving}
              >
                Save
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)]">
            {comment.content}
          </p>
        )}

        {!isEditing && (
          <div className="pt-1">
            <button
              type="button"
              disabled={isTogglingLike}
              onClick={handleLikeClick}
              aria-pressed={Boolean(comment.isLiked)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
                comment.isLiked
                  ? "border-transparent bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  : "border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ThumbsUp
                className={`h-3.5 w-3.5 ${comment.isLiked ? "fill-current" : ""}`}
              />
              <span>{formatCompactNumber(comment.likesCount || 0)}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
