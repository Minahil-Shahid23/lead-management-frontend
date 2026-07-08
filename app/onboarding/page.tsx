'use client';

import { useState } from 'react';
import BusinessForm from '@/components/onboarding/BusinessForm';
import PaymentForm from '@/components/onboarding/PaymentForm';
import TeamInviteForm from '@/components/onboarding/TeamInviteForm';
import LeadImportForm from '@/components/onboarding/LeadImportForm'; // 👈 Import kiya
import axios from 'axios';

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState<'ORGANIZATION' | 'PAYMENT' | 'TEAM_INVITE' | 'LEAD_IMPORT' | 'COMPLETE_SETUP'>('ORGANIZATION');
  const [isFinishing, setIsFinishing] = useState(false);

  // 🏁 FINAL STEP 5 SUBMIT TRIGGER
  const handleCompleteSetup = async () => {
    setIsFinishing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3000/api/v1/onboarding/complete',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.data?.status === 'COMPLETED') {
        alert('Onboarding setup absolute done! Redirecting...');
        window.location.href = '/dashboard'; // Direct proxy evaluate karega aur dashboard khul jayega
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete setup gate checks.');
    } finally {
      setIsFinishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">LeadFlow CRM</h2>
        <p className="mt-2 text-sm text-gray-600">Onboarding Configuration Pipeline</p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl rounded-xl border border-gray-100 transition-all">
          
          {currentStep === 'ORGANIZATION' && (
            <BusinessForm onNext={() => setCurrentStep('PAYMENT')} />
          )}
          
          {currentStep === 'PAYMENT' && (
            <PaymentForm onBack={() => setCurrentStep('ORGANIZATION')} onNext={() => setCurrentStep('TEAM_INVITE')} />
          )}

          {currentStep === 'TEAM_INVITE' && (
            <TeamInviteForm onNext={() => setCurrentStep('LEAD_IMPORT')} />
          )}

          {/* 🔥 Step 4: Real Lead Import Form */}
          {currentStep === 'LEAD_IMPORT' && (
            <LeadImportForm onNext={() => setCurrentStep('COMPLETE_SETUP')} />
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
                className="w-full bg-green-600 text-white py-3 rounded-md text-base font-bold shadow-md hover:bg-green-700 transition"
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