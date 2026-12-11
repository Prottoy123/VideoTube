import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const TWEETS_URL = API_ROUTES.TWEETS;

export async function createTweet(content) {
  const response = await apiClient.post(TWEETS_URL, { content });
  return unwrapResponse(response);
}

export async function getUserTweets(userId) {
  const response = await apiClient.get(`${TWEETS_URL}/user/${userId}`);
  return unwrapResponse(response);
}

export async function updateTweet(tweetId, content) {
  const response = await apiClient.patch(`${TWEETS_URL}/${tweetId}`, {
    content,
  });
  return unwrapResponse(response);
}

export async function deleteTweet(tweetId) {
  const response = await apiClient.delete(`${TWEETS_URL}/${tweetId}`);
  return unwrapResponse(response);
}
