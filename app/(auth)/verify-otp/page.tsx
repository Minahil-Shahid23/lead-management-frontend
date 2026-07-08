"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVerifyEmail } from "@/hooks/useVerifyEmail";
import { useVerifyLogin } from "@/hooks/useVerifyLogin";
import { useAuth } from "@/hooks/useAuth";
import { OtpInput } from "@/components/ui/OtpInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const OTP_EXPIRY_SECONDS = 600;

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") || "";
  const purpose = searchParams.get("purpose") || "";
  const { setAuth, isLoading: authLoading } = useAuth();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timeLeft, setTimeLeft] = useState(OTP_EXPIRY_SECONDS);
  const [isExpired, setIsExpired] = useState(false);

  const verifyEmailMutation = useVerifyEmail();
  const verifyLoginMutation = useVerifyLogin();
  const isPending =
    verifyEmailMutation.isPending || verifyLoginMutation.isPending;

  useEffect(() => {
    if (timeLeft <= 0) {
      setIsExpired(true);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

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

    const mutation =
      purpose === "login" ? verifyLoginMutation : verifyEmailMutation;

    mutation.mutate(
      { userId, code },
      {
        
        // 🔄 Is section ko check karein aur cookie wali line add kar dein:
onSuccess: (res) => {
  const { accessToken, refreshToken, user } = res.data;
  
  // 1. Purana auth context state update
  setAuth(user, accessToken, refreshToken);
  
  // 💾 Token ko local storage me save karna (jo pehle se chal raha hai)
  localStorage.setItem('token', accessToken);

  // 🔥 NEW: Token ko Cookie me set karein taaki Middleware crash na ho!
  // path=/ ka matlab hai poori website me accessible ho, max-age 24 ghante (86400 seconds)
  document.cookie = `token=${accessToken}; path=/; max-age=86400; SameSite=Lax; Secure`;

  setSuccess("Verified successfully! Redirecting...");
  
  // Note: Ab aapko manually router.push karne ki zaroorat nahi padegi, 
  // kyunki page refresh hote hi middleware khud hi user ke role aur setup status ke mutabiq sahi page par phek dega!
  setTimeout(() => router.push("/dashboard"), 1000);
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
    verifyLoginMutation,
    setAuth,
    router,
  ]);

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
    <div className="space-y-6">
      {error && (
        <Alert type="error" message={error} onClose={() => setError("")} />
      )}
      {success && <Alert type="success" message={success} />}

      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          {purpose === "login" ? "Verify Login" : "Verify Email"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Enter the 6-digit code sent to your email
        </p>
      </div>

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
          <p className="text-sm text-red-600">Code expired</p>
        ) : (
          <p className="text-sm text-gray-500">
            Code expires in{" "}
            <span className="font-medium text-gray-700">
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
