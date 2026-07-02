import { apiClient } from "../api/axios";
import { API_ENDPOINTS } from "../constants/api";
import { ApiResponse, ApiKey, RateLimitAlgorithm } from "../types";

export interface CreateApiKeyPayload {
  name: string;
  maxTokens?: number;
  refillRate?: number;
  algorithm?: RateLimitAlgorithm;
}

export interface UpdateApiKeyPayload {
  name?: string;
  maxTokens?: number;
  refillRate?: number;
  algorithm?: RateLimitAlgorithm;
  isActive?: boolean;
}

export const apiKeyService = {
  async createKey(payload: CreateApiKeyPayload): Promise<ApiResponse<{ apiKey: ApiKey }>> {
    const response = await apiClient.post<ApiResponse<{ apiKey: ApiKey }>>(
      API_ENDPOINTS.API_KEYS.BASE,
      payload
    );
    return response.data;
  },

  async getKeys(): Promise<ApiResponse<{ apiKeys: ApiKey[] }>> {
    const response = await apiClient.get<ApiResponse<{ apiKeys: ApiKey[] }>>(
      API_ENDPOINTS.API_KEYS.BASE
    );
    return response.data;
  },

  async getActiveKey(): Promise<ApiResponse<{ apiKey: ApiKey }>> {
    const response = await apiClient.get<ApiResponse<{ apiKey: ApiKey }>>(
      API_ENDPOINTS.API_KEYS.ACTIVE
    );
    return response.data;
  },

  async updateKey(id: string, payload: UpdateApiKeyPayload): Promise<ApiResponse<{ apiKey: ApiKey }>> {
    const response = await apiClient.put<ApiResponse<{ apiKey: ApiKey }>>(
      API_ENDPOINTS.API_KEYS.DETAIL(id),
      payload
    );
    return response.data;
  },

  async revokeKey(id: string): Promise<ApiResponse<{ apiKey: ApiKey }>> {
    const response = await apiClient.delete<ApiResponse<{ apiKey: ApiKey }>>(
      API_ENDPOINTS.API_KEYS.DETAIL(id)
    );
    return response.data;
  },
};
