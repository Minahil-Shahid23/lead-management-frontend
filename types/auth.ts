export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "ADMIN" | "SALES_AGENT";
  isEmailVerified: boolean;
  lastLoginAt: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

/* Login */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  message: string;
}

/* OTP Verification */

export interface OtpVerificationRequest {
  userId: string;
  code: string;
}

export type VerifyEmailRequest = OtpVerificationRequest;

export type VerifyLoginOtpRequest = OtpVerificationRequest;

/* Auth Success Response */

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export type VerifyEmailResponse = AuthTokensResponse;

export type VerifyLoginOtpResponse = AuthTokensResponse;

/* Refresh Token */

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

/* Logout */

export interface LogoutRequest {
  refreshToken: string;
}

/* Setup Wizard */

export interface SetupRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface SetupResponse {
  userId: string;
  message: string;
}

export interface SetupStatusResponse {
  setupComplete: boolean;
}

/* Resend OTP */

export interface ResendOtpRequest {
  userId: string;
  purpose: "LOGIN" | "REGISTER" | "FORGOT_PASSWORD";
}

export interface ResendOtpResponse {
  message: string;
}

/* Invitations */

export interface CreateInvitationRequest {
  email: string;
  role: "ADMIN" | "SALES_AGENT";
}

export interface Invitation {
  id: string;
  email: string;
  role: "ADMIN" | "SALES_AGENT";
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expiresAt: string;
  createdAt: string;
  acceptedAt: string | null;
  invitedBy: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface ValidateInvitationResponse {
  email: string;
  role: "ADMIN" | "SALES_AGENT";
}

export interface AcceptInvitationRequest {
  token: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface AcceptInvitationResponse {
  message: string;
}
