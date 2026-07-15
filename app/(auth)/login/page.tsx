// "use client";

// import { useState, FormEvent, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { useLogin } from "@/hooks/useLogin";
// import { useGuestGuard } from "@/hooks/useAuth";
// import { getSetupStatus } from "@/services/auth.services";
// import { Input } from "@/components/ui/Input";
// import { Button } from "@/components/ui/Button";
// import { Alert } from "@/components/ui/Alert";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// export default function LoginPage() {
//   const router = useRouter();
//   const { isLoading: authLoading } = useGuestGuard();
//   const [checkingSetup, setCheckingSetup] = useState(true);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const loginMutation = useLogin();

//   useEffect(() => {
//     const check = async () => {
//       try {
//         const res = await getSetupStatus();
//         if (!res.data.setupComplete) {
//           router.replace("/setup");
//           return;
//         }
//       } catch {
//         // Backend unreachable — show login form anyway; submit will fail with a clear error
//       }
//       setCheckingSetup(false);
//     };
//     check();
//   }, [router]);

//   if (authLoading || checkingSetup) {
//     return (
//       <div className="flex justify-center py-8">
//         <LoadingSpinner />
//       </div>
//     );
//   }

//   function validate(): string | null {
//     if (!email.trim()) return "Email is required";
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
//     if (!password) return "Password is required";
//     return null;
//   }

//   function handleSubmit(e: FormEvent) {
//     e.preventDefault();
//     setError("");

//     const validationError = validate();
//     if (validationError) {
//       setError(validationError);
//       return;
//     }

//     loginMutation.mutate(
//       { email: email.trim().toLowerCase(), password },
//       {
//         onSuccess: (res) => {
//           if (res.data?.userId) {
//             router.push(
//               `/verify-otp?userId=${res.data.userId}&purpose=login`,
//             );
//           }
//         },
//         onError: (err: unknown) => {
//           const apiErr = err as {
//             response?: { data?: { message?: string; statusCode?: number } };
//           };
//           const code = apiErr?.response?.data?.statusCode;
//           const msg = apiErr?.response?.data?.message || "Login failed";
//           if (code === 403) {
//             setError(
//               "Your email has not been verified yet. Please check your email for the verification code.",
//             );
//           } else if (code === 401) {
//             setError("Invalid email or password");
//           } else {
//             setError(msg);
//           }
//         },
//       },
//     );
//   }

//   return (
//     <form onSubmit={handleSubmit} className="space-y-4">
//       {error && (
//         <Alert type="error" message={error} onClose={() => setError("")} />
//       )}

//       <Input
//         label="Email"
//         type="email"
//         placeholder="example@gmail.com"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)}
//         autoComplete="email"
//         required
//       />

//       <div>
//         <Input
//           label="Password"
//           isPassword
//           placeholder="Enter your password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           autoComplete="current-password"
//           required
//         />
//         <div className="flex justify-end mt-1.5">
//           <Link
//             href="/forgot-password"
//             className="text-xs font-medium text-primary hover:underline"
//           >
//             Forgot password?
//           </Link>
//         </div>
//       </div>

//       <Button
//         type="submit"
//         fullWidth
//         isLoading={loginMutation.isPending}
//       >
//         Sign In
//       </Button>

//       <p className="text-center text-sm text-text-muted">
//         Contact your admin for an invitation.
//       </p>
//     </form>
//   );
// }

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
        // Backend unreachable — show login form anyway; submit will fail with a clear error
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
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Welcome back</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Sign in to keep your leads moving.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}

        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          leftIcon={<MailIcon />}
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
            leftIcon={<LockIcon />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <div className="flex justify-end mt-1.5">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" fullWidth isLoading={loginMutation.isPending}>
          Sign In
        </Button>

        <p className="text-center text-sm text-text-muted">
          Contact your admin for an invitation.
        </p>
      </form>
    </div>
  );
}
