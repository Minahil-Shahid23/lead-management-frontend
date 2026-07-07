import { api } from "@/lib/axios";

import type {
  ApiResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  VerifyLoginOtpRequest,
  VerifyLoginOtpResponse,
  RefreshRequest,
  RefreshResponse,
  LogoutRequest,
  SetupRequest,
  SetupResponse,
  SetupStatusResponse,
} from "@/types/auth";

export const registerUser = async (
  data: RegisterRequest,
): Promise<ApiResponse<RegisterResponse>> => {
  const response = await api.post<ApiResponse<RegisterResponse>>(
    "/auth/register",
    data,
  );
  return response.data;
};

export const loginUser = async (
  data: LoginRequest,
): Promise<ApiResponse<LoginResponse>> => {
  const response = await api.post<ApiResponse<LoginResponse>>(
    "/auth/login",
    data,
  );
  return response.data;
};

export const verifyEmail = async (
  data: VerifyEmailRequest,
): Promise<ApiResponse<VerifyEmailResponse>> => {
  const response = await api.post<ApiResponse<VerifyEmailResponse>>(
    "/auth/verify-email",
    data,
  );
  return response.data;
};

export const verifyLoginOtp = async (
  data: VerifyLoginOtpRequest,
): Promise<ApiResponse<VerifyLoginOtpResponse>> => {
  const response = await api.post<ApiResponse<VerifyLoginOtpResponse>>(
    "/auth/verify-login",
    data,
  );
  return response.data;
};

export const refreshToken = async (
  data: RefreshRequest,
): Promise<ApiResponse<RefreshResponse>> => {
  const response = await api.post<ApiResponse<RefreshResponse>>(
    "/auth/refresh",
    data,
  );
  return response.data;
};

export const logoutUser = async (
  data: LogoutRequest,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>("/auth/logout", data);
  return response.data;
};

export const setupAdmin = async (
  data: SetupRequest,
): Promise<ApiResponse<SetupResponse>> => {
  const response = await api.post<ApiResponse<SetupResponse>>(
    "/auth/setup",
    data,
  );
  return response.data;
};

export const getSetupStatus = async (): Promise<
  ApiResponse<SetupStatusResponse>
> => {
  const response = await api.get<ApiResponse<SetupStatusResponse>>(
    "/auth/setup-status",
  );
  return response.data;
};
