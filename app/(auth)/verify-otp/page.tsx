
"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVerifyEmail } from "@/hooks/useVerifyEmail";
import { useResendOtp } from "@/hooks/useResendOtp";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/axios";
import { STEP_ROUTE } from "@/lib/onboarding-steps";
import { OtpInput } from "@/components/ui/OtpInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const OTP_EXPIRY_SECONDS = 600;

function otpStorageKey(userId: string, purpose: string) {
  return `otpExpiresAt:${userId || "guest"}:${purpose || "register"}`;
}

function getRemainingSeconds(storageKey: string): number {
  if (typeof window === "undefined") return OTP_EXPIRY_SECONDS;
  const stored = Number(sessionStorage.getItem(storageKey));
  if (!stored || Number.isNaN(stored)) return OTP_EXPIRY_SECONDS;
  return Math.max(0, Math.floor((stored - Date.now()) / 1000));
}

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") || "";
  const purpose = searchParams.get("purpose") || "";
  const emailFailed = searchParams.get("emailFailed") === "true";
  const { setAuth, isLoading: authLoading } = useAuth();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timeLeft, setTimeLeft] = useState(() =>
    getRemainingSeconds(otpStorageKey(userId, purpose)),
  );
  const [isExpired, setIsExpired] = useState(
    () => getRemainingSeconds(otpStorageKey(userId, purpose)) <= 0,
  );

  const verifyEmailMutation = useVerifyEmail();
  const resendMutation = useResendOtp();
  const isPending =
    verifyEmailMutation.isPending || resendMutation.isPending;

  useEffect(() => {
    const storageKey = otpStorageKey(userId, purpose);
    if (typeof window !== "undefined" && !sessionStorage.getItem(storageKey)) {
      sessionStorage.setItem(
        storageKey,
        String(Date.now() + OTP_EXPIRY_SECONDS * 1000),
      );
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
  }, [userId, purpose]);

  const handleVerify = useCallback(() => {
    if (!code || code.length !== 6) {
      setError("Please enter the complete 6-digit code");
      return;
    }
    if (!userId) {
      setError("Missing user ID. Please go back and try again.");
      return;
    }
    if (isExpired) {
      setError("This code has expired. Please try logging in again.");
      return;
    }

    setError("");

    const mutation = verifyEmailMutation;

    mutation.mutate(
      { userId, code },
      {
        onSuccess: async (res) => {
          if (!res.data) {
            setError("Verification failed: no data received");
            return;
          }
          const { accessToken, refreshToken, user } = res.data;

          setAuth(user, accessToken, refreshToken);

          setSuccess("Verified successfully! Redirecting...");

          try {
            const onboardingRes = await api.get('/onboarding');
            const onboarding = onboardingRes.data?.data;
            if (onboarding.status === 'COMPLETED' || onboarding.currentStep === 'DONE') {
              router.push('/dashboard');
            } else {
              const route = STEP_ROUTE[onboarding.currentStep as string] || '/onboarding/business-details';
              router.push(route);
            }
          } catch {
            router.push('/dashboard');
          }
        },
        onError: (err: unknown) => {
          const apiErr = err as {
            response?: { data?: { message?: string; statusCode?: number } };
          };
          const codeStatus = apiErr?.response?.data?.statusCode;
          const msg = apiErr?.response?.data?.message || "Verification failed";

          if (codeStatus === 429) {
            setError(
              "Too many incorrect attempts. Please wait and try logging in again.",
            );
          } else if (codeStatus === 400) {
            setError("Invalid or expired code. Please try again.");
          } else {
            setError(msg);
          }
        },
      },
    );
  }, [
    code,
    userId,
    purpose,
    isExpired,
    verifyEmailMutation,
    setAuth,
    router,
  ]);

  const handleResend = useCallback(() => {
    const apiPurpose =
      purpose === "login"
        ? "LOGIN"
        : purpose === "register" || purpose === "setup"
          ? "REGISTER"
          : purpose === "forgot-password" || purpose === "forgotPassword"
            ? "FORGOT_PASSWORD"
            : null;
    if (!apiPurpose) {
      setError("Cannot resend code for this flow. Please go back and try again.");
      return;
    }

    resendMutation.mutate(
      { userId, purpose: apiPurpose as "LOGIN" | "REGISTER" | "FORGOT_PASSWORD" },
      {
        onSuccess: (res) => {
          const expiryMs = res.data?.expiresAt
            ? new Date(res.data.expiresAt).getTime()
            : Date.now() + OTP_EXPIRY_SECONDS * 1000;
          sessionStorage.setItem(otpStorageKey(userId, purpose), String(expiryMs));
          setTimeLeft(Math.max(0, Math.floor((expiryMs - Date.now()) / 1000)));
          setIsExpired(false);
          setError("");
          setSuccess("A new code has been sent to your email.");
        },
        onError: (err: unknown) => {
          const apiErr = err as {
            response?: { data?: { message?: string } };
          };
          setError(
            apiErr?.response?.data?.message || "Failed to resend code. Try again.",
          );
        },
      },
    );
  }, [userId, purpose, resendMutation]);

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  if (authLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="space-y-4">
        <Alert
          type="error"
          message="Invalid verification link. Please start the registration or login process again."
        />
        <Button fullWidth onClick={() => router.push("/login")}>
          Go to Login
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">
          {purpose === "login" ? "Verify it's you" : "Verify your email"}
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          {purpose === "setup"
            ? emailFailed
              ? "Enter the 6-digit code to complete setup."
              : "Enter the code sent to your admin email to complete setup."
            : "Enter the 6-digit code we sent to your email."}
        </p>
      </div>

      <div className="space-y-6">
        {emailFailed && (
          <Alert
            type="warning"
            message="Your account was created, but the verification email could not be sent. Please check your connection and use 'Resend code' to try again."
          />
        )}
        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}
        {success && <Alert type="success" message={success} />}

        <OtpInput
          value={code}
          onChange={(val) => {
            setCode(val);
            setError("");
          }}
          error={error}
          disabled={isPending || !!success}
        />

        <div className="text-center">
          {isExpired ? (
            <p className="text-sm text-error">Code expired</p>
          ) : (
            <p className="text-sm text-text-muted">
              Code expires in{" "}
              <span className="font-medium text-text">
                {formatTime(timeLeft)}
              </span>
            </p>
          )}
        </div>

        <Button
          type="button"
          fullWidth
          onClick={handleVerify}
          isLoading={isPending}
          disabled={code.length !== 6 || isExpired || !!success}
        >
          Verify Code
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendMutation.isPending || !!success}
            className="text-sm font-medium text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendMutation.isPending ? "Sending..." : "Resend code"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
