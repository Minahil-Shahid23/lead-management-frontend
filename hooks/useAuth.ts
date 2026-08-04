"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import type { User } from "@/types/auth";
import { api } from "@/lib/axios";

export function useAuth() {
  const state = useAuthStore();

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    setAuth: state.setAuth,
    setUser: state.setUser,
    clearAuth: state.clearAuth,
  };
}

export function useSessionRestore() {
  const { setAuth, setLoading } = useAuthStore();

  useEffect(() => {
    const restore = async () => {
      try {
        // Session state lives in httpOnly cookies only. A 401 here is handled by
        // the axios interceptor, which silently tries /auth/refresh and retries
        // this request; if refresh fails it clears auth and redirects to /login.
        const userRes = await api.get<{
          success: boolean;
          data: {
            id: string;
            email: string;
            fullName: string;
            role: "ADMIN" | "SALES_AGENT";
            isActive: boolean;
            organizationId: string | null;
          };
        }>("/users/me");

        const userData = userRes.data?.data;
        if (!userData) return;

        const user: User = {
          id: userData.id,
          email: userData.email,
          fullName: userData.fullName,
          role: userData.role,
          isEmailVerified: userData.isActive,
          lastLoginAt: null,
          organizationId: userData.organizationId,
        };

        setAuth(user);
      } catch {
        setLoading(false);
      }
    };

    restore();
  }, [setAuth, setLoading]);
}

export function useAuthGuard(redirectTo = "/login") {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading };
}

export function useGuestGuard(redirectTo = "/dashboard") {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading };
}