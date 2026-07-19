'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import BusinessForm from '@/components/onboarding/BusinessForm';
import { STEP_ROUTE, isStepAllowed } from '@/lib/onboarding-steps';

export default function BusinessDetailsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['onboarding-state'],
    queryFn: async () => {
      const res = await api.get('/onboarding');
      return res.data?.data;
    },
    staleTime: 0,
    retry: false,
  
  });

  // useEffect(() => {
  //   if (isLoading || !data) return;
  //   if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
  //     router.replace('/dashboard');
  //     return;
  //   }
  //   if (!isStepAllowed('/onboarding/business-details', data.currentStep as string)) {
  //     const correctRoute = STEP_ROUTE[data.currentStep as string] || '/onboarding/business-details';
  //     router.replace(correctRoute);
  //   }
  // }, [data, isLoading, router]);

  // if (isLoading) {
  //   return (
  //     <div className="flex justify-center py-8">
  //       <LoadingSpinner />
  //     </div>
  //   );
  // }

  useEffect(() => {
    if (isLoading || !data) return;
    console.log('DATA:', data);
    console.log('currentStep:', data.currentStep);
    console.log('isStepAllowed result:', isStepAllowed('/onboarding/business-details', data.currentStep));
    
    if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
      router.replace('/dashboard');
      return;
    }
    if (!isStepAllowed('/onboarding/business-details', data.currentStep as string)) {
      const correctRoute = STEP_ROUTE[data.currentStep as string] || '/onboarding/business-details';
      console.log('Redirecting to:', correctRoute);
      router.replace(correctRoute);
    }
  }, [data, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <BusinessForm onNext={() => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-state'] });
      router.push('/onboarding/working-hours');
    }} />
  );
}
