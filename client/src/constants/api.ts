export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    REFRESH: "/api/auth/refresh",
    LOGOUT: "/api/auth/logout",
    ME: "/api/auth/me",
  },
  API_KEYS: {
    BASE: "/api/apikey",
    ACTIVE: "/api/apikey/active",
    DETAIL: (id: string) => `/api/apikey/${id}`,
  },
  ANALYTICS: {
    BASE: "/api/analytics",
    STATS: "/api/analytics/stats",
  },
  DASHBOARD: {
    OVERVIEW: "/api/dashboard/overview",
    TOP_KEYS: "/api/dashboard/top-api-keys",
    TOP_ENDPOINTS: "/api/dashboard/top-endpoints",
    TRENDS: "/api/dashboard/requests-over-time",
    RECENT: "/api/dashboard/recent-activity",
  },
  HEALTH: {
    BASE: "/api/health",
    REDIS: "/api/health/redis",
    DB: "/api/health/db",
    FULL: "/api/health/full",
  },
  METRICS: {
    BASE: "/api/metrics",
  },
};
