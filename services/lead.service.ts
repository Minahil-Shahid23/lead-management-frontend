import { api } from "@/lib/axios";

interface PublicLeadCaptureRequest {
  fullName: string;
  email?: string;
  phone?: string;
  message?: string;
  organizationId: string;
}

interface CreateLeadRequest {
  fullName: string;
  email?: string;
  phone?: string;
  source?: string;
  status?: string;
  notes?: string;
  assignedToUserId?: string;
}

interface UpdateLeadRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  source?: string;
  status?: string;
  notes?: string;
  assignedToUserId?: string;
}

interface GetLeadsParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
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
  const { organizationId, ...body } = data;
  const response = await api.post<ApiResponse<any>>(
    `/public/leads/${organizationId}`,
    body,
  );
  return response.data;
};

export const createLead = async (
  data: CreateLeadRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>("/leads", data);
  return response.data;
};

export const getLeads = async (
  params: GetLeadsParams,
): Promise<ApiResponse<any>> => {
  const response = await api.get<ApiResponse<any>>("/leads", { params });
  return response.data;
};

export const getLeadById = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.get<ApiResponse<any>>(`/leads/${id}`);
  return response.data;
};

export const getLeadActivity = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.get<ApiResponse<any>>(`/leads/${id}/activity`);
  return response.data;
};

export const updateLead = async (
  id: string,
  data: UpdateLeadRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.patch<ApiResponse<any>>(`/leads/${id}`, data);
  return response.data;
};

export const deleteLead = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.delete<ApiResponse<any>>(`/leads/${id}`);
  return response.data;
};

export const importLeads = async (
  file: File,
  columnMapping: Record<string, string>,
): Promise<ApiResponse<any>> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("columnMapping", JSON.stringify(columnMapping));
  const response = await api.post<ApiResponse<any>>("/leads/import", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getAgents = async (): Promise<ApiResponse<any>> => {
  const response = await api.get<ApiResponse<any>>("/users", {
    params: { role: "SALES_AGENT" },
  });
  return response.data;
};