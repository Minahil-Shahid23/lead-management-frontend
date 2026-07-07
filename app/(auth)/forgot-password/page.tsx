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
  <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
    
    <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md h-auto border border-gray-100">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">Forgot Password</h2>
      <p className="text-gray-500 text-center text-sm mb-6">
        Enter your email to receive a reset code
      </p>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <Button type="submit" isLoading={loading} className="w-full">
          Send Reset Code
        </Button>
      </form>

      <p className="text-center mt-6 text-sm text-gray-600">
        Remember your password?{' '}
        <a href="/login" className="text-blue-600 hover:underline font-medium">
          Login
        </a>
      </p>
    </div>
  </div>
);
}