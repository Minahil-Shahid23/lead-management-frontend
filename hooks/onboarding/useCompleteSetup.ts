"use client";

import { useMutation } from "@tanstack/react-query";
import { completeSetup } from "@/services/onboarding.services";
import type { ApiResponse, CompleteSetupResponse } from "@/types/onboarding";

export function useCompleteSetup() {
  return useMutation<ApiResponse<CompleteSetupResponse>, Error, void>({
    mutationFn: () => completeSetup(),
  });
}