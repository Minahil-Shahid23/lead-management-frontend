'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCheckoutSession, useSkipPayment } from '@/hooks/onboarding/usePayment';

interface PaymentFormProps {
  onBack: () => void;
  onNext: () => void; 
}

export default function PaymentForm({ onBack, onNext }: PaymentFormProps) {
  const [error, setError] = useState('');

  // 🚀 TanStack Hooks integration
  const { mutate: initializeCheckout, isPending: isProcessing } = useCheckoutSession();
  const { mutate: executeSkip, isPending: isSkipping } = useSkipPayment();

  // ⏭️ Handle Skip Event
  const handleSkip = () => {
    setError('');
    
    executeSkip(undefined, {
      onSuccess: (res) => {
        if (res.data?.success || res.success) {
          onNext(); // Proceed to completion state
        }
      },
      onError: (err: any) => {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to skip payment step.');
      }
    });
  };

  // 💳 Handle Real Stripe Checkout Flow
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    initializeCheckout(
      { tier: 'PRO' },
      {
        onSuccess: (res) => {
          // Check backend alignment schema context path
          const url = res.data?.checkoutUrl;
          if (url) {
            window.location.href = url; // Secure Stripe Redirect redirection link
          }
        },
        onError: (err: any) => {
          console.error(err);
          setError(err.response?.data?.message || 'Failed to initialize Stripe session.');
        }
      }
    );
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-gray-900">Secure Billing</h3>
        <p className="text-xs text-gray-500 mt-0.5">Activate your CRM subscription or choose to proceed without payment.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      {/* 💳 Order Info Banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex justify-between items-center shadow-sm">
        <div>
          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Plan Selected</p>
          <h4 className="text-base font-bold text-gray-800">Agency Pro LMS</h4>
        </div>
        <div className="text-right">
          <p className="text-xl font-black text-blue-600">$49<span className="text-xs font-normal text-gray-500">/mo</span></p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded border border-gray-100">
          🔒 Clicking &apos;Confirm & Pay&apos; will securely redirect you to Stripe Checkout platform to securely finish the invoicing process.
        </p>

        {/* Action Controls */}
        <div className="flex flex-col gap-3 pt-2">
          <div className="flex gap-3">
            <Button 
              type="button" 
              variant="outline"
              onClick={onBack} 
              disabled={isProcessing || isSkipping}
              className="w-1/3 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 h-11 text-sm font-semibold"
            >
              Back
            </Button>
            
            <Button 
              type="submit" 
              isLoading={isProcessing} 
              disabled={isSkipping}
              className="flex-1 h-11 text-base font-semibold shadow-md bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isProcessing ? 'Redirecting to Stripe...' : 'Confirm & Pay'}
            </Button>
          </div>

          {/* ⏭️ Dynamic Skip Action */}
          <button
            type="button"
            onClick={handleSkip}
            disabled={isProcessing || isSkipping}
            className="w-full text-center py-2 text-xs font-medium text-gray-500 hover:text-gray-800 hover:underline transition disabled:opacity-50"
          >
            {isSkipping ? 'Skipping pipeline phase...' : 'Skip Payment for Now ⏭️'}
          </button>
        </div>
      </form>
    </div>
  );
}