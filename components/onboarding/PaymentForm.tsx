'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCheckoutSession, useSkipPayment } from '@/hooks/onboarding/usePayment';
import { Alert } from '@/components/ui/Alert';

interface PaymentFormProps {
  onNext: () => void;
}

// 1. Asli plans ka data array jo screen par options banayega
const PLANS = [
  { id: 'STARTER', name: 'Starter LMS', price: '$29', desc: 'Best for small teams and startups' },
  { id: 'PRO', name: 'Agency Pro LMS', price: '$49', desc: 'Most popular choice for growing businesses' },
  { id: 'ENTERPRISE', name: 'Enterprise LMS', price: '$99', desc: 'Advanced features for large setups' }
];

export default function PaymentForm({ onNext }: PaymentFormProps) {
  const [error, setError] = useState('');
  
  // 2. Selected plan ki state bani (Default humne PRO rakh li)
  const [selectedPlan, setSelectedPlan] = useState('PRO');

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

    // 3. Yahan humne dummy data hata kar dynamic selectedPlan bhej diya
    initializeCheckout(
      { tier: selectedPlan },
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
        <h3 className="text-lg font-bold text-text">Choose Your Plan & Billing</h3>
        <p className="text-xs text-text-muted mt-0.5">Select the perfect subscription plan for your workspace.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* 4. Plans Render Loop (Dummy Banner khatam, Dynamic list shuru) */}
      <div className="space-y-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            onClick={() => setSelectedPlan(plan.id)}
            className={`cursor-pointer border rounded-xl p-4 flex justify-between items-center transition-all ${
              selectedPlan === plan.id
                ? 'bg-primary-light border-primary ring-2 ring-primary/20 shadow-sm'
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="plan-selection"
                checked={selectedPlan === plan.id}
                onChange={() => setSelectedPlan(plan.id)}
                className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
              />
              <div>
                <h4 className="text-sm font-bold text-text">{plan.name}</h4>
                <p className="text-[11px] text-text-muted">{plan.desc}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-primary">
                {plan.price}
                <span className="text-[10px] font-normal text-text-muted">/mo</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-text-muted bg-border-light p-2.5 rounded-lg border border-border-light">
          Clicking Confirm & Pay will redirect you to Stripe Checkout for the <span className="font-bold text-text">{PLANS.find(p => p.id === selectedPlan)?.name}</span>.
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