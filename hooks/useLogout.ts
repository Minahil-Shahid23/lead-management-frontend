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
      // The server clears the httpOnly access/refresh/CSRF cookies; JS cannot
      // (and no longer needs to) clear them client-side.
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      router.replace("/login");
    },
    onError: (error) => {
      console.error("Logout failed:", error);
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      router.replace("/login");
    }
  });
};
