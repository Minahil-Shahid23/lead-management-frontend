import { create } from "zustand";
import type { User } from "@/types/auth";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User) => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user) =>
    set({ user, isAuthenticated: true, isLoading: false }),

  setUser: (user) => set({ user }),

  setLoading: (loading) => set({ isLoading: loading }),

  clearAuth: () =>
    set({ user: null, isAuthenticated: false, isLoading: false }),
}));
