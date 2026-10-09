import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
  withCredentials: true,
});

export const login = (email, password) => api.post("/api/auth/login", { email, password }).then((r) => r.data);
export const me = () => api.get("/api/auth/me").then((r) => r.data);
export const myRequests = () => api.get("/api/leave").then((r) => r.data);
export const pendingForMe = () => api.get("/api/leave/pending").then((r) => r.data);
export const decide = (id, decision, note) =>
  api.put(`/api/leave/${id}/approve`, { decision, note }).then((r) => r.data);
export const createRequest = (form) => api.post("/api/leave", form).then((r) => r.data);
