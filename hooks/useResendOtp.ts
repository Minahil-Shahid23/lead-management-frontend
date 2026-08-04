"use client";

import { useMutation } from "@tanstack/react-query";
import { resendOtp } from "@/services/auth.services";

export const useResendOtp = () => {
  return useMutation({ mutationFn: resendOtp });
};
