import { apiClient } from "../api/axios";
import { API_ENDPOINTS } from "../constants/api";
import { ApiResponse, RequestLog, AnalyticsStatsResponse } from "../types";

export interface GetAnalyticsLogsParams {
  page: number;
  limit: number;
  apiKeyId?: string;
  endpoint?: string;
  method?: string;
  allowed?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface GetAnalyticsStatsParams {
  apiKeyId?: string;
  timeframe: "24h" | "7d" | "30d" | "custom";
  startDate?: string;
  endDate?: string;
}

export interface PaginatedLogsResponse {
  logs: RequestLog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const analyticsService = {
  async getLogs(params: GetAnalyticsLogsParams): Promise<ApiResponse<PaginatedLogsResponse>> {
    const response = await apiClient.get<ApiResponse<PaginatedLogsResponse>>(
      API_ENDPOINTS.ANALYTICS.BASE,
      { params }
    );
    return response.data;
  },

  async getStats(params: GetAnalyticsStatsParams): Promise<ApiResponse<AnalyticsStatsResponse>> {
    const response = await apiClient.get<ApiResponse<AnalyticsStatsResponse>>(
      API_ENDPOINTS.ANALYTICS.STATS,
      { params }
    );
    return response.data;
  },
};
