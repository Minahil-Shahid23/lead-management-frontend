// 'use client';

// import { usePathname, useRouter } from 'next/navigation';
// import { Button } from '@/components/ui/Button';

// const STEPS = [
//   { key: 'business-details', label: 'Organization', shortLabel: 'Org', number: 1 },
//   { key: 'working-hours', label: 'Working Hours', shortLabel: 'Hours', number: 2 },
//   { key: 'team-invite', label: 'Team Invite', shortLabel: 'Team', number: 3 },
//   { key: 'payment', label: 'Payment', shortLabel: 'Pay', number: 4 },
//   { key: 'complete-setup', label: 'Complete', shortLabel: 'Done', number: 5 },
// ];

// const STEP_ROUTES: Record<string, string> = {
//   '/onboarding/business-details': 'business-details',
//   '/onboarding/working-hours': 'working-hours',
//   '/onboarding/team-invite': 'team-invite',
//   '/onboarding/payment': 'payment',
//   '/onboarding/complete-setup': 'complete-setup',
// };

// const BACK_ROUTES: Record<string, string> = {
//   'working-hours': '/onboarding/business-details',
//   'team-invite': '/onboarding/working-hours',
//   'payment': '/onboarding/team-invite',
//   'complete-setup': '/onboarding/payment',
// };

// function StepIndicator({ currentStep }: { currentStep: string }) {
//   const currentIndex = STEPS.findIndex(s => s.key === currentStep);

//   return (
//     <div className="w-full max-w-xl mx-auto mb-6 sm:mb-8">
//       {/* Desktop: Full step bar */}
//       <div className="hidden sm:flex items-center justify-between">
//         {STEPS.map((step, idx) => {
//           const isActive = step.key === currentStep;
//           const isCompleted = idx < currentIndex;

//           return (
//             <div key={step.key} className="flex items-center flex-1 last:flex-none">
//               <div className="flex flex-col items-center">
//                 <div
//                   className={`
//                     flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors
//                     ${isCompleted ? 'bg-success text-white' : ''}
//                     ${isActive ? 'bg-primary text-white ring-2 ring-primary-light' : ''}
//                     ${!isCompleted && !isActive ? 'bg-border-light text-text-muted border border-border' : ''}
//                   `}
//                 >
//                   {isCompleted ? (
//                     <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
//                       <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
//                     </svg>
//                   ) : (
//                     step.number
//                   )}
//                 </div>
//                 <span
//                   className={`
//                     mt-1.5 text-xs font-medium text-center whitespace-nowrap
//                     ${isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-text-muted'}
//                   `}
//                 >
//                   {step.label}
//                 </span>
//               </div>
//               {idx < STEPS.length - 1 && (
//                 <div
//                   className={`
//                     flex-1 h-0.5 mx-2 mt-[-18px] rounded-full
//                     ${idx < currentIndex ? 'bg-success' : 'bg-border'}
//                   `}
//                 />
//               )}
//             </div>
//           );
//         })}
//       </div>

//       {/* Mobile: Compact step indicator */}
//       <div className="sm:hidden">
//         <div className="flex items-center justify-between mb-2">
//           <span className="text-xs font-medium text-text-secondary">
//             Step {currentIndex + 1} of {STEPS.length}
//           </span>
//           <span className="text-xs font-medium text-primary">
//             {STEPS[currentIndex]?.label}
//           </span>
//         </div>
//         <div className="flex gap-1.5">
//           {STEPS.map((step, idx) => (
//             <div
//               key={step.key}
//               className={`
//                 h-1.5 flex-1 rounded-full transition-colors
//                 ${idx < currentIndex ? 'bg-success' : ''}
//                 ${idx === currentIndex ? 'bg-primary' : ''}
//                 ${idx > currentIndex ? 'bg-border' : ''}
//               `}
//             />
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
//   const pathname = usePathname();
//   const router = useRouter();
//   const currentStep = STEP_ROUTES[pathname] || 'business-details';
//   const backRoute = BACK_ROUTES[currentStep];

//   return (
//     <div className="min-h-screen bg-bg flex flex-col py-6 px-4 sm:px-6 lg:px-8 sm:py-12">
//       {/* Header */}
//       <div className="text-center mb-4 sm:mb-6">
//         <h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
//           LeadFlow CRM
//         </h1>
//         <p className="mt-1 text-xs sm:text-sm text-text-muted">
//           Onboarding Configuration Pipeline
//         </p>
//       </div>

