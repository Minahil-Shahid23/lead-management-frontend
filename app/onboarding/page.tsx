'use client';

import { useState } from 'react';
import BusinessForm from '@/components/onboarding/BusinessForm';
import HoursForm from '@/components/onboarding/HoursForm'; 
import TeamInviteForm from '@/components/onboarding/TeamInviteForm';
import PaymentForm from '@/components/onboarding/PaymentForm'; // 👈 Naya PaymentForm Import Kiya
import { useCompleteSetup } from '@/hooks/onboarding/useCompleteSetup'; // 👈 Naya Mutation Hook

// 🎯 Pipeline Steps Setup (Included PAYMENT)
type StepType = 'ORGANIZATION' | 'WORKING_HOURS' | 'TEAM_INVITE' | 'PAYMENT' | 'COMPLETE_SETUP';

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState<StepType>('ORGANIZATION');

  // 🚀 Final Step Hook Integration
  const { mutate: finalizeSetup, isPending: isFinishing } = useCompleteSetup();

  // 🏁 FINAL STEP SUBMIT TRIGGER
  const handleCompleteSetup = () => {
    finalizeSetup(undefined, {
      onSuccess: (res) => {
        // Backend key mapping resolution code context
        if (res.data?.status === 'COMPLETED' || (res as any).status === 'COMPLETED') {
          alert('Onboarding setup absolute done! Redirecting...');
          window.location.href = '/dashboard'; 
        }
      },
      onError: (err: any) => {
        alert(err.response?.data?.message || 'Failed to complete setup gate checks.');
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">LeadFlow CRM</h2>
        <p className="mt-2 text-sm text-gray-600">Onboarding Configuration Pipeline</p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl rounded-xl border border-gray-100 transition-all">
          
          {/* Step 1: Business Organization Setup */}
          {currentStep === 'ORGANIZATION' && (
            <BusinessForm onNext={() => setCurrentStep('WORKING_HOURS')} />
          )}
          
          {/* Step 2: Real Working Hours Setup */}
          {currentStep === 'WORKING_HOURS' && (
            <HoursForm 
              onBack={() => setCurrentStep('ORGANIZATION')} 
              onNext={() => setCurrentStep('TEAM_INVITE')} 
            />
          )}

          {/* Step 3: Team Invitations */}
          {currentStep === 'TEAM_INVITE' && (
            <TeamInviteForm onNext={() => setCurrentStep('PAYMENT')} /> 
          )}

          {/* 💳 Step 4: Secure Billing Integration */}
          {currentStep === 'PAYMENT' && (
            <PaymentForm 
              onBack={() => setCurrentStep('TEAM_INVITE')} 
              onNext={() => setCurrentStep('COMPLETE_SETUP')} 
            />
          )}

          {/* 🏁 Step 5: Final Verification Gate */}
          {currentStep === 'COMPLETE_SETUP' && (
            <div className="text-black text-center p-4 space-y-4">
              <p className="font-bold text-xl text-green-600 mb-1">🎉 Setup Almost Complete!</p>
              <p className="text-xs text-gray-500">
                All data nodes verified by pipeline database. Click below to initialize your application environment.
              </p>
              <button 
                onClick={handleCompleteSetup}
                disabled={isFinishing}
                className="w-full bg-green-600 text-white py-3 rounded-md text-base font-bold shadow-md hover:bg-green-700 transition disabled:opacity-50"
              >
                {isFinishing ? 'Initializing Dashboard...' : 'Finish & Launch CRM 🚀'}
              </button>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}