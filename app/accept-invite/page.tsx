"use client";

import { Suspense, useState, FormEvent, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import {
  validateInvitationToken,
  acceptInvitation,
} from "@/services/invitation.services";
import { Input } from "@/components/ui/Input";
import PhoneInput from "@/components/ui/PhoneInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const token = searchParams.get("token") || "";

  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [invitedEmail, setInvitedEmail] = useState("");
  const [invitedRole, setInvitedRole] = useState<"ADMIN" | "SALES_AGENT" | "">("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isValidating, setIsValidating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
      return;
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (!token) {
      setIsValidating(false);
      return;
    }

    const validate = async () => {
      try {
        const res = await validateInvitationToken(token);
        setInvitedEmail(res.data.email);
        setInvitedRole(res.data.role);
      } catch (err: unknown) {
        const apiErr = err as {
          response?: { data?: { message?: string } };
        };
        setError(apiErr?.response?.data?.message || "Invalid or expired invitation");
      } finally {
        setIsValidating(false);
      }
    };

    validate();
  }, [token]);

  if (authLoading || isValidating) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="space-y-4">
        <Alert type="error" message="No invitation token found. Please check the invitation link." />
        <Button fullWidth onClick={() => router.push("/login")}>
          Go to Login
        </Button>
      </div>
    );
  }

  if (!invitedEmail) {
    return (
      <div className="space-y-4">
        <Alert type="error" message={error || "This invitation is invalid or has expired."} />
        <Button fullWidth onClick={() => router.push("/login")}>
          Go to Login
        </Button>
      </div>
    );
  }

  function validate(): string | null {
    if (!fullName.trim()) return "Full name is required";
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
      await acceptInvitation({
        token,
        password,
        fullName: fullName.trim(),
        ...(phone && { phone }),
      });
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
      };
      setError(apiErr?.response?.data?.message || "Failed to accept invitation");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert type="error" message={error} onClose={() => setError("")} />
      )}
      {success && <Alert type="success" message={success} />}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-text-secondary">Email</label>
        <input
          type="email"
          value={invitedEmail}
          disabled
          className="block w-full rounded-lg border border-border bg-border-light px-3 py-2.5 text-sm text-text-muted"
        />
      </div>

      <Input
        label="Full Name"
        placeholder="Enter your full name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        autoComplete="name"
        required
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

      <PhoneInput
        label="Phone Number"
        value={phone}
        onChange={setPhone}
        placeholder="3001234567"
      />

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        Accept Invitation
      </Button>
    </form>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-surface p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text">LeadFlow CRM</h1>
          <p className="mt-1 text-sm text-text-muted">Accept Invitation</p>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          }
        >
          <AcceptInviteForm />
        </Suspense>
      </div>
    </div>
  );
}
