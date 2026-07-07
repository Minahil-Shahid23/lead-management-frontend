"use client";

import { useMutation } from "@tanstack/react-query";
import { verifyEmail } from "@/services/auth.services";

export const useVerifyEmail = () => {
  return useMutation({ mutationFn: verifyEmail });
};
