import apiClient, { unwrapResponse } from "./axios";
import { API_BASE_URL, API_ROUTES } from "../utils/constants";

const VIDEOS_URL = API_ROUTES.VIDEOS;

export function getVideoDownloadUrl(videoId) {
  return `${API_BASE_URL}${VIDEOS_URL}/download/${encodeURIComponent(videoId)}`;
}

/**
 * Fetch paginated published videos (`{ docs, totalDocs, page, limit, totalPages, ... }`).
 */
export async function getAllVideos(params = {}) {
  const response = await apiClient.get(VIDEOS_URL, { params });
  return unwrapResponse(response);
}

/**
 * Publish a new video (`multipart/form-data`: `title`, `description`, `videoFile`, `thumbnail`).
 */
export async function publishVideo(formData, onUploadProgress, signal) {
  const response = await apiClient.post(VIDEOS_URL, formData, {
    onUploadProgress,
    signal,
  });
  return unwrapResponse(response);
}

export async function getVideoById(videoId) {
  const response = await apiClient.get(`${VIDEOS_URL}/${videoId}`);
  return unwrapResponse(response);
}

export async function updateVideo(videoId, payload) {
  const response = await apiClient.patch(`${VIDEOS_URL}/${videoId}`, payload);
  return unwrapResponse(response);
}

export async function deleteVideo(videoId) {
  const response = await apiClient.delete(`${VIDEOS_URL}/${videoId}`);
  return unwrapResponse(response);
}

export async function togglePublishStatus(videoId) {
  const response = await apiClient.patch(
    `${VIDEOS_URL}/toggle/publish/${videoId}`
  );
  return unwrapResponse(response);
}
