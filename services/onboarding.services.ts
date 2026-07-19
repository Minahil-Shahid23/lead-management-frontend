import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api";
import type {
  BusinessRequest,
  BusinessResponse,
  WorkingHoursRequest,
  WorkingHoursResponse,
  TeamInviteRequest,
  TeamInviteResponse,
  PaymentRequest,
  PaymentResponse,
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  SkipPaymentResponse,
  CompleteSetupResponse,
} from "@/types/onboarding";

export const saveBusinessInfo = async (
  data: BusinessRequest,
): Promise<ApiResponse<BusinessResponse>> => {
  const response = await api.patch<ApiResponse<BusinessResponse>>(
    "/onboarding/organization",
    data,
  );
  return response.data;
};

export const saveWorkingHours = async (
  data: WorkingHoursRequest,
): Promise<ApiResponse<WorkingHoursResponse>> => {
  const response = await api.patch<ApiResponse<WorkingHoursResponse>>(
    "/onboarding/working-hours",
    data,
  );
  return response.data;
};

export const inviteTeam = async (
  data: TeamInviteRequest,
): Promise<ApiResponse<TeamInviteResponse>> => {
  const response = await api.post<ApiResponse<TeamInviteResponse>>(
    "/onboarding/team",
    data,
  );
  return response.data;
};

export const processPayment = async (
  data: PaymentRequest,
): Promise<ApiResponse<PaymentResponse>> => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const response = await api.post<ApiResponse<PaymentResponse>>(
    "/onboarding/payment",
    data,
    {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    }
  );
  return response.data;
};

export const createCheckoutSession = async (
  data: CheckoutSessionRequest,
): Promise<ApiResponse<CheckoutSessionResponse>> => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const response = await api.post<ApiResponse<CheckoutSessionResponse>>(
    "/onboarding/payment/checkout-session",
    data,
    {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    }
  );
  return response.data;
};

// ⏭️ Skip Payment
export const skipPayment = async (): Promise<ApiResponse<SkipPaymentResponse>> => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const response = await api.post<ApiResponse<SkipPaymentResponse>>(
    "/onboarding/payment/skip",
    {},
    {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    }
  );
  return response.data;
};

export const completeSetup = async (): Promise<ApiResponse<CompleteSetupResponse>> => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const response = await api.post<ApiResponse<CompleteSetupResponse>>(
    "/onboarding/complete",
    {},
    {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    }
  );
  return response.data;
};