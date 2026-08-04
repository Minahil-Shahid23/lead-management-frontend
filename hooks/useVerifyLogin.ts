"use client";

import { useMutation } from "@tanstack/react-query";
import { verifyLoginOtp } from "@/services/auth.services";

export const useVerifyLogin = () => {
  return useMutation({ mutationFn: verifyLoginOtp });
};
