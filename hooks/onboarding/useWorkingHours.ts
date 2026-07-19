"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveWorkingHours } from "@/services/onboarding.services";
import type { ApiResponse } from "@/types/api";
import type { WorkingHoursRequest, WorkingHoursResponse } from "@/types/onboarding";

export function useWorkingHours() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<WorkingHoursResponse>, Error, WorkingHoursRequest>({
    mutationFn: (data) => saveWorkingHours(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}