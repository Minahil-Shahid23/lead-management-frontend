"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { useSessionRestore } from "@/hooks/useAuth";
import { refreshToken as refreshTokenApi } from "@/services/auth.services";
import { useAuthStore } from "@/store/auth-store";

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useSessionRestore();
  const router = useRouter();

  useEffect(() => {
    const clearSession = () => {
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("token");
      useAuthStore.getState().clearAuth();
    };

    const handlePageshow = async (event: PageTransitionEvent) => {
      if (!event.persisted) return;

      const { isAuthenticated } = useAuthStore.getState();

      if (!isAuthenticated) {
        clearSession();
        router.replace("/login");
        return;
      }

      const storedRefreshToken = sessionStorage.getItem("refreshToken");
      if (!storedRefreshToken) {
        clearSession();
        router.replace("/login");
        return;
      }

      try {
        const response = await refreshTokenApi({ refreshToken: storedRefreshToken });
        const newAccess = response.data?.accessToken;
        const newRefresh = response.data?.refreshToken;
        if (!newAccess || !newRefresh) {
          clearSession();
          router.replace("/login");
          return;
        }
        useAuthStore.getState().setTokens(newAccess, newRefresh);
        window.location.reload();
      } catch {
        clearSession();
        router.replace("/login");
      }
    };

    window.addEventListener("pageshow", handlePageshow);
    return () => window.removeEventListener("pageshow", handlePageshow);
  }, [router]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthInitializer>{children}</AuthInitializer>
    </QueryClientProvider>
  );
}
