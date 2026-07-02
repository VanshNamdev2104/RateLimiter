import { create } from "zustand";
import { UserResponse } from "../types";

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setToken: (token: string | null) => void;
  setUser: (user: UserResponse | null) => void;
  setSession: (user: UserResponse, token: string) => void;
  setLoading: (isLoading: boolean) => void;
  logoutStore: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true, // Default to true so we can perform checkSession first
  setToken: (token) =>
    set(() => ({
      token,
      isAuthenticated: !!token,
    })),
  setUser: (user) =>
    set(() => ({
      user,
    })),
  setSession: (user, token) =>
    set(() => ({
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    })),
  setLoading: (isLoading) =>
    set(() => ({
      isLoading,
    })),
  logoutStore: () =>
    set(() => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    })),
}));
