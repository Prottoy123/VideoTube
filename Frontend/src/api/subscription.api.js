import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const SUBSCRIPTIONS_URL = API_ROUTES.SUBSCRIPTIONS;

export async function toggleSubscription(channelId) {
  const response = await apiClient.post(`${SUBSCRIPTIONS_URL}/c/${channelId}`);
  return unwrapResponse(response);
}

export async function getChannelSubscribers(channelId) {
  const response = await apiClient.get(`${SUBSCRIPTIONS_URL}/c/${channelId}`);
  return unwrapResponse(response);
}

export async function getSubscribedChannels(subscriberId) {
  const response = await apiClient.get(
    `${SUBSCRIPTIONS_URL}/u/${subscriberId}`
  );
  return unwrapResponse(response);
}
