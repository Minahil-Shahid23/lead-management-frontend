// 'use client';

// import { Suspense, useState } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import {Input} from '@/components/ui/Input';
// import {Button} from '@/components/ui/Button';
// import {Alert} from '@/components/ui/Alert';
// import { resetPassword } from '@/services/auth.services';
// import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

// function ResetPasswordForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const resetToken = searchParams.get('token') || '';

//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     if (newPassword !== confirmPassword) {
//       setError('Passwords do not match');
//       setLoading(false);
//       return;
//     }

//     try {
//       await resetPassword(resetToken, newPassword);
//       setSuccess('Password reset successfully!');
//       setTimeout(() => {
//         router.push('/login');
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

//       <div className="text-center">
//         <h2 className="text-lg font-semibold text-text">Reset Password</h2>
//         <p className="mt-1 text-sm text-text-muted">
//           Enter your new password
//         </p>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <Input
//           label="New Password"
//           type="password"
//           value={newPassword}
//           onChange={(e) => setNewPassword(e.target.value)}
//           placeholder="Enter new password"
//           required
//         />

//         <Input
//           label="Confirm Password"
//           type="password"
//           value={confirmPassword}
//           onChange={(e) => setConfirmPassword(e.target.value)}
//           placeholder="Confirm new password"
//           required
//         />

//         <Button type="submit" fullWidth isLoading={loading}>
//           Reset Password
//         </Button>
//       </form>

//       <p className="text-center text-sm text-text-secondary">
//         Remember your password?{' '}
//         <a href="/login" className="text-primary hover:underline">
//           Login
//         </a>
//       </p>
//     </>
//   );
// }

// export default function ResetPasswordPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="flex justify-center py-8">
//           <LoadingSpinner />
//         </div>
//       }
//     >
//       <ResetPasswordForm />
//     </Suspense>
//   );
// }


'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { resetPassword } from '@/services/auth.services';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function LockIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await resetPassword(resetToken, newPassword);
      setSuccess('Password reset successfully!');
      setTimeout(() => {
        router.push('/login');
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
        <h1 className="text-2xl font-semibold text-text">Set a new password</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Your new password must be different from previously used passwords.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <Input
          label="New Password"
          isPassword
          leftIcon={<LockIcon />}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
          required
        />

        <Input
          label="Confirm Password"
          isPassword
          leftIcon={<LockIcon />}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          required
        />

        <Button type="submit" fullWidth isLoading={loading}>
          Reset Password
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary mt-4">
        Remember your password?{' '}
        <a href="/login" className="text-primary hover:underline">
          Login
        </a>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}