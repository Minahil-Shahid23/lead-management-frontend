// lms-frontend/types/onboarding.ts

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// 1. Business Info Form Types (Updated with form fields)
export interface BusinessRequest {
  name: string;          // Backend validation ya payload schemas ke mutabiq keys alignment
  industry: string;
  companySize: string;   // 'ONE_TO_TEN', etc.
  timezone: string;      // 'Asia/Karachi', etc.
  location?: string;     // Address detected via maps geolocation
}

export interface BusinessResponse {
  id: string;
  name: string;
  industry: string;
  companySize: string;
  timezone: string;
  location?: string;
}

// 2. Working Hours Form Types
export interface DaySchedule {
  day: string;
  enabled: boolean;
  openTime: string;
  closeTime: string;
}

export interface WorkingHoursRequest {
  workingHours: DaySchedule[];
}

export interface WorkingHoursResponse {
  id: string;
  workingHours: DaySchedule[];
}

// 3. Team Invite Form Types
export interface TeamMemberInvite {
  fullName: string;
  email: string;
}

export interface TeamInviteRequest {
  invites: TeamMemberInvite[];
}

export interface TeamInviteResponse {
  success?: boolean;
}

// 4. Payment Form Types
export interface PaymentRequest {
  planId: string;       // E.g., "BASIC", "PREMIUM", "ENTERPRISE"
  paymentMethodId?: string; // Agar Stripe/Card elements use kar rahe ho
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  clientSecret?: string; // Agar Stripe integration hai toh kaam ayega
}

// 4. Payment Form Types
export interface CheckoutSessionRequest {
  tier: string; // E.g., 'PRO'
}

export interface CheckoutSessionResponse {
  checkoutUrl: string;
}

export interface SkipPaymentResponse {
  success: boolean;
}

export interface CompleteSetupResponse {
  status: 'COMPLETED' | string;
}