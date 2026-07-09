"use client";

import { useMutation } from "@tanstack/react-query";
import { createCheckoutSession, skipPayment } from "@/services/onboarding.services";
import type { CheckoutSessionRequest, ApiResponse, CheckoutSessionResponse, SkipPaymentResponse } from "@/types/onboarding";

// Hook 1: Stripe Redirect Pipeline
export function useCheckoutSession() {
  return useMutation<ApiResponse<CheckoutSessionResponse>, Error, CheckoutSessionRequest>({
    mutationFn: (data) => createCheckoutSession(data),
  });
}

// Hook 2: Skip Step Pipeline
export function useSkipPayment() {
  return useMutation<ApiResponse<SkipPaymentResponse>, Error, void>({
    mutationFn: () => skipPayment(),
  });
}