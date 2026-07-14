// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useQuery } from '@tanstack/react-query';
// import { api } from '@/lib/axios';
// import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
// import TeamInviteForm from '@/components/onboarding/TeamInviteForm';
// import { STEP_ROUTE, isStepAllowed } from '@/lib/onboarding-steps';

// export default function TeamInvitePage() {
//   const router = useRouter();

//   const { data, isLoading } = useQuery({
//     queryKey: ['onboarding-state'],
//     queryFn: async () => {
//       const res = await api.get('/onboarding');
//       return res.data.data;
//     },
//     staleTime: 30000,
//     retry: false,
//   });

//   useEffect(() => {
//     if (isLoading || !data) return;
//     if (data.status === 'COMPLETED' || data.currentStep === 'DONE') {
//       router.replace('/dashboard');
//       return;
//     }
//     if (!isStepAllowed('/onboarding/team-invite', data.currentStep as string)) {
//       const correctRoute = STEP_ROUTE[data.currentStep as string] || '/onboarding/business-details';
//       router.replace(correctRoute);
//     }
//   }, [data, isLoading, router]);

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-8">
//         <LoadingSpinner />
//       </div>
//     );
//   }

//   return (
//     <TeamInviteForm onNext={() => router.push('/onboarding/payment')} />
//   );
// }


"use client";
import { api } from '@/lib/axios';
import { useQueryClient } from '@tanstack/react-query';

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createInvitation, listInvitations } from "@/services/invitation.services";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { Invitation } from "@/types/auth";


export default function OnboardingInvitePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"SALES_AGENT" | "ADMIN">("SALES_AGENT");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load invitation history for this workspace if any exist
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

  if (authLoading) {
    return (
      <div className="flex justify-center py-12 bg-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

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

      // Refresh list after sending successfully
      const res = await listInvitations();
      setInvitations(res.data || []);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
      };
      setError(apiErr?.response?.data?.message || "Failed to send invitation");
    } finally {
      setIsSubmitting(false);
    }
  }


// component ke andar:
const queryClient = useQueryClient();

const handleNext = async () => {
  try {
    await api.post('/onboarding/team', { invites: [] });
    queryClient.invalidateQueries({ queryKey: ['onboarding-state'] });
  } catch {
    // ignore
  }
  router.push('/onboarding/payment');
};

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 px-4 py-4 sm:space-y-8">
      {/* 🟢 Form Card Section */}
      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-text">Invite Your Sales Team</h2>
        <p className="mt-1 text-sm text-text-muted">
          Add your agents and managers to the platform. They can set up their profiles via email invitation links.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <Alert type="error" message={error} onClose={() => setError("")} />
          )}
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

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-secondary">
              System Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "SALES_AGENT" | "ADMIN")}
              className="block w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text bg-surface focus:outline-none focus:ring-2 focus:ring-primary-ring focus:border-primary"
            >
              <option value="SALES_AGENT">Sales Agent</option>
              <option value="ADMIN">Co-Administrator</option>
            </select>
          </div>

          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Send Team Invite
          </Button>
        </form>
      </div>

      {/* 🟢 Invitation History Section */}
      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="flex w-full items-center justify-between text-left"
        >
          <h2 className="text-lg font-semibold text-text">
            Sent Invites ({invitations.length})
          </h2>
          <svg
            className={`h-5 w-5 text-text-muted transition-transform ${showHistory ? "rotate-180" : ""}`}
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
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-text">
                      {inv.email}
                    </p>
                    <p className="text-xs text-text-muted">
                      Role: {inv.role === "ADMIN" ? "Administrator" : "Sales Agent"}
                      {" — "}
                      Sent: {new Date(inv.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`self-start sm:self-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(inv.status)}`}
                  >
                    {inv.status.charAt(0) + inv.status.slice(1).toLowerCase()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 🟢 NAVIGATION: Continues seamlessly to Step 4 (Payment Integration) */}
      <div className="pt-4 flex justify-end">
        <Button 
  variant="primary" 
  onClick={handleNext}
  className="px-8 h-11 text-base font-semibold shadow-md"
>
  Next: Go to Payment →
</Button>
      </div>
    </div>
  );
}