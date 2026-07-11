'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCheckoutSession, useSkipPayment } from '@/hooks/onboarding/usePayment';
import { Alert } from '@/components/ui/Alert';

interface PaymentFormProps {
  onNext: () => void;
}

export default function PaymentForm({ onNext }: PaymentFormProps) {
  const [error, setError] = useState('');

  const { mutate: initializeCheckout, isPending: isProcessing } = useCheckoutSession();
  const { mutate: executeSkip, isPending: isSkipping } = useSkipPayment();

  const handleSkip = () => {
    setError('');

    executeSkip(undefined, {
      onSuccess: (res) => {
        if (res.data?.success || res.success) {
          onNext();
        }
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to skip payment step.');
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    initializeCheckout(
      { tier: 'PRO' },
      {
        onSuccess: (res) => {
          const url = res.data?.checkoutUrl;
          if (url) {
            window.location.href = url;
          }
        },
        onError: (err: any) => {
          setError(err.response?.data?.message || 'Failed to initialize Stripe session.');
        }
      }
    );
  };

  return (
    <div className="space-y-5 text-left">
      <div>
        <h3 className="text-lg font-bold text-text">Secure Billing</h3>
        <p className="text-xs text-text-muted mt-0.5">Activate your CRM subscription or proceed without payment.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Plan Banner */}
      <div className="bg-primary-light border border-primary-light rounded-lg p-4 flex justify-between items-center">
        <div>
          <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Plan Selected</p>
          <h4 className="text-base font-bold text-text">Agency Pro LMS</h4>
        </div>
        <div className="text-right">
          <p className="text-xl font-black text-primary">$49<span className="text-xs font-normal text-text-muted">/mo</span></p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-text-muted bg-border-light p-2.5 rounded-lg border border-border-light">
          Clicking Confirm & Pay will redirect you to Stripe Checkout to complete invoicing.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            fullWidth
            isLoading={isProcessing}
            disabled={isSkipping}
            className="h-11 text-base font-semibold"
          >
            {isProcessing ? 'Redirecting to Stripe...' : 'Confirm & Pay'}
          </Button>

          <button
            type="button"
            onClick={handleSkip}
            disabled={isProcessing || isSkipping}
            className="w-full text-center py-2 text-xs font-medium text-text-muted hover:text-text hover:underline transition-colors disabled:opacity-50"
          >
            {isSkipping ? 'Skipping...' : 'Skip Payment for Now'}
          </button>
        </div>
      </form>
    </div>
  );
}
