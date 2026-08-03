"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import {
  refreshToken as refreshTokenApi,
} from "@/services/auth.services";
import { setAccessToken } from "@/lib/axios";
import { api } from "@/lib/axios";

export function useAuth() {
  const state = useAuthStore();

  return {
    user: state.user,
    accessToken: state.accessToken,
    refreshToken: state.refreshToken,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    setAuth: state.setAuth,
    setTokens: state.setTokens,
    clearAuth: state.clearAuth,
  };
}

export function useSessionRestore() {
  const { setAuth, setLoading } = useAuthStore();

  useEffect(() => {
    const restore = async () => {
      const storedRefreshToken = sessionStorage.getItem("refreshToken");
      if (!storedRefreshToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await refreshTokenApi({
          refreshToken: storedRefreshToken,
        });
        const newAccess = response.data?.accessToken;
        const newRefresh = response.data?.refreshToken;

        if (!newAccess || !newRefresh) return;

        setAccessToken(newAccess);
        sessionStorage.setItem("refreshToken", newRefresh);

        const userRes = await api.get<{
          success: boolean;
          data: {
            id: string;
            email: string;
            fullName: string;
            role: "ADMIN" | "SALES_AGENT";
            isActive: boolean;
            organizationId?: string;
          };
        }>("/users/me");

        const userData = userRes.data?.data;
        if (!userData) return;

        setAuth(
          {
            id: userData.id,
            email: userData.email,
            fullName: userData.fullName,
            role: userData.role,
            isEmailVerified: userData.isActive,
            lastLoginAt: null,
            organizationId: userData.organizationId || null,
          },
          newAccess,
          newRefresh,
        );
      } catch {
        sessionStorage.removeItem("refreshToken");
        setAccessToken(null);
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
