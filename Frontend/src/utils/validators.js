import { UPLOAD_LIMITS } from "./constants";

/**
 * Extract a user-facing error message from an Axios/API error.
 */
export function getApiErrorMessage(
  error,
  fallback = "Something went wrong. Please try again."
) {
  if (!error) return fallback;
  const apiMessage = error?.response?.data?.message;
  if (typeof apiMessage === "string" && apiMessage.trim()) {
    return apiMessage.trim();
  }
  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
}

export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidUsername(username) {
  if (typeof username !== "string") return false;
  return /^[a-zA-Z0-9_]{3,30}$/.test(username.trim());
}

function validateFile(file, allowedTypes, maxMB, label) {
  if (!file) {
    return `${label} file is required.`;
  }
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return `Unsupported ${label.toLowerCase()} format.`;
  }
  const maxBytes = maxMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `${label} must be smaller than ${maxMB} MB.`;
  }
  return null;
}

export function validateImageFile(file, maxMB = UPLOAD_LIMITS.MAX_IMAGE_MB) {
  return validateFile(file, UPLOAD_LIMITS.ACCEPTED_IMAGE_TYPES, maxMB, "Image");
}

export function validateVideoFile(file, maxMB = UPLOAD_LIMITS.MAX_VIDEO_MB) {
  return validateFile(file, UPLOAD_LIMITS.ACCEPTED_VIDEO_TYPES, maxMB, "Video");
}