//       {/* Step Indicator */}
//       <StepIndicator currentStep={currentStep} />

//       {/* Card */}
//       <div className="w-full max-w-xl mx-auto flex-1 flex flex-col">
//         <div className="bg-surface py-6 px-4 sm:py-8 sm:px-6 shadow-md rounded-xl border border-border-light transition-all">
//           {children}
//         </div>

//         {/* Back navigation */}
//         {backRoute && (
//           <div className="mt-3 flex justify-start">
//             <Button
//               variant="ghost"
//               onClick={() => router.push(backRoute)}
//               className="text-xs sm:text-sm"
//             >
//               <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
//               </svg>
//               Back
//             </Button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
// 


'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

const STEPS = [
  { key: 'business-details', label: 'Organization', number: 1 },
  { key: 'working-hours', label: 'Working Hours', number: 2 },
  { key: 'team-invite', label: 'Team Invite', number: 3 },
  { key: 'payment', label: 'Payment', number: 4 },
  { key: 'complete-setup', label: 'Complete', number: 5 },
];

const STEP_ROUTES: Record<string, string> = {
  '/onboarding/business-details': 'business-details',
  '/onboarding/working-hours': 'working-hours',
  '/onboarding/team-invite': 'team-invite',
  '/onboarding/payment': 'payment',
  '/onboarding/complete-setup': 'complete-setup',
};

const BACK_ROUTES: Record<string, string> = {
  'working-hours': '/onboarding/business-details',
  'team-invite': '/onboarding/working-hours',
  'payment': '/onboarding/team-invite',
  'complete-setup': '/onboarding/payment',
};

function StepSidebar({ currentStep }: { currentStep: string }) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <aside className="hidden w-72 shrink-0 border-r border-border bg-surface px-6 py-10 lg:block">
      <div className="mb-10">
        <span className="text-lg font-semibold tracking-tight text-primary">
          LeadFlow <span className="text-accent-hover">CRM</span>
        </span>
        <p className="mt-1 text-xs text-text-muted">Setting up your workspace</p>
      </div>

      <ol className="space-y-1">
        {STEPS.map((step, idx) => {
          const isActive = step.key === currentStep;
          const isCompleted = idx < currentIndex;

          return (
            <li key={step.key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`
                    flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold
                    transition-colors
                    ${isCompleted ? 'bg-primary text-white' : ''}
                    ${isActive ? 'bg-accent text-white' : ''}
                    ${!isCompleted && !isActive ? 'border border-border bg-border-light text-text-muted' : ''}
                  `}
                >
                  {isCompleted ? (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`my-1 h-8 w-px ${isCompleted ? 'bg-primary' : 'bg-border'}`}
                  />
                )}
              </div>
              <span
                className={`
                  pt-0.5 text-sm
                  ${isActive ? 'font-semibold text-text' : ''}
                  ${isCompleted ? 'text-text-secondary' : ''}
                  ${!isCompleted && !isActive ? 'text-text-muted' : ''}
                `}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function MobileStepBar({ currentStep }: { currentStep: string }) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="border-b border-border bg-surface px-4 py-3 lg:hidden">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary">
          Step {currentIndex + 1} of {STEPS.length}
        </span>
        <span className="text-xs font-semibold text-primary">
          {STEPS[currentIndex]?.label}
        </span>
      </div>
      <div className="flex gap-1.5">
        {STEPS.map((step, idx) => (
          <div
            key={step.key}
            className={`
              h-1.5 flex-1 rounded-full transition-colors
              ${idx < currentIndex ? 'bg-primary' : ''}
              ${idx === currentIndex ? 'bg-accent' : ''}
              ${idx > currentIndex ? 'bg-border' : ''}
            `}
          />
        ))}
      </div>
    </div>
  );
}

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentStep = STEP_ROUTES[pathname] || 'business-details';
  const backRoute = BACK_ROUTES[currentStep];

  return (
    <div className="flex min-h-screen bg-background">
      <StepSidebar currentStep={currentStep} />

      <div className="flex flex-1 flex-col">
        <MobileStepBar currentStep={currentStep} />

        <div className="flex flex-1 justify-center px-4 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-2xl">
            {backRoute && (
              <button
                type="button"
                onClick={() => router.push(backRoute)}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                Back
              </button>
            )}

            <div className="rounded-xl border border-border-light bg-surface p-6 shadow-sm sm:p-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}