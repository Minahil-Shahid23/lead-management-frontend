'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { STEP_ROUTE } from '@/lib/onboarding-steps';

export default function OnboardingRedirectPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['onboarding-state'],
    queryFn: async () => {
      const res = await api.get('/onboarding');
      return res.data?.data;
    },
    staleTime: 30000,
    retry: false,
  });

  useEffect(() => {
    if (isLoading || !data) return;
    if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
      router.replace('/dashboard');
      return;
    }
    const step = data.currentStep as string;
    const route = STEP_ROUTE[step] || '/onboarding/business-details';
    router.replace(route);
  }, [data, isLoading, router]);

  return (
    <div className="flex justify-center py-8 bg-bg">
      <LoadingSpinner />
    </div>
  );
}
