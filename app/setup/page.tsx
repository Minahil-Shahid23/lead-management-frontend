"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { setupAdmin, getSetupStatus } from "@/services/auth.services";
import { Input } from "@/components/ui/Input";
import PhoneInput from "@/components/ui/PhoneInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function SetupPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await getSetupStatus();
        if (res.data.setupComplete) {
          router.replace("/login");
          return;
        }
      } catch {
        // Backend unreachable — show setup form anyway
      }
      setCheckingStatus(false);
    };
    check();
  }, [router]);

  if (authLoading || checkingStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    router.replace("/dashboard");
    return null;
  }

  function validate(): string | null {
    if (!fullName.trim()) return "Full name is required";
    if (!email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
    if (!/[0-9]/.test(password)) return "Password must contain at least one number";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await setupAdmin({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        ...(phone && { phone }),
      });
      const userId = res.data?.userId;
      setSuccess("Admin account created! Redirecting to verify your email...");
      setTimeout(() => router.push(`/verify-otp?userId=${userId}&purpose=setup`), 2000);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string; statusCode?: number } };
      };
      const msg = apiErr?.response?.data?.message || "Setup failed";
      const code = apiErr?.response?.data?.statusCode;
      if (code === 403) {
        setError("Setup has already been completed. Redirecting...");
        setTimeout(() => router.push("/login"), 1500);
      } else if (code === 409) {
        setError("An account with this email already exists");
      } else {
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-surface p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text">LeadFlow CRM</h1>
          <p className="mt-1 text-sm text-text-muted">Initial Setup</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert type="error" message={error} onClose={() => setError("")} />
          )}
          {success && <Alert type="success" message={success} />}

          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <PhoneInput
            label="Phone Number"
            value={phone}
            onChange={(val) => { setPhone(val); setPhoneError(''); }}
            placeholder="3001234567"
            error={phoneError}
          />

          <Input
            label="Password"
            isPassword
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Create Admin Account
          </Button>
        </form>
      </div>
    </div>
  );
}
