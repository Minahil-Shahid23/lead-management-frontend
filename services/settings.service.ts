import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

interface OrganizationSettings {
  id: string;
  name: string;
  industry: string;
  companySize: string;
  timezone: string;
  location: string;
  workingHours: any;
  subscriptionTier?: string;
}

interface TeamInvitationRequest {
  email: string;
  role: string;
}

interface SubscriptionSessionRequest {
  tier: string;
}

export const getOrganizationSettings = async (): Promise<ApiResponse<OrganizationSettings>> => {
  const response = await api.get<ApiResponse<OrganizationSettings>>("/settings/organization");
  return response.data;
};

export const updateOrganizationSettings = async (
  data: Partial<OrganizationSettings>,
): Promise<ApiResponse<OrganizationSettings>> => {
  const response = await api.patch<ApiResponse<OrganizationSettings>>("/settings/organization", data);
  return response.data;
};

export const sendTeamInvitation = async (
  data: TeamInvitationRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>("/settings/team/invitations", data);
  return response.data;
};

export const createSubscriptionSession = async (
  data: SubscriptionSessionRequest,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>("/settings/billing/subscribe", data);
  return response.data;
};
