import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const LIKES_URL = API_ROUTES.LIKES;

export async function toggleVideoLike(videoId) {
  const response = await apiClient.post(`${LIKES_URL}/toggle/v/${videoId}`);
  return unwrapResponse(response);
}

export async function toggleCommentLike(commentId) {
  const response = await apiClient.post(`${LIKES_URL}/toggle/c/${commentId}`);
  return unwrapResponse(response);
}

export async function toggleTweetLike(tweetId) {
  const response = await apiClient.post(`${LIKES_URL}/toggle/t/${tweetId}`);
  return unwrapResponse(response);
}

export async function getLikedVideos() {
  const response = await apiClient.get(`${LIKES_URL}/videos`);
  return unwrapResponse(response);
}
