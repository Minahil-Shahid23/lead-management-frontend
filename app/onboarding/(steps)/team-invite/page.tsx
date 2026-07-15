// "use client";

// import { useState, FormEvent, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useQueryClient } from '@tanstack/react-query';
// import { useAuth } from "@/hooks/useAuth";
// import { api } from '@/lib/axios';
// import { createInvitation, listInvitations } from "@/services/invitation.services";
// import { Button } from "@/components/ui/Button";
// import { Input } from "@/components/ui/Input";
// import { Alert } from "@/components/ui/Alert";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
// import type { Invitation } from "@/types/auth";

// export default function OnboardingInvitePage() {
//   const router = useRouter();
//   const queryClient = useQueryClient();
//   const { user, isAuthenticated, isLoading: authLoading } = useAuth();

//   const [email, setEmail] = useState("");
//   const [role, setRole] = useState<"SALES_AGENT" | "ADMIN">("SALES_AGENT");
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [invitations, setInvitations] = useState<Invitation[]>([]);
//   const [showHistory, setShowHistory] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   useEffect(() => {
//     const fetchHistory = async () => {
//       try {
//         const res = await listInvitations();
//         setInvitations(res.data || []);
//       } catch {
//         // silently fail
//       }
//     };
//     if (isAuthenticated && user?.role === "ADMIN") {
//       fetchHistory();
//     }
//   }, [user, isAuthenticated]);

//   function statusBadge(status: string) {
//     const styles: Record<string, string> = {
//       PENDING: "bg-warning-light text-warning-text",
//       ACCEPTED: "bg-success-light text-success-text",
//       EXPIRED: "bg-border-light text-text-muted",
//       REVOKED: "bg-error-light text-error-text",
//     };
//     return styles[status] || "bg-border-light text-text-muted";
//   }

