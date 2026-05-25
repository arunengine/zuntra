import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const logoutUser = () => API.post("/auth/logout");
export const getMe = () => API.get("/auth/me");

// Pins
export const getPins = (page = 1, limit = 20, category = "all") =>
  API.get(`/pins?page=${page}&limit=${limit}&category=${category}`);
export const getPin = (id) => API.get(`/pins/${id}`);
export const createPin = (formData) =>
  API.post("/pins", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deletePin = (id) => API.delete(`/pins/${id}`);
export const toggleLikePin = (id) => API.put(`/pins/${id}/like`);
export const toggleSavePin = (id) => API.put(`/pins/${id}/save`);
export const searchPins = (q, category = "all", page = 1) =>
  API.get(`/pins/search?q=${q}&category=${category}&page=${page}`);

// Users
export const getUserProfile = (id) => API.get(`/users/${id}`);
export const updateProfile = (formData) =>
  API.put("/users/profile", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const toggleFollowUser = (id) => API.put(`/users/${id}/follow`);
export const getUserPins = (id, page = 1) => API.get(`/users/${id}/pins?page=${page}`);
export const getUserSavedPins = (id) => API.get(`/users/${id}/saved`);

// Comments
export const getComments = (pinId) => API.get(`/comments/${pinId}`);
export const addComment = (pinId, text) => API.post(`/comments/${pinId}`, { text });
export const deleteComment = (id) => API.delete(`/comments/${id}`);

export default API;
