'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCheckoutSession, useSkipPayment } from '@/hooks/onboarding/usePayment';
import { Alert } from '@/components/ui/Alert';
import { createSubscriptionSession } from '@/services/settings.service';

interface BillingFormProps {
  initialPlan?: string;
  onSuccess?: () => void;
  isSettingsMode?: boolean;
}

const PLANS = [
  { id: 'STARTER', name: 'Starter LMS', price: '$29', desc: 'Best for small teams and startups' },
  { id: 'PRO', name: 'Agency Pro LMS', price: '$49', desc: 'Most popular choice for growing businesses', badge: 'Most Popular' },
  { id: 'ENTERPRISE', name: 'Enterprise LMS', price: '$99', desc: 'Advanced features for large setups' }
];

export default function BillingForm({ initialPlan = 'PRO', onSuccess, isSettingsMode = false }: BillingFormProps) {
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const { mutate: initializeCheckout, isPending: isOnboardingProcessing } = useCheckoutSession();
  const { mutate: executeSkip, isPending: isOnboardingSkipping } = useSkipPayment();

  const handleSkip = () => {
    setError('');

    // 🟢 Settings Page Flow: Skip is not applicable in settings mode
    if (isSettingsMode) {
      alert('Skip option is only available during initial onboarding.');
      return;
    }

    // 🟡 Initial Onboarding Flow
    executeSkip(undefined, {
      onSuccess: (res) => {
        if (res.data?.success || res.success) {
          alert('Payment skipped successfully!');
          onSuccess?.();
        }
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to skip payment step.');
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 🟢 Settings Page Flow: Direct POST to Settings API for subscription session
    if (isSettingsMode) {
      setIsSavingSettings(true);
      try {
        const response = await createSubscriptionSession({ tier: selectedPlan });
        const url = response.data?.checkoutUrl;
        if (url) {
          window.location.href = url;
        } else {
          alert('Subscription session created successfully!');
          onSuccess?.();
        }
      } catch (error: any) {
        setError(error.response?.data?.message || error.response?.data?.error || 'Failed to create subscription session.');
      } finally {
        setIsSavingSettings(false);
      }
      return;
    }

    // 🟡 Initial Onboarding Flow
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

  const isProcessing = isSettingsMode ? isSavingSettings : isOnboardingProcessing;
  const isSkipping = isSettingsMode ? false : isOnboardingSkipping;

  return (
    <div className="space-y-5 text-left">
      <div>
        <h2 className="text-xl font-semibold text-text">Billing & Subscription</h2>
        <p className="mt-1 text-sm text-text-secondary">Manage your subscription plan.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="space-y-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            onClick={() => setSelectedPlan(plan.id)}
            className={`relative cursor-pointer border rounded-xl p-4 flex justify-between items-center transition-all ${
              selectedPlan === plan.id
                ? 'bg-primary-light border-primary ring-2 ring-primary-ring/20 shadow-sm'
                : 'bg-surface border-border hover:border-text-muted'
            }`}
          >
            {plan.badge && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">
                {plan.badge}
              </span>
            )}
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="plan-selection"
                checked={selectedPlan === plan.id}
                onChange={() => setSelectedPlan(plan.id)}
                className="h-4 w-4 border-border text-primary focus:ring-primary-ring accent-primary"
              />
              <div>
                <h3 className="text-sm font-semibold text-text">{plan.name}</h3>
                <p className="text-xs text-text-muted">{plan.desc}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-primary">
                {plan.price}
                <span className="text-xs font-normal text-text-muted">/mo</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-text-muted bg-border-light p-2.5 rounded-lg border border-border-light">
          Clicking Confirm & Pay will redirect you to Stripe Checkout for the <span className="font-semibold text-text">{PLANS.find(p => p.id === selectedPlan)?.name}</span>.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            fullWidth
            isLoading={isProcessing}
            disabled={isSkipping}
          >
            {isProcessing ? 'Redirecting to Stripe...' : 'Confirm & Pay'}
          </Button>

          <button
            type="button"
            onClick={handleSkip}
            disabled={isProcessing || isSkipping}
            className="w-full text-center py-2 text-xs font-medium text-text-muted hover:text-text transition-colors disabled:opacity-50"
          >
            {isSkipping ? 'Skipping...' : 'Skip Payment for Now'}
          </button>
        </div>
      </form>
    </div>
  );
}
