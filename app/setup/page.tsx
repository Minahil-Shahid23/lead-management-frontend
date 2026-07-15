// "use client";

// import { useState, FormEvent, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useAuthStore } from "@/store/auth-store";
// import { setupAdmin, getSetupStatus } from "@/services/auth.services";
// import { Input } from "@/components/ui/Input";
// import PhoneInput from "@/components/ui/PhoneInput";
// import { Button } from "@/components/ui/Button";
// import { Alert } from "@/components/ui/Alert";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// export default function SetupPage() {
//   const router = useRouter();
//   const { isAuthenticated, isLoading: authLoading } = useAuthStore();
//   const [fullName, setFullName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [phone, setPhone] = useState("");
//   const [phoneError, setPhoneError] = useState("");
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [checkingStatus, setCheckingStatus] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   useEffect(() => {
//     const check = async () => {
//       try {
//         const res = await getSetupStatus();
//         if (res.data.setupComplete) {
//           router.replace("/login");
//           return;
//         }
//       } catch {
//         // Backend unreachable — show setup form anyway
//       }
//       setCheckingStatus(false);
//     };
//     check();
//   }, [router]);

//   if (authLoading || checkingStatus) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-bg">
//         <LoadingSpinner size="lg" />
//       </div>
//     );
//   }

//   if (isAuthenticated) {
//     router.replace("/dashboard");
//     return null;
//   }

//   function validate(): string | null {
//     if (!fullName.trim()) return "Full name is required";
//     if (!email.trim()) return "Email is required";
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
//     if (!password) return "Password is required";
//     if (password.length < 8) return "Password must be at least 8 characters";
//     if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
//     if (!/[0-9]/.test(password)) return "Password must contain at least one number";
//     return null;
//   }

//   async function handleSubmit(e: FormEvent) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");

//     const validationError = validate();
//     if (validationError) {
//       setError(validationError);
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const res = await setupAdmin({
//         fullName: fullName.trim(),
//         email: email.trim().toLowerCase(),
//         password,
//         ...(phone && { phone }),
//       });
//       const userId = res.data?.userId;
//       setSuccess("Admin account created! Redirecting to verify your email...");
//       setTimeout(() => router.push(`/verify-otp?userId=${userId}&purpose=setup`), 2000);
//     } catch (err: unknown) {
//       const apiErr = err as {
//         response?: { data?: { message?: string; statusCode?: number } };
//       };
//       const msg = apiErr?.response?.data?.message || "Setup failed";
//       const code = apiErr?.response?.data?.statusCode;
//       if (code === 403) {
//         setError("Setup has already been completed. Redirecting...");
//         setTimeout(() => router.push("/login"), 1500);
//       } else if (code === 409) {
//         setError("An account with this email already exists");
//       } else {
//         setError(msg);
//       }
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
//       <div className="w-full max-w-md space-y-6 rounded-xl bg-surface p-8 shadow-lg">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-text">LeadFlow CRM</h1>
//           <p className="mt-1 text-sm text-text-muted">Initial Setup</p>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           {error && (
//             <Alert type="error" message={error} onClose={() => setError("")} />
//           )}
//           {success && <Alert type="success" message={success} />}

//           <Input
//             label="Full Name"
//             placeholder="Enter your full name"
//             value={fullName}
//             onChange={(e) => setFullName(e.target.value)}
//             autoComplete="name"
//             required
//           />

//           <Input
//             label="Email"
//             type="email"
//             placeholder="admin@example.com"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             autoComplete="email"
//             required
//           />

//           <PhoneInput
//             label="Phone Number"
//             value={phone}
//             onChange={(val) => { setPhone(val); setPhoneError(''); }}
//             placeholder="3001234567"
//             error={phoneError}
//           />

//           <Input
//             label="Password"
//             isPassword
//             placeholder="At least 8 characters"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             autoComplete="new-password"
//             required
//           />

//           <Button type="submit" fullWidth isLoading={isSubmitting}>
//             Create Admin Account
//           </Button>
//         </form>
//       </div>
//     </div>
//   );
// }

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
import { BrandPanel } from "@/components/auth/BrandPanel";

function UserIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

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
      <div className="flex min-h-screen items-center justify-center bg-background">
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
    <div className="flex min-h-screen bg-background">
      <BrandPanel />

      <div className="flex w-full flex-col justify-center px-4 py-12 lg:w-1/2">
        <div className="mb-8 text-center lg:hidden">
          <span className="text-lg font-semibold tracking-tight text-primary">
            LeadFlow <span className="text-accent-hover">CRM</span>
          </span>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-text">Set up your workspace</h1>
            <p className="mt-1.5 text-sm text-text-secondary">
              Create the admin account to get LeadFlow CRM started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert type="error" message={error} onClose={() => setError("")} />
            )}
            {success && <Alert type="success" message={success} />}

            <Input
              label="Full Name"
              placeholder="Enter your full name"
              leftIcon={<UserIcon />}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />

            <Input
              label="Email"
              type="email"
              placeholder="admin@example.com"
              leftIcon={<MailIcon />}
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
              leftIcon={<LockIcon />}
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
    </div>
  );
}