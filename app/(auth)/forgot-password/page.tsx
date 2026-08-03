// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import {Input} from '@/components/ui/Input';
// import {Button} from '@/components/ui/Button';
// import {Alert} from '@/components/ui/Alert';
// import { forgotPassword } from '@/services/auth.services';

// export default function ForgotPasswordPage() {
//   const router = useRouter();
//   const [email, setEmail] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     try {
//       const response = await forgotPassword(email);
//       setSuccess('OTP sent to your email!');
//       setTimeout(() => {
//         router.push(`/verify-reset?userId=${response.data.userId}`);
//       }, 1500);
//     } catch (err: any) {
//       setError(err?.response?.data?.message || 'Something went wrong');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       {error && <Alert type="error" message={error} />}
//       {success && <Alert type="success" message={success} />}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <Input
//           label="Email"
//           type="email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           placeholder="Enter your email"
//           required
//         />

//         <Button type="submit" fullWidth isLoading={loading}>
//           Send Reset Code
//         </Button>
//       </form>

//       <p className="text-center text-sm text-text-secondary">
//         Remember your password?{' '}
//         <a href="/login" className="text-primary hover:underline font-medium">
//           Login
//         </a>
//       </p>
//     </>
//   );
// }


'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { forgotPassword } from '@/services/auth.services';

function MailIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await forgotPassword(email);
      const userId = response.data?.userId;
      const expiresAt = response.data?.expiresAt;
      setSuccess('OTP sent to your email!');
      if (userId) {
        const expiryMs = expiresAt
          ? new Date(expiresAt).getTime()
          : Date.now() + 10 * 60 * 1000;
        sessionStorage.setItem(`otpExpiresAt:${userId}:forgot-password`, String(expiryMs));
      }
      setTimeout(() => {
        router.push(`/verify-reset?userId=${userId}`);
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Forgot password?</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Enter the email linked to your account and we&apos;ll send you a reset code.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          leftIcon={<MailIcon />}
          required
        />

        <Button type="submit" fullWidth isLoading={loading}>
          Send Reset Code
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary mt-4">
        Remember your password?{' '}
        <a href="/login" className="text-primary hover:underline font-medium">
          Login
        </a>
      </p>
    </div>
  );
}