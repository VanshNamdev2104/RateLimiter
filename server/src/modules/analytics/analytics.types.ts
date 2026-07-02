import { Types } from "mongoose";

/**
 * Payload required to log a rate-limiting evaluation request.
 */
export interface LogAnalyticsInput {
  apiKeyId: string | Types.ObjectId;
  owner: string | Types.ObjectId;
  endpoint: string;
  method: string;
  allowed: boolean;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
}

/**
 * Parsed parameters for retrieving request logs with filters and pagination.
 */
export interface GetAnalyticsQuery {
  apiKeyId?: string;
  endpoint?: string;
  method?: string;
  allowed?: boolean;
  startDate?: Date;
  endDate?: Date;
  page: number;
  limit: number;
}

/**
 * Representation of an individual analytics log entry in API responses.
 */
export interface AnalyticsResponse {
  id: string;
  apiKeyId: string;
  owner: string;
  endpoint: string;
  method: string;
  allowed: boolean;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An item in the time-series representation of request volume.
 */
export interface UsageOverTimeItem {
  date: string;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
}

/**
 * Metric detailing request volumes for a specific endpoint.
 */
export interface TopEndpointItem {
  endpoint: string;
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
}

/**
 * Metric detailing request volumes grouped by HTTP method.
 */
export interface TopMethodItem {
  method: string;
  totalRequests: number;
}

/**
 * Formatted analytics statistics payload containing overall status, usage trends, and hotspots.
 */
export interface AnalyticsStatsResponse {
  totalRequests: number;
  allowedRequests: number;
  blockedRequests: number;
  averageResponseTime: number;
  usageOverTime: UsageOverTimeItem[];
  topEndpoints: TopEndpointItem[];
  topMethods: TopMethodItem[];
}
