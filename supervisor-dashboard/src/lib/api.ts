import axios from "axios";
import { ErrorHandler, ApiError } from "../../../shared/utils/errorHandler";

// Backend NestJS routes: /auth, /users, etc. (NO /api prefix)
// If using Express/Prisma instead, change to: http://localhost:8000/api
const API_BASE_URL = "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Only access localStorage on client side
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = ErrorHandler.handle(error);

    // Only handle auth errors for specific endpoints
    // Don't redirect on profile endpoint - let AuthContext handle it
    const url = error?.config?.url || "";
    const isAuthEndpoint = url.includes("/auth/");

    // Don't redirect on dashboard/data endpoints - they might fail for other reasons (404, etc.)
    const isDashboardEndpoint =
      url.includes("/dashboard/") ||
      url.includes("/pumps") ||
      url.includes("/rewards") ||
      url.includes("/users") ||
      url.includes("/customers");

    // Only redirect on auth errors from non-data endpoints
    // Dashboard/data endpoints can fail for various reasons (404, network issues, etc.)
    // and shouldn't trigger logout/redirect
    if (
      ErrorHandler.isAuthError(apiError) &&
      !url.includes("/auth/profile") &&
      !isDashboardEndpoint &&
      !isAuthEndpoint
    ) {
      // Only redirect if we're not already on the login page
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        localStorage.removeItem("authToken");
        localStorage.removeItem("supervisorData");
        // Use a small delay to avoid race conditions
        setTimeout(() => {
          window.location.href = "/";
        }, 100);
      }
    }

    return Promise.reject(apiError);
  }
);
