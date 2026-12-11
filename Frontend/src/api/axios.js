import axios from "axios";
import { API_BASE_URL, API_ROUTES } from "../utils/constants";

const AUTH_NO_REFRESH_PATHS = [
  `${API_ROUTES.USERS}/login`,
  `${API_ROUTES.USERS}/register`,
  `${API_ROUTES.USERS}/refresh-token`,
  `${API_ROUTES.USERS}/logout`,
];

// Separate client without interceptors so refresh calls never loop recursively
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Shared Axios instance pre-configured for cookie-based JWT auth with the Backend
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let refreshPromise = null;
let authFailureHandler = null;

/**
 * Register a callback invoked when token refresh fails after a 401 response.
 */
export function setAuthFailureHandler(handler) {
  authFailureHandler = typeof handler === "function" ? handler : null;
}

/**
 * Unwrap the Backend ApiResponse envelope (`{ statusCode, data, message, success }`).
 */
export function unwrapResponse(response) {
  return response?.data?.data ?? response?.data;
}

async function performTokenRefresh() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post(`${API_ROUTES.USERS}/refresh-token`)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const requestUrl = originalRequest?.url || "";

    const isRefreshExcluded = AUTH_NO_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshExcluded
    ) {
      originalRequest._retry = true;
      try {
        await performTokenRefresh();
        return apiClient(originalRequest);
      } catch (refreshError) {
        authFailureHandler?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
