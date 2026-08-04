'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { OtpInput } from '@/components/ui/OtpInput';
import {Button} from '@/components/ui/Button';
import {Alert} from '@/components/ui/Alert';
import { verifyReset } from '@/services/auth.services';

export default function VerifyResetPage() {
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
      const resetToken = response.data.resetToken;
      router.push(`/reset-password?token=${resetToken}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">Verify Reset Code</h1>
        <p className="text-gray-500 text-center mb-6">
          Enter the 6-digit code sent to your email
        </p>

        {error && <Alert type="error" message={error} />}



        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <OtpInput value={code} onChange={setCode} />

<Button type="submit" isLoading={loading} className="w-full">
  Verify Code
</Button>
        </form>

        <p className="text-center mt-4 text-sm text-gray-600">
          Did not receive code?{' '}
          <a href="/forgot-password" className="text-blue-600 hover:underline">
            Resend
          </a>
        </p>
      </div>
    </div>
  );
}