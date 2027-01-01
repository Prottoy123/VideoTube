import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { updateVideo } from "../../api/video.api";
import { useToast } from "../../hooks/useToast";
import { UPLOAD_LIMITS } from "../../utils/constants";
import { getApiErrorMessage, validateImageFile } from "../../utils/validators";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { Textarea } from "../ui/Textarea";

const ACCEPTED_IMAGES = UPLOAD_LIMITS.ACCEPTED_IMAGE_TYPES.join(",");

function EditVideoForm({ video, onClose, onSuccess }) {
  const toast = useToast();

  const [title, setTitle] = useState(video.title || "");
  const [description, setDescription] = useState(video.description || "");
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const thumbnailInputRef = useRef(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    previewUrlRef.current = thumbnailPreview;
  }, [thumbnailPreview]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function handleThumbnailChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, thumbnail: fileError }));
      event.target.value = "";
      return;
    }

    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview);
    }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
    setFieldErrors((prev) => ({ ...prev, thumbnail: "" }));
  }

  function handleRevertThumbnail() {
    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview);
    }
    setThumbnailFile(null);
    setThumbnailPreview("");
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = "";
    }
    setFieldErrors((prev) => ({ ...prev, thumbnail: "" }));
  }

  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();
  const hasChanges =
    trimmedTitle !== (video.title || "") ||
    trimmedDescription !== (video.description || "") ||
    Boolean(thumbnailFile);

  function validateForm() {
    const errors = {};
    if (!trimmedTitle) {
      errors.title = "Title cannot be empty.";
    }
    if (!trimmedDescription) {
      errors.description = "Description cannot be empty.";
    }
    if (thumbnailFile) {
      const thumbErr = validateImageFile(thumbnailFile);
      if (thumbErr) errors.thumbnail = thumbErr;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) return;

    if (!hasChanges) {
      onClose?.();
      return;
    }

    const formData = new FormData();
    if (trimmedTitle !== (video.title || "")) {
      formData.append("title", trimmedTitle);
    }
    if (trimmedDescription !== (video.description || "")) {
      formData.append("description", trimmedDescription);
    }
    if (thumbnailFile) {
      formData.append("thumbnail", thumbnailFile);
    }

    setIsSaving(true);
    try {
      const updated = await updateVideo(video._id, formData);
      toast.success("Video details updated");
      onSuccess?.(updated);
      onClose?.();
    } catch (error) {
      const message = getApiErrorMessage(error, "Failed to update video.");
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  const displayedThumbnail = thumbnailPreview || video.thumbnail;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
        >
          {submitError}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="block text-sm font-medium text-[var(--text-primary)]">
            Thumbnail
          </span>
          {thumbnailFile && !isSaving && (
            <button
              type="button"
              onClick={handleRevertThumbnail}
              className="inline-flex cursor-pointer items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
              Revert change
            </button>
          )}
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
          {displayedThumbnail ? (
            <div className="relative aspect-video w-full">
              <img
                src={displayedThumbnail}
                alt={video.title}
                className="h-full w-full object-cover"
              />
              {!isSaving && (
                <button
                  type="button"
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="absolute right-2.5 bottom-2.5 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] shadow-xs hover:bg-[var(--bg-muted)]"
                >
                  Change thumbnail
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => thumbnailInputRef.current?.click()}
              className="flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
            >
              <ImagePlus className="h-5 w-5" />
              <span>Upload new thumbnail</span>
            </button>
          )}
        </div>

        <input
          ref={thumbnailInputRef}
          type="file"
          accept={ACCEPTED_IMAGES}
          onChange={handleThumbnailChange}
          className="hidden"
        />
        {fieldErrors.thumbnail && (
          <p className="text-xs text-rose-600 dark:text-rose-400">
            {fieldErrors.thumbnail}
          </p>
        )}
      </div>

      <Input
        label="Title"
        name="title"
        value={title}
        disabled={isSaving}
        error={fieldErrors.title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (fieldErrors.title) {
            setFieldErrors((prev) => ({ ...prev, title: "" }));
          }
        }}
      />

      <Textarea
        label="Description"
        name="description"
        rows={4}
        value={description}
        disabled={isSaving}
        error={fieldErrors.description}
        onChange={(event) => {
          setDescription(event.target.value);
          if (fieldErrors.description) {
            setFieldErrors((prev) => ({ ...prev, description: "" }));
          }
        }}
      />

      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={isSaving}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSaving}
          disabled={!hasChanges}
        >
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

export function EditVideoModal({ video, onClose, onSuccess }) {
  return (
    <Modal
      isOpen={Boolean(video)}
      onClose={onClose}
      title="Edit video details"
      size="lg"
    >
      {video && (
        <EditVideoForm
          key={video._id}
          video={video}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}

