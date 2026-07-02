import { apiClient } from "../api/axios";
import { API_ENDPOINTS } from "../constants/api";
import {
  ApiResponse,
  DashboardOverview,
  TopEndpointItemDashboard,
  RequestOverTimeItemDashboard,
  RecentActivityItemDashboard,
} from "../types";

export const dashboardService = {
  async getOverview(): Promise<ApiResponse<DashboardOverview>> {
    const response = await apiClient.get<ApiResponse<DashboardOverview>>(
      API_ENDPOINTS.DASHBOARD.OVERVIEW
    );
    return response.data;
  },

  async getTopEndpoints(timeframe: string = "24h"): Promise<ApiResponse<TopEndpointItemDashboard[]>> {
    const response = await apiClient.get<ApiResponse<TopEndpointItemDashboard[]>>(
      API_ENDPOINTS.DASHBOARD.TOP_ENDPOINTS,
      { params: { timeframe } }
    );
    return response.data;
  },

  async getRequestsOverTime(timeframe: string = "24h"): Promise<ApiResponse<RequestOverTimeItemDashboard[]>> {
    const response = await apiClient.get<ApiResponse<RequestOverTimeItemDashboard[]>>(
      API_ENDPOINTS.DASHBOARD.TRENDS,
      { params: { timeframe } }
    );
    return response.data;
  },

  async getRecentActivity(limit: number = 10): Promise<ApiResponse<RecentActivityItemDashboard[]>> {
    const response = await apiClient.get<ApiResponse<RecentActivityItemDashboard[]>>(
      API_ENDPOINTS.DASHBOARD.RECENT,
      { params: { limit } }
    );
    return response.data;
  },
};
