// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useQuery } from '@tanstack/react-query';
// import { api } from '@/lib/axios';
// import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
// import { useCompleteSetup } from '@/hooks/onboarding/useCompleteSetup';
// import { STEP_ROUTE, isStepAllowed } from '@/lib/onboarding-steps';
// import { Button } from '@/components/ui/Button';
// import { Alert } from '@/components/ui/Alert';
// import { useState } from 'react';

// export default function CompleteSetupPage() {
//   const router = useRouter();
//   const [error, setError] = useState('');

//   const { data, isLoading } = useQuery({
//     queryKey: ['onboarding-state'],
//     queryFn: async () => {
//       const res = await api.get('/onboarding');
//       return res.data.data;
//     },
//     staleTime: 30000,
//     retry: false,
//   });

//   const { mutate: finalizeSetup, isPending: isFinishing } = useCompleteSetup();

//   useEffect(() => {
//     if (isLoading || !data) return;
//     if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
//       router.replace('/dashboard');
//       return;
//     }
//     if (!isStepAllowed('/onboarding/complete-setup', data.currentStep as string)) {
//       const correctRoute = STEP_ROUTE[data.currentStep as string] || '/onboarding/business-details';
//       router.replace(correctRoute);
//     }
//   }, [data, isLoading, router]);

//   const handleCompleteSetup = () => {
//     setError('');
//     finalizeSetup(undefined, {
//       onSuccess: (res) => {
//         if (res.data?.status === 'COMPLETED' || (res as any).status === 'COMPLETED') {
//           window.location.href = '/dashboard';
//         }
//       },
//       onError: (err: any) => {
//         setError(err.response?.data?.message || 'Failed to complete setup.');
//       },
//     });
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-8">
//         <LoadingSpinner />
//       </div>
//     );
//   }

//   return (
//     <div className="text-center space-y-5">
//       {error && <Alert type="error" message={error} />}

//       <div className="space-y-2">
//         <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-success-light">
//           <svg className="h-7 w-7 text-success" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//           </svg>
//         </div>
//         <h3 className="text-xl font-bold text-text">Setup Almost Complete!</h3>
//         <p className="text-sm text-text-muted max-w-sm mx-auto">
//           All data nodes verified. Click below to initialize your application environment.
//         </p>
//       </div>

//       <Button
//         fullWidth
//         onClick={handleCompleteSetup}
//         isLoading={isFinishing}
//         className="h-12 text-base font-semibold"
//       >
//         Finish & Launch CRM
//       </Button>
//     </div>
//   );
// }


'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useCompleteSetup } from '@/hooks/onboarding/useCompleteSetup';
import { STEP_ROUTE, isStepAllowed } from '@/lib/onboarding-steps';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export default function CompleteSetupPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['onboarding-state'],
    queryFn: async () => {
      const res = await api.get('/onboarding');
      return res.data?.data;
    },
    staleTime: 30000,
    retry: false,
  });

  const { mutate: finalizeSetup, isPending: isFinishing } = useCompleteSetup();

  useEffect(() => {
    if (isLoading || isFetching || !data) return;
    if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
      router.replace('/dashboard');
      return;
    }
    if (!isStepAllowed('/onboarding/complete-setup', data.currentStep as string)) {
      const correctRoute = STEP_ROUTE[data.currentStep as string] || '/onboarding/business-details';
      router.replace(correctRoute);
    }
  }, [data, isLoading, isFetching, router]);

  const handleCompleteSetup = () => {
    setError('');
    finalizeSetup(undefined, {
      onSuccess: (res) => {
        if (res.data?.status === 'COMPLETED' || (res as any).status === 'COMPLETED') {
          window.location.href = '/dashboard';
        }
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to complete setup.');
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="text-center space-y-6">
      {error && <Alert type="error" message={error} />}

      <div className="space-y-2">
        <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-primary-light">
          <svg className="h-7 w-7 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-text">Almost there</h2>
        <p className="text-sm text-text-secondary max-w-sm mx-auto">
          Everything's set up and ready. Click below to launch your workspace.
        </p>
      </div>

      <Button
        fullWidth
        onClick={handleCompleteSetup}
        isLoading={isFinishing}
      >
        Finish & Launch CRM
      </Button>
    </div>
  );
}