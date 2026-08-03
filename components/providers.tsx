"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { useSessionRestore } from "@/hooks/useAuth";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/store/auth-store";

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useSessionRestore();
  const router = useRouter();

  useEffect(() => {
    const handlePageshow = async (event: PageTransitionEvent) => {
      if (!event.persisted) return;

      try {
        // A bfcache-restored page may hold stale client state. Re-validate
        // against the cookie-based session: /users/me succeeds only when the
        // httpOnly cookies are still valid (the axios interceptor transparently
        // refreshes an expired access token first). If it fails, clear state and
        // bounce to login.
        await api.get("/users/me");
        window.location.reload();
      } catch {
        useAuthStore.getState().clearAuth();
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
