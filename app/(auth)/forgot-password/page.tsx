'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {Input} from '@/components/ui/Input';
import {Button} from '@/components/ui/Button';
import {Alert} from '@/components/ui/Alert';
import { forgotPassword } from '@/services/auth.services';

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
      setSuccess('OTP sent to your email!');
      setTimeout(() => {
        router.push(`/verify-reset?userId=${response.data.userId}`);
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <Button type="submit" fullWidth isLoading={loading}>
          Send Reset Code
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary">
        Remember your password?{' '}
        <a href="/login" className="text-primary hover:underline font-medium">
          Login
        </a>
      </p>
    </>
  );
}
