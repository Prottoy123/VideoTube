/**
 * Sanitize a video title into a safe attachment name for download headers.
 */
export function sanitizeDownloadFilename(title, fallback = "videotube-video") {
  if (!title || typeof title !== "string") return fallback;
  const cleaned = title
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);

  return cleaned || fallback;
}

/**
 * Build a Cloudinary `fl_attachment` URL that triggers native browser download
 * with a clean filename and `Content-Disposition: attachment`.
 */
export function buildCloudinaryDownloadUrl(rawUrl, title) {
  if (!rawUrl || typeof rawUrl !== "string") return null;

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (!parsed.hostname.endsWith("cloudinary.com")) {
    return null;
  }

  if (parsed.protocol === "http:") {
    parsed.protocol = "https:";
  }

  const uploadMarker = "/upload/";
  const idx = parsed.pathname.indexOf(uploadMarker);
  if (idx === -1) return null;

  const afterUpload = parsed.pathname.slice(idx + uploadMarker.length);
  const safeName = sanitizeDownloadFilename(title);

  if (!afterUpload.includes("fl_attachment")) {
    parsed.pathname =
      parsed.pathname.slice(0, idx + uploadMarker.length) +
      `fl_attachment:${safeName}/` +
      afterUpload;
  }

  return parsed.toString();
}

function triggerAnchorDownload(href, downloadAttr, openInNewTab = false) {
  const link = document.createElement("a");
  link.href = href;
  if (downloadAttr !== undefined) {
    link.download = downloadAttr;
  }
  if (openInNewTab) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Trigger a browser file download from the Backend `/videos/download/:videoId` endpoint.
 * Performs a lightweight HEAD pre-check so 403/404/502 errors show as clean UI feedback
 * instead of navigating away from the player.
 */
export async function downloadVideoFromEndpoint(endpointUrl, title) {
  if (!endpointUrl || typeof endpointUrl !== "string") {
    throw new Error("Download endpoint is unavailable.");
  }

  const probe = await fetch(endpointUrl, {
    method: "HEAD",
    credentials: "include",
  });

  if (!probe.ok) {
    if (probe.status === 403) {
      throw new Error("You do not have permission to download this private video.");
    }
    if (probe.status === 404) {
      throw new Error("Video file not found.");
    }
    throw new Error(`Download failed with status ${probe.status}`);
  }

  const safeName = sanitizeDownloadFilename(title);
  triggerAnchorDownload(endpointUrl, `${safeName}.mp4`);
}

/**
 * Download a video file cleanly. Uses Cloudinary `fl_attachment` for instant
 * native streaming downloads, and falls back to Blob fetch for non-Cloudinary URLs.
 */
export async function downloadVideoFile(videoUrl, title) {
  if (!videoUrl || typeof videoUrl !== "string") {
    throw new Error("Video file URL is unavailable.");
  }

  const cloudinaryUrl = buildCloudinaryDownloadUrl(videoUrl, title);
  if (cloudinaryUrl) {
    triggerAnchorDownload(cloudinaryUrl, "");
    return;
  }

  const safeName = sanitizeDownloadFilename(title);

  try {
    const response = await fetch(videoUrl);
    if (!response.ok) {
      throw new Error(`Download failed with status ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(blobUrl, `${safeName}.mp4`);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch {
    triggerAnchorDownload(videoUrl, `${safeName}.mp4`, true);
  }
}
