import apiClient, { unwrapResponse } from "./axios";
import { API_ROUTES } from "../utils/constants";

const PLAYLISTS_URL = API_ROUTES.PLAYLISTS;

export async function createPlaylist({ name, description }) {
  const response = await apiClient.post(PLAYLISTS_URL, { name, description });
  return unwrapResponse(response);
}

export async function getPlaylistById(playlistId) {
  const response = await apiClient.get(`${PLAYLISTS_URL}/${playlistId}`);
  return unwrapResponse(response);
}

export async function updatePlaylist(playlistId, { name, description }) {
  const response = await apiClient.patch(`${PLAYLISTS_URL}/${playlistId}`, {
    name,
    description,
  });
  return unwrapResponse(response);
}

export async function deletePlaylist(playlistId) {
  const response = await apiClient.delete(`${PLAYLISTS_URL}/${playlistId}`);
  return unwrapResponse(response);
}

export async function addVideoToPlaylist(videoId, playlistId) {
  const response = await apiClient.patch(
    `${PLAYLISTS_URL}/add/${videoId}/${playlistId}`
  );
  return unwrapResponse(response);
}

export async function removeVideoFromPlaylist(videoId, playlistId) {
  const response = await apiClient.patch(
    `${PLAYLISTS_URL}/remove/${videoId}/${playlistId}`
  );
  return unwrapResponse(response);
}

export async function getUserPlaylists(userId) {
  const response = await apiClient.get(`${PLAYLISTS_URL}/user/${userId}`);
  return unwrapResponse(response);
}
