"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCheckoutSession, skipPayment } from "@/services/onboarding.services";
import type { ApiResponse } from "@/types/api";
import type { CheckoutSessionRequest, CheckoutSessionResponse, SkipPaymentResponse } from "@/types/onboarding";

// Hook 1: Stripe Redirect Pipeline
export function useCheckoutSession() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<CheckoutSessionResponse>, Error, CheckoutSessionRequest>({
    mutationFn: (data) => createCheckoutSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}

// Hook 2: Skip Step Pipeline
export function useSkipPayment() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<SkipPaymentResponse>, Error, void>({
    mutationFn: () => skipPayment(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}