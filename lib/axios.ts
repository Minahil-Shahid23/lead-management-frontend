import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

// Double-submit CSRF: mirror the non-httpOnly csrf_token cookie into a header
// on every state-changing request. SameSite=Lax cookies + credentials:true mean
// the browser attaches the session cookies automatically.
api.interceptors.request.use((config) => {
  const method = (config.method ?? "get").toLowerCase();
  if (["get", "head", "options"].includes(method)) return config;
  const csrf = getCookie("csrf_token");
  if (csrf) config.headers["x-csrf-token"] = csrf;
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: () => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
}

// Public routes that must render for unauthenticated users. A failed session
// restore on these pages must NOT hard-redirect to /login (the axios interceptor
// would otherwise bounce users off /accept-invite and /setup before they can
// even use them). Kept in sync with the public list in proxy.ts.
const PUBLIC_PATHS = [
  "/login",
  "/verify-otp",
  "/setup",
  "/accept-invite",
  "/invite",
  "/forgot-password",
  "/reset-password",
  "/verify-reset",
  "/public-form",
];

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (PUBLIC_PATHS.some((path) => window.location.pathname.startsWith(path))) {
    return;
  }
  window.location.href = "/login";
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/logout")
    ) {
      if (isRefreshing) {
        return new Promise<void>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // The refresh token lives in an httpOnly cookie scoped to /api/v1/auth,
        // so this request carries it automatically — nothing to read client-side.
        await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        );
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        const { useAuthStore } = await import("@/store/auth-store");
        useAuthStore.getState().clearAuth();
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
