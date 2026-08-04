"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLogin } from "@/hooks/useLogin";
import { useGuestGuard } from "@/hooks/useAuth";
import { getSetupStatus } from "@/services/auth.services";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function LoginPage() {
  const router = useRouter();
  const { isLoading: authLoading } = useGuestGuard();
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const loginMutation = useLogin();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await getSetupStatus();
        if (!res.data.setupComplete) {
          router.replace("/setup");
          return;
        }
      } catch {
        router.replace("/setup");
        return;
      }
      setCheckingSetup(false);
    };
    check();
  }, [router]);

  if (authLoading || checkingSetup) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  function validate(): string | null {
    if (!email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
    if (!password) return "Password is required";
    return null;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    loginMutation.mutate(
      { email: email.trim().toLowerCase(), password },
      {
        onSuccess: (res) => {
          if (res.data?.userId) {
            router.push(
              `/verify-otp?userId=${res.data.userId}&purpose=login`,
            );
          }
        },
        onError: (err: unknown) => {
          const apiErr = err as {
            response?: { data?: { message?: string; statusCode?: number } };
          };
          const code = apiErr?.response?.data?.statusCode;
          const msg = apiErr?.response?.data?.message || "Login failed";
          if (code === 403) {
            setError(
              "Your email has not been verified yet. Please check your email for the verification code.",
            );
          } else if (code === 401) {
            setError("Invalid email or password");
          } else {
            setError(msg);
          }
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert type="error" message={error} onClose={() => setError("")} />
      )}

      <Input
        label="Email"
        type="email"
        placeholder="example@gmail.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />

      <div>
        <Input
          label="Password"
          isPassword
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        {/* Password input ke just neeche right side par link */}
        <div className="flex justify-end mt-1.5">
          <Link 
            href="/forgot-password" 
            className="text-xs font-medium text-blue-600 hover:text-blue-500 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <Button
        type="submit"
        fullWidth
        isLoading={loginMutation.isPending}
      >
        Sign In
      </Button>

      <p className="text-center text-sm text-gray-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
          Create one
        </Link>
      </p>
    </form>
  );
}