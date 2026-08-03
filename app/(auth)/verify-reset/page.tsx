// 'use client';

// import { Suspense, useState } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { OtpInput } from '@/components/ui/OtpInput';
// import {Button} from '@/components/ui/Button';
// import {Alert} from '@/components/ui/Alert';
// import { verifyReset } from '@/services/auth.services';
// import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

// function VerifyResetForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const userId = searchParams.get('userId') || '';

//   const [code, setCode] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     try {
//       const response = await verifyReset(userId, code);
//       const resetToken = response.data.resetToken;
//       router.push(`/reset-password?token=${resetToken}`);
//     } catch (err: any) {
//       setError(err?.response?.data?.message || 'Invalid or expired code');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       {error && <Alert type="error" message={error} />}

//       <div className="text-center">
//         <h2 className="text-lg font-semibold text-text">Verify Reset Code</h2>
//         <p className="mt-1 text-sm text-text-muted">
//           Enter the 6-digit code sent to your email
//         </p>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         <OtpInput value={code} onChange={setCode} />

//         <Button type="submit" fullWidth isLoading={loading}>
//           Verify Code
//         </Button>
//       </form>

//       <p className="text-center text-sm text-text-secondary">
//         Did not receive code?{' '}
//         <a href="/forgot-password" className="text-primary hover:underline">
//           Resend
//         </a>
//       </p>
//     </>
//   );
// }

// export default function VerifyResetPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="flex justify-center py-8">
//           <LoadingSpinner />
//         </div>
//       }
//     >
//       <VerifyResetForm />
//     </Suspense>
//   );
// }


'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { OtpInput } from '@/components/ui/OtpInput';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { verifyReset } from '@/services/auth.services';
import { useResendOtp } from '@/hooks/useResendOtp';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const OTP_EXPIRY_SECONDS = 600;
const OTP_PURPOSE = 'forgot-password';

function otpStorageKey(userId: string) {
  return `otpExpiresAt:${userId || 'guest'}:${OTP_PURPOSE}`;
}

function getRemainingSeconds(storageKey: string): number {
  if (typeof window === 'undefined') return OTP_EXPIRY_SECONDS;
  const stored = Number(sessionStorage.getItem(storageKey));
  if (!stored || Number.isNaN(stored)) return OTP_EXPIRY_SECONDS;
  return Math.max(0, Math.floor((stored - Date.now()) / 1000));
}

function VerifyResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId') || '';

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(() => getRemainingSeconds(otpStorageKey(userId)));
  const [isExpired, setIsExpired] = useState(() => getRemainingSeconds(otpStorageKey(userId)) <= 0);

  const resendMutation = useResendOtp();

  useEffect(() => {
    const storageKey = otpStorageKey(userId);
    if (typeof window !== 'undefined' && !sessionStorage.getItem(storageKey)) {
      sessionStorage.setItem(storageKey, String(Date.now() + OTP_EXPIRY_SECONDS * 1000));
    }
    const timer = setInterval(() => {
      const remaining = getRemainingSeconds(storageKey);
      if (remaining <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
        setIsExpired(true);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isExpired) {
      setError('This code has expired. Please resend a new code.');
      setLoading(false);
      return;
    }

    try {
      const response = await verifyReset(userId, code);
      const resetToken = response.data?.resetToken;
      router.push(`/reset-password?token=${resetToken}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = useCallback(() => {
    if (!userId) {
      setError('Missing user ID. Please go back and try again.');
      return;
    }

    resendMutation.mutate(
      { userId, purpose: 'FORGOT_PASSWORD' },
      {
        onSuccess: (res) => {
          const expiryMs = res.data?.expiresAt
            ? new Date(res.data.expiresAt).getTime()
            : Date.now() + OTP_EXPIRY_SECONDS * 1000;
          sessionStorage.setItem(otpStorageKey(userId), String(expiryMs));
          setTimeLeft(Math.max(0, Math.floor((expiryMs - Date.now()) / 1000)));
          setIsExpired(false);
          setError('');
          setSuccess('A new code has been sent to your email.');
        },
        onError: (err: unknown) => {
          const apiErr = err as { response?: { data?: { message?: string } } };
          setError(apiErr?.response?.data?.message || 'Failed to resend code. Try again.');
        },
      },
    );
  }, [userId, resendMutation]);

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Check your email</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Enter the 6-digit code we sent to your email to reset your password.
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="space-y-6 mt-4">
        <OtpInput
          value={code}
          onChange={(val) => {
            setCode(val);
            setError('');
          }}
          error={error}
          disabled={loading || resendMutation.isPending || !!success}
        />

        <div className="text-center">
          {isExpired ? (
            <p className="text-sm text-error">Code expired</p>
          ) : (
            <p className="text-sm text-text-muted">
              Code expires in{' '}
              <span className="font-medium text-text">{formatTime(timeLeft)}</span>
            </p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={loading || resendMutation.isPending}
          disabled={code.length !== 6 || isExpired || !!success}
        >
          Verify Code
        </Button>
      </form>

      <div className="text-center mt-4">
        <button
          type="button"
          onClick={handleResend}
          disabled={resendMutation.isPending || !!success}
          className="text-sm font-medium text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {resendMutation.isPending ? 'Sending...' : 'Resend code'}
        </button>
      </div>
    </div>
  );
}

export default function VerifyResetPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      }
    >
      <VerifyResetForm />
    </Suspense>
  );
}