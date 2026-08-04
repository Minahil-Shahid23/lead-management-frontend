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

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { OtpInput } from '@/components/ui/OtpInput';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { verifyReset } from '@/services/auth.services';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function VerifyResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId') || '';

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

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

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Check your email</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Enter the 6-digit code we sent to your email to reset your password.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit} className="space-y-6 mt-4">
        <OtpInput value={code} onChange={setCode} />

        <Button type="submit" fullWidth isLoading={loading}>
          Verify Code
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary mt-4">
        Did not receive code?{' '}
        <a href="/forgot-password" className="text-primary hover:underline">
          Resend
        </a>
      </p>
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