//   async function handleSubmit(e: FormEvent) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     if (!email.trim()) {
//       setError("Email is required");
//       return;
//     }
//     setIsSubmitting(true);
//     try {
//       await createInvitation({ email: email.trim().toLowerCase(), role });
//       setSuccess(`Invitation sent to ${email.trim().toLowerCase()}`);
//       setEmail("");
//       const res = await listInvitations();
//       setInvitations(res.data || []);
//     } catch (err: unknown) {
//       const apiErr = err as { response?: { data?: { message?: string } } };
//       setError(apiErr?.response?.data?.message || "Failed to send invitation");
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   const handleNext = async () => {
//     try {
//       await api.post('/onboarding/team', { invites: [] });
//       queryClient.invalidateQueries({ queryKey: ['onboarding-state'] });
//     } catch {
//       // ignore
//     }
//     router.push('/onboarding/payment');
//   };

//   if (authLoading) {
//     return (
//       <div className="flex justify-center py-12 bg-bg">
//         <LoadingSpinner size="lg" />
//       </div>
//     );
//   }

//   if (!isAuthenticated || !user) return null;

//   return (
//     <div className="w-full max-w-4xl mx-auto space-y-6 px-4 py-4 sm:space-y-8">
//       <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
//         <h2 className="text-lg font-semibold text-text">Invite Your Sales Team</h2>
//         <p className="mt-1 text-sm text-text-muted">
//           Add your agents and managers to the platform. They can set up their profiles via email invitation links.
//         </p>
//         <form onSubmit={handleSubmit} className="mt-6 space-y-4">
//           {error && <Alert type="error" message={error} onClose={() => setError("")} />}
//           {success && <Alert type="success" message={success} />}
//           <Input
//             label="Agent's Email Address"
//             type="email"
//             placeholder="agent@company.com"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             autoComplete="email"
//             required
//           />
//           <div className="space-y-1.5">
//             <label className="block text-sm font-medium text-text-secondary">System Role</label>
//             <select
//               value={role}
//               onChange={(e) => setRole(e.target.value as "SALES_AGENT" | "ADMIN")}
//               className="block w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text bg-surface focus:outline-none focus:ring-2 focus:ring-primary-ring focus:border-primary"
//             >
//               <option value="SALES_AGENT">Sales Agent</option>
//               <option value="ADMIN">Co-Administrator</option>
//             </select>
//           </div>
//           <Button type="submit" fullWidth isLoading={isSubmitting}>
//             Send Team Invite
//           </Button>
//         </form>
//       </div>

//       <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
//         <button
//           type="button"
//           onClick={() => setShowHistory(!showHistory)}
//           className="flex w-full items-center justify-between text-left"
//         >
//           <h2 className="text-lg font-semibold text-text">Sent Invites ({invitations.length})</h2>
//           <svg
//             className={`h-5 w-5 text-text-muted transition-transform ${showHistory ? "rotate-180" : ""}`}
//             viewBox="0 0 20 20"
//             fill="currentColor"
//           >
//             <path
//               fillRule="evenodd"
//               d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
//               clipRule="evenodd"
//             />
//           </svg>
//         </button>
//         {showHistory && (
//           <div className="mt-4 space-y-2">
//             {invitations.length === 0 ? (
//               <p className="text-sm text-text-muted">No team members invited yet.</p>
//             ) : (
//               invitations.map((inv) => (
//                 <div
//                   key={inv.id}
//                   className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border px-4 py-3"
//                 >
//                   <div>
//                     <p className="text-sm font-medium text-text">{inv.email}</p>
//                     <p className="text-xs text-text-muted">
//                       Role: {inv.role === "ADMIN" ? "Administrator" : "Sales Agent"}
//                       {" — "}
//                       Sent: {new Date(inv.createdAt).toLocaleDateString()}
//                     </p>
//                   </div>
//                   <span className={`self-start sm:self-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(inv.status)}`}>
//                     {inv.status.charAt(0) + inv.status.slice(1).toLowerCase()}
//                   </span>
//                 </div>
//               ))
//             )}
//           </div>
//         )}
//       </div>

//       <div className="pt-4 flex justify-end">
//         <Button
//           variant="primary"
//           onClick={handleNext}
//           className="px-8 h-11 text-base font-semibold shadow-md"
//         >
//           Next: Go to Payment →
//         </Button>
//       </div>
//     </div>
//   );
// }


"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from "@/hooks/useAuth";
import { api } from '@/lib/axios';
import { createInvitation, listInvitations } from "@/services/invitation.services";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { Invitation } from "@/types/auth";

export default function OnboardingInvitePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"SALES_AGENT" | "ADMIN">("SALES_AGENT");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await listInvitations();
        setInvitations(res.data || []);
      } catch {
        // silently fail
      }
    };
    if (isAuthenticated && user?.role === "ADMIN") {
      fetchHistory();
    }
  }, [user, isAuthenticated]);

  function statusBadge(status: string) {
    const styles: Record<string, string> = {
      PENDING: "bg-warning-light text-warning-text",
      ACCEPTED: "bg-success-light text-success-text",
      EXPIRED: "bg-border-light text-text-muted",
      REVOKED: "bg-error-light text-error-text",
    };
    return styles[status] || "bg-border-light text-text-muted";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    setIsSubmitting(true);
    try {
      await createInvitation({ email: email.trim().toLowerCase(), role });
      setSuccess(`Invitation sent to ${email.trim().toLowerCase()}`);
      setEmail("");
      const res = await listInvitations();
      setInvitations(res.data || []);
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setError(apiErr?.response?.data?.message || "Failed to send invitation");
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleNext = async () => {
    try {
      await api.post('/onboarding/team', { invites: [] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-state'] });
    } catch {
      // ignore
    }
    router.push('/onboarding/payment');
  };

  if (authLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-xl font-semibold text-text">Invite your sales team</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Add agents and managers — they'll set up their profile via an email invite link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert type="error" message={error} onClose={() => setError("")} />}
        {success && <Alert type="success" message={success} />}
        <Input
          label="Agent's Email Address"
          type="email"
          placeholder="agent@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Select
          label="System Role"
          value={role}
          onChange={(e) => setRole(e.target.value as "SALES_AGENT" | "ADMIN")}
        >
          <option value="SALES_AGENT">Sales Agent</option>
          <option value="ADMIN">Co-Administrator</option>
        </Select>
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Send Team Invite
        </Button>
      </form>

      <div className="border-t border-border-light pt-6">
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="flex w-full items-center justify-between text-left"
        >
          <h3 className="text-sm font-semibold text-text">Sent Invites ({invitations.length})</h3>
          <svg
            className={`h-4 w-4 text-text-muted transition-transform ${showHistory ? "rotate-180" : ""}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {showHistory && (
          <div className="mt-4 space-y-2">
            {invitations.length === 0 ? (
              <p className="text-sm text-text-muted">No team members invited yet.</p>
            ) : (
              invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border-light px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-text">{inv.email}</p>
                    <p className="text-xs text-text-muted">
                      Role: {inv.role === "ADMIN" ? "Administrator" : "Sales Agent"}
                      {" — "}
                      Sent: {new Date(inv.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`self-start sm:self-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(inv.status)}`}>
                    {inv.status.charAt(0) + inv.status.slice(1).toLowerCase()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-2">
        <Button variant="primary" onClick={handleNext}>
          Next: Go to Payment
        </Button>
      </div>
    </div>
  );
}