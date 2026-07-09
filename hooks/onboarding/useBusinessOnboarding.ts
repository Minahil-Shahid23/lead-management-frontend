"use client";

import { useMutation } from "@tanstack/react-query";
import { saveBusinessInfo } from "@/services/onboarding.services";
import type { BusinessRequest, ApiResponse, BusinessResponse } from "@/types/onboarding";

export function useBusinessOnboarding() {
  return useMutation<ApiResponse<BusinessResponse>, Error, BusinessRequest>({
    mutationFn: (data) => saveBusinessInfo(data),
  });
}