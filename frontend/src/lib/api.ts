import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL) : "";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // ignore token read failures
  }
  return config;
});

export default api;

