import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const COMMENTS_URL = API_ROUTES.COMMENTS;

export async function getVideoComments(videoId, params = {}) {
  const response = await apiClient.get(`${COMMENTS_URL}/${videoId}`, {
    params,
  });
  return unwrapResponse(response);
}

export async function addComment(videoId, content) {
  const response = await apiClient.post(`${COMMENTS_URL}/${videoId}`, {
    content,
  });
  return unwrapResponse(response);
}

export async function updateComment(commentId, content) {
  const response = await apiClient.patch(`${COMMENTS_URL}/c/${commentId}`, {
    content,
  });
  return unwrapResponse(response);
}

export async function deleteComment(commentId) {
  const response = await apiClient.delete(`${COMMENTS_URL}/c/${commentId}`);
  return unwrapResponse(response);
}
