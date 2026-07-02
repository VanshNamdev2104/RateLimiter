export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: "admin" | "user";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface JWTAccessPayload {
  id: string;
  email: string;
  role: "admin" | "user";
}

export interface JWTRefreshPayload {
  id: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: UserResponse;
  accessToken: string;
}
