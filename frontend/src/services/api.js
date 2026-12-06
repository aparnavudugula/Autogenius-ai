import axios from "axios";

/**
 * Centralized API configuration.
 *
 * Base URL resolution order:
 *   1. VITE_API_URL env var (set it in Vercel project settings to override)
 *   2. Production build (no env var) -> deployed Render backend
 *   3. Development -> "" (empty) so requests hit the Vite dev proxy,
 *      which forwards /api to http://localhost:5000 (see vite.config.js)
 */
const PRODUCTION_API = "https://autogenius-ai.onrender.com";
const envUrl = import.meta.env.VITE_API_URL;

const rawBase =
  envUrl !== undefined && envUrl !== ""
    ? envUrl
    : import.meta.env.PROD
      ? PRODUCTION_API
      : "";

const baseURL = `${rawBase.replace(/\/+$/, "")}/api`;

const api = axios.create({
  baseURL,
  // Render free tier can sleep; give cold starts enough time to answer.
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Turn any axios/network error into a single user-friendly message.
 */
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (err?.code === "ECONNABORTED") {
    return "The server took too long to respond. It may be waking up — please try again in a moment.";
  }
  if (!err?.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }
  const { status, data } = err.response;
  if (data?.message) return data.message;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "Not found.";
  if (status >= 500) return "The server encountered an error. Please try again.";
  return fallback;
}

// Response interceptor: normalize errors and auto-clear invalid sessions.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isProfileCall = err?.config?.url?.includes("/auth/profile");
    if (err?.response?.status === 401 && !isProfileCall && localStorage.getItem("token")) {
      localStorage.removeItem("token");
    }
    return Promise.reject(err);
  }
);

export default api;

export const fmtPrice = (v) => {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
};

export const fuelUnit = (fuel) => (fuel === "Electric" ? "km/charge" : "km/l");
