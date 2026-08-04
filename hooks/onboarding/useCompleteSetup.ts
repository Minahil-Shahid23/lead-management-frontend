"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeSetup } from "@/services/onboarding.services";
import type { ApiResponse } from "@/types/api";
import type { CompleteSetupResponse } from "@/types/onboarding";

export function useCompleteSetup() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<CompleteSetupResponse>, Error, void>({
    mutationFn: () => completeSetup(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}