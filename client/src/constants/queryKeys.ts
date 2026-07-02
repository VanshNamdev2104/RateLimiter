export const QUERY_KEYS = {
  USER: ["user"],
  DASHBOARD: {
    OVERVIEW: ["dashboard", "overview"],
    TOP_KEYS: (timeframe: string) => ["dashboard", "top-keys", timeframe],
    TOP_ENDPOINTS: (timeframe: string) => ["dashboard", "top-endpoints", timeframe],
    TRENDS: (timeframe: string) => ["dashboard", "trends", timeframe],
    RECENT: (limit: number) => ["dashboard", "recent", limit],
  },
  API_KEYS: {
    LIST: ["apikeys", "list"],
    ACTIVE: ["apikeys", "active"],
  },
  ANALYTICS: {
    HISTORY: (filters: Record<string, any>) => ["analytics", "history", filters],
    STATS: (filters: Record<string, any>) => ["analytics", "stats", filters],
  },
  METRICS: ["metrics"],
  HEALTH: {
    FULL: ["health", "full"],
  },
};
