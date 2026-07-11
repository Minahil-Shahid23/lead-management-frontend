"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveBusinessInfo } from "@/services/onboarding.services";
import type { BusinessRequest, ApiResponse, BusinessResponse } from "@/types/onboarding";

export function useBusinessOnboarding() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<BusinessResponse>, Error, BusinessRequest>({
    mutationFn: (data) => saveBusinessInfo(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}