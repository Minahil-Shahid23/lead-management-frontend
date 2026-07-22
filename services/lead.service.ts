import { api } from "@/lib/axios";

interface PublicLeadCaptureRequest {
  fullName: string;
  email: string;
  phone?: string;
  message?: string;
  organizationId: string;
}

interface CreateLeadRequest {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status?: string;
  notes?: string;
  assignedToUserId?: string;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export const capturePublicLead = async (
  data: PublicLeadCaptureRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>(
    "/leads/public/capture",
    data,
  );
  return response.data;
};

export const createLead = async (
  data: CreateLeadRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>(
    "/leads",
    data,
  );
  return response.data;
};
