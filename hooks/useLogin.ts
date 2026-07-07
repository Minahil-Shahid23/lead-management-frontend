"use client";

import { useMutation } from "@tanstack/react-query";
import { loginUser } from "@/services/auth.services";

export const useLogin = () => {
  return useMutation({ mutationFn: loginUser });
};
