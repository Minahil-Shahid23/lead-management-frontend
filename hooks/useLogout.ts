"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "@/services/auth.services";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("token");
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      router.replace("/login");
    },
    onError: (error) => {
      console.error("Logout failed:", error);
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("token");
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      router.replace("/login");
    }
  });
};