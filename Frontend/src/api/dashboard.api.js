import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const DASHBOARD_URL = API_ROUTES.DASHBOARD;

export async function getChannelStats() {
  const response = await apiClient.get(`${DASHBOARD_URL}/stats`);
  return unwrapResponse(response);
}

export async function getChannelVideos(params = {}) {
  const response = await apiClient.get(`${DASHBOARD_URL}/videos`, { params });
  return unwrapResponse(response);
}
