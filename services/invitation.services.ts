import { api } from "@/lib/axios";

import type {
  ApiResponse,
} from "@/types/api";
import type {
  CreateInvitationRequest,
  Invitation,
  ValidateInvitationResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
} from "@/types/auth";

export const createInvitation = async (
  data: CreateInvitationRequest,
): Promise<ApiResponse<Invitation>> => {
  const response = await api.post<ApiResponse<Invitation>>(
    "/invitations",
    data,
  );
  return response.data;
};

export const listInvitations = async (): Promise<ApiResponse<Invitation[]>> => {
  const response = await api.get<ApiResponse<Invitation[]>>("/invitations");
  return response.data;
};

export const getInvitation = async (
  id: string,
): Promise<ApiResponse<Invitation>> => {
  const response = await api.get<ApiResponse<Invitation>>(
    `/invitations/${id}`,
  );
  return response.data;
};

export const revokeInvitation = async (
  id: string,
): Promise<ApiResponse<Invitation>> => {
  const response = await api.patch<ApiResponse<Invitation>>(
    `/invitations/${id}/revoke`,
  );
  return response.data;
};

export const validateInvitationToken = async (
  token: string,
): Promise<ApiResponse<ValidateInvitationResponse>> => {
  const response = await api.get<ApiResponse<ValidateInvitationResponse>>(
    `/invitations/validate?token=${encodeURIComponent(token)}`,
  );
  return response.data;
};

export const acceptInvitation = async (
  data: AcceptInvitationRequest,
): Promise<ApiResponse<AcceptInvitationResponse>> => {
  const response = await api.post<ApiResponse<AcceptInvitationResponse>>(
    "/invitations/accept",
    data,
  );
  return response.data;
};
