import { apiClient } from "../api/axios";
import { API_ENDPOINTS } from "../constants/api";
import { 
  ApiResponse, 
  UserResponse, 
  AuthResponse 
} from "../types";
import { RegisterPayload, LoginPayload } from "../../../server/src/modules/auth/auth.types";

export const authService = {
  async register(payload: RegisterPayload): Promise<ApiResponse<{ user: UserResponse }>> {
    const response = await apiClient.post<ApiResponse<{ user: UserResponse }>>(
      API_ENDPOINTS.AUTH.REGISTER,
      payload
    );
    return response.data;
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );
    return response.data;
  },

  async getMe(): Promise<ApiResponse<{ user: UserResponse }>> {
    const response = await apiClient.get<ApiResponse<{ user: UserResponse }>>(
      API_ENDPOINTS.AUTH.ME
    );
    return response.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>(
      API_ENDPOINTS.AUTH.LOGOUT
    );
    return response.data;
  },
};
