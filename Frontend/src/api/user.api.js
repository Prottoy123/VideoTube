import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const USERS_URL = API_ROUTES.USERS;

/**
 * Register a new user account (`multipart/form-data` with `avatar` and optional `coverImage`).
 */
export async function registerUser(formData) {
  const response = await apiClient.post(`${USERS_URL}/register`, formData);
  return unwrapResponse(response);
}

/**
 * Login using email or username plus password.
 */
export async function loginUser({ identifier, email, username, password }) {
  const payload = { password };
  if (identifier) {
    const trimmed = identifier.trim();
    if (trimmed.includes("@")) {
      payload.email = trimmed;
    } else {
      payload.username = trimmed;
    }
  } else {
    if (email) payload.email = email;
    if (username) payload.username = username;
  }

  const response = await apiClient.post(`${USERS_URL}/login`, payload);
  return unwrapResponse(response);
}

export async function logoutUser() {
  const response = await apiClient.post(`${USERS_URL}/logout`);
  return unwrapResponse(response);
}

export async function refreshAccessToken() {
  const response = await apiClient.post(`${USERS_URL}/refresh-token`);
  return unwrapResponse(response);
}

export async function getCurrentUser() {
  const response = await apiClient.get(`${USERS_URL}/current-user`);
  return unwrapResponse(response);
}

export async function changePassword({ oldPassword, newPassword, confPassword }) {
  const response = await apiClient.post(`${USERS_URL}/change-password`, {
    oldPassword,
    newPassword,
    confPassword,
  });
  return unwrapResponse(response);
}

export async function updateAccountDetails({ fullName, email }) {
  const response = await apiClient.patch(`${USERS_URL}/update-account`, {
    fullName,
    email,
  });
  return unwrapResponse(response);
}

export async function updateUserAvatar(formData) {
  const response = await apiClient.patch(`${USERS_URL}/avatar`, formData);
  return unwrapResponse(response);
}

export async function updateUserCoverImage(formData) {
  const response = await apiClient.patch(`${USERS_URL}/cover-image`, formData);
  return unwrapResponse(response);
}

export async function getUserChannelProfile(username) {
  const response = await apiClient.get(
    `${USERS_URL}/c/${encodeURIComponent(username)}`
  );
  return unwrapResponse(response);
}

export async function getWatchHistory() {
  const response = await apiClient.get(`${USERS_URL}/history`);
  return unwrapResponse(response);
}
