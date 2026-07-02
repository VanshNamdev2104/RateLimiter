export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: UserResponse;
  accessToken: string;
}

export type RateLimitAlgorithm =
  | "TOKEN_BUCKET"
  | "FIXED_WINDOW"
  | "SLIDING_WINDOW"
  | "LEAKY_BUCKET";

export interface ApiKey {
  id: string;
  owner: string;
  name: string;
  apikey: string;
  maxTokens: number;
  refillRate: number;
  algorithm: RateLimitAlgorithm;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsageOverTimeItem {
  date: string;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
}

export interface TopEndpointItem {
  endpoint: string;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
}

export interface TopMethodItem {
  method: string;
  totalRequests: number;
}

export interface AnalyticsStatsResponse {
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
  averageResponseTime: number;
  usageOverTime: UsageOverTimeItem[];
  topEndpoints: TopEndpointItem[];
  topMethods: TopMethodItem[];
}

export interface RequestLog {
  id: string;
  apiKeyId: string;
  owner: string;
  endpoint: string;
  method: string;
  allowed: boolean;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardOverview {
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
  activeApiKey: number;
  topApiKeys: {
    apiKey: string;
    requests: number;
  }[];
}

export interface TopEndpointItemDashboard {
  endpoint: string;
  requests: number;
  allowedRequests: number;
  blockedRequests: number;
}

export interface RequestOverTimeItemDashboard {
  date: string;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
}

export interface RecentActivityItemDashboard {
  id: string;
  apiKeyName: string;
  endpoint: string;
  method: string;
  allowed: boolean;
  statusCode: number;
  responseTime: number;
  createdAt: string;
}

export interface ServerHealth {
  status: string;
  message: string;
  timestamp: string;
}

export interface RedisHealth {
  status: string;
  redis?: string;
  timestamp: string;
  message?: string;
  error?: string;
}

export interface DbHealth {
  status: string;
  database: string;
}

export interface FullHealth {
  status: string;
  service: {
    redis: string;
    database: string;
  };
}

export interface MemoryUsage {
  rss: number;
  heapTotal: number;
  heapUsed: number;
  external: number;
  arrayBuffers: number;
}

export interface AdminMetrics {
  uptime: number;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
  activeApiKeys: number;
  totalUsers: number;
  memoryUsage: MemoryUsage;
  nodeVersion: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}
