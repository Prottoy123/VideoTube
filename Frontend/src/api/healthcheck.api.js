import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

export async function checkHealth() {
  const response = await apiClient.get(API_ROUTES.HEALTHCHECK);
  return unwrapResponse(response);
}
