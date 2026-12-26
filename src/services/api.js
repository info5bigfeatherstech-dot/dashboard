import axios from "axios";

export const USER_ACCESS_TOKEN_KEY = "userAccessToken";
export const ADMIN_ACCESS_TOKEN_KEY = "adminAccessToken";
export const AUTH_CONTEXT_USER = "user";
export const AUTH_CONTEXT_ADMIN = "admin";

const REFRESH_BEFORE_EXPIRY_MS = 90 * 1000;

export const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

const proactiveRefreshTimers = {
  [AUTH_CONTEXT_USER]: null,
  [AUTH_CONTEXT_ADMIN]: null,
};

const refreshInFlight = {
  [AUTH_CONTEXT_USER]: null,
  [AUTH_CONTEXT_ADMIN]: null,
};

const refreshWaitQueues = {
  [AUTH_CONTEXT_USER]: [],
  [AUTH_CONTEXT_ADMIN]: [],
};

function isAdminApiPath(url) {
  const u = String(url || "").trim().toLowerCase();
  if (!u) return false;
  return (
    u.startsWith("/admin") ||
    u.includes("/admin/") ||
    u.startsWith("/staff") ||
    u.includes("/staff/") ||
    u.includes("/orders/admin/") ||
    u.includes("/checkout/admin/")
  );
}

function getAuthContext(config = {}) {
  if (config?.authContext) {
    return String(config.authContext).trim().toLowerCase() === AUTH_CONTEXT_ADMIN
      ? AUTH_CONTEXT_ADMIN
      : AUTH_CONTEXT_USER;
  }
  if (isAdminApiPath(config?.url)) {
    return AUTH_CONTEXT_ADMIN;
  }
  return AUTH_CONTEXT_USER;
}

function getTokenStorageKey(authContext) {
  return authContext === AUTH_CONTEXT_ADMIN
    ? ADMIN_ACCESS_TOKEN_KEY
    : USER_ACCESS_TOKEN_KEY;
}

function getPortalForAuthContext(authContext) {
  return authContext === AUTH_CONTEXT_ADMIN ? "admin-ecomm" : "ecomm";
}

function getLogoutEventName(authContext) {
  return authContext === AUTH_CONTEXT_ADMIN
    ? "auth:logout:admin"
    : "auth:logout:user";
}

function getAccessTokenExpiryMs(token) {
  if (!token || typeof window === "undefined") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload?.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function clearProactiveRefreshTimer(authContext) {
  const existing = proactiveRefreshTimers[authContext];
  if (existing) {
    clearTimeout(existing);
    proactiveRefreshTimers[authContext] = null;
  }
}

export function clearAccessTokenSchedule(authContext) {
  clearProactiveRefreshTimer(authContext);
}

function drainRefreshQueue(authContext, error, token = null) {
  const queue = refreshWaitQueues[authContext];
  refreshWaitQueues[authContext] = [];
  queue.forEach((entry) => {
    if (error) entry.reject(error);
    else entry.resolve(token);
  });
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "/api",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "x-storefront": "ecomm",
  },
});

async function performRefreshRequest(authContext) {
  const tokenStorageKey = getTokenStorageKey(authContext);
  const res = await api.post(
    "/auth/refresh",
    { portal: getPortalForAuthContext(authContext) },
    { authContext, skipAuthRefresh: true }
  );
  const newToken = res?.accessToken;
  if (!newToken) {
    throw new Error("Refresh response missing accessToken");
  }
  if (typeof window !== "undefined") {
    window.localStorage.setItem(tokenStorageKey, newToken);
    notifyAccessTokenStored(authContext);
  }
  return newToken;
}

export function enqueueTokenRefresh(authContext) {
  if (refreshInFlight[authContext]) {
    return refreshInFlight[authContext];
  }

  refreshInFlight[authContext] = (async () => {
    try {
      const token = await performRefreshRequest(authContext);
      drainRefreshQueue(authContext, null, token);
      return token;
    } catch (error) {
      drainRefreshQueue(authContext, error, null);
      throw error;
    } finally {
      refreshInFlight[authContext] = null;
    }
  })();

  return refreshInFlight[authContext];
}

export function notifyAccessTokenStored(authContext) {
  if (typeof window === "undefined") return;
  clearProactiveRefreshTimer(authContext);

  const token = window.localStorage.getItem(getTokenStorageKey(authContext));
  const expMs = getAccessTokenExpiryMs(token);
  if (!expMs) return;

  const delay = Math.max(expMs - Date.now() - REFRESH_BEFORE_EXPIRY_MS, 5000);
  proactiveRefreshTimers[authContext] = setTimeout(() => {
    proactiveRefreshTimers[authContext] = null;
    enqueueTokenRefresh(authContext).catch(() => {
      // Reactive 401 path handles retry if needed
    });
  }, delay);
}

api.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    const authContext = getAuthContext(config);
    config.authContext = authContext;

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    if (typeof window !== "undefined") {
      const token =
        window.localStorage.getItem(getTokenStorageKey(authContext)) ||
        (authContext === AUTH_CONTEXT_USER
          ? window.localStorage.getItem("auth_token")
          : null);

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error?.config || {};
    const status = error?.response?.status;
    const requestUrl = String(originalRequest?.url || "");

    if (
      !originalRequest.skipAuthRefresh &&
      status === 401 &&
      !originalRequest._retry &&
      !requestUrl.includes("/auth/refresh") &&
      !requestUrl.includes("/auth/login") &&
      typeof window !== "undefined"
    ) {
      const authContext = getAuthContext(originalRequest);
      const tokenStorageKey = getTokenStorageKey(authContext);

      if (refreshInFlight[authContext]) {
        return new Promise((resolve, reject) => {
          refreshWaitQueues[authContext].push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      try {
        const newToken = await enqueueTokenRefresh(authContext);
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        window.localStorage.removeItem(tokenStorageKey);
        clearAccessTokenSchedule(authContext);
        window.dispatchEvent(new Event(getLogoutEventName(authContext)));
        const msg =
          refreshError?.response?.data?.message ||
          refreshError?.message ||
          "Session expired. Please sign in again.";
        return Promise.reject(new Error(msg));
      }
    }

    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

if (typeof window !== "undefined") {
  if (window.localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY)) {
    notifyAccessTokenStored(AUTH_CONTEXT_ADMIN);
  }
  if (window.localStorage.getItem(USER_ACCESS_TOKEN_KEY)) {
    notifyAccessTokenStored(AUTH_CONTEXT_USER);
  }
}

export default api;
