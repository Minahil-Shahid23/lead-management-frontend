"use client";

import { useMutation } from "@tanstack/react-query";
import { saveWorkingHours } from "@/services/onboarding.services";
import type { WorkingHoursRequest, ApiResponse, WorkingHoursResponse } from "@/types/onboarding";

export function useWorkingHours() {
  return useMutation<ApiResponse<WorkingHoursResponse>, Error, WorkingHoursRequest>({
    mutationFn: (data) => saveWorkingHours(data),
  });
}