// export const STEP_ROUTE: Record<string, string> = {
//   ORGANIZATION: '/onboarding/business-details',
//   WORKING_HOURS: '/onboarding/working-hours',
//   TEAM_INVITE: '/onboarding/team-invite',
//   PAYMENT: '/onboarding/payment',
//   LEAD_IMPORT: '/onboarding/complete-setup',
//   COMPLETE_SETUP: '/onboarding/complete-setup',
// };

// export const STEP_ORDER: Record<string, number> = {
//   ORGANIZATION: 0,
//   WORKING_HOURS: 1,
//   TEAM_INVITE: 2,
//   PAYMENT: 3,
//   LEAD_IMPORT: 4,
//   COMPLETE_SETUP: 4,
//   DONE: 5,
// };

// export const STEP_ROUTES_REVERSE: Record<string, string> = {
//   '/onboarding/business-details': 'ORGANIZATION',
//   '/onboarding/working-hours': 'WORKING_HOURS',
//   '/onboarding/team-invite': 'TEAM_INVITE',
//   '/onboarding/payment': 'PAYMENT',
//   '/onboarding/complete-setup': 'COMPLETE_SETUP',
// };

// export function isStepAllowed(pagePath: string, backendStep: string): boolean {
//   const pageStep = STEP_ROUTES_REVERSE[pagePath];
//   if (!pageStep) return false;
//   const pageIdx = STEP_ORDER[pageStep] ?? -1;
//   const backendIdx = STEP_ORDER[backendStep] ?? 0;
//   return pageIdx <= backendIdx;
// }


export const STEP_ROUTE: Record<string, string> = {
  ORGANIZATION: '/onboarding/business-details',
  WORKING_HOURS: '/onboarding/working-hours',
  TEAM_INVITE: '/onboarding/team-invite',
  PAYMENT: '/onboarding/payment',
  LEAD_IMPORT: '/onboarding/complete-setup',
  COMPLETE_SETUP: '/onboarding/complete-setup',
  DONE: '/dashboard',
};

export const STEP_ORDER: Record<string, number> = {
  ORGANIZATION: 0,
  WORKING_HOURS: 1,
  TEAM_INVITE: 2,
  PAYMENT: 3,
  LEAD_IMPORT: 4,
  COMPLETE_SETUP: 4,
  DONE: 5,
};

export const STEP_ROUTES_REVERSE: Record<string, string> = {
  '/onboarding/business-details': 'ORGANIZATION',
  '/onboarding/working-hours': 'WORKING_HOURS',
  '/onboarding/team-invite': 'TEAM_INVITE',
  '/onboarding/payment': 'PAYMENT',
  '/onboarding/complete-setup': 'COMPLETE_SETUP',
};

export function isStepAllowed(pagePath: string, backendStep: string): boolean {
  const pageStep = STEP_ROUTES_REVERSE[pagePath];
  if (!pageStep) return true;
  const pageIdx = STEP_ORDER[pageStep] ?? -1;
  const backendIdx = STEP_ORDER[backendStep] ?? 0;
  return pageIdx <= backendIdx;
}