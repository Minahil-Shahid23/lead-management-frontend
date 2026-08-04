"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useAuthGuard } from "@/hooks/useAuth";
import { createInvitation, listInvitations } from "@/services/invitation.services";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { Invitation } from "@/types/auth";

export default function InvitePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { isLoading: guardLoading } = useAuthGuard();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"SALES_AGENT" | "ADMIN">("SALES_AGENT");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await listInvitations();
        setInvitations(res.data || []);
      } catch {
        // silently fail
      }
    };
    if (user?.role === "ADMIN") fetch();
  }, [user]);

  if (guardLoading || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;
  if (user.role !== "ADMIN") return null;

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
      const apiErr = err as {
        response?: { data?: { message?: string } };
      };
      setError(apiErr?.response?.data?.message || "Failed to send invitation");
    } finally {
      setIsSubmitting(false);
    }
  }

  function statusBadge(status: string) {
    const styles: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      ACCEPTED: "bg-green-100 text-green-800",
      EXPIRED: "bg-gray-100 text-gray-600",
      REVOKED: "bg-red-100 text-red-800",
    };
    return styles[status] || "bg-gray-100 text-gray-600";
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">LeadFlow CRM</h1>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.push("/dashboard")}>
              Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Invite Team Member</h2>
          <p className="mt-1 text-sm text-gray-500">
            Send an invitation email to add a new user to the system.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <Alert type="error" message={error} onClose={() => setError("")} />
            )}
            {success && <Alert type="success" message={success} />}

            <Input
              label="Email Address"
              type="email"
              placeholder="colleague@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "SALES_AGENT" | "ADMIN")}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SALES_AGENT">Sales Agent</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>

            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Send Invitation
            </Button>
          </form>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex w-full items-center justify-between text-left"
          >
            <h2 className="text-lg font-semibold text-gray-900">
              Invitation History
            </h2>
            <svg
              className={`h-5 w-5 text-gray-400 transition-transform ${showHistory ? "rotate-180" : ""}`}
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
                <p className="text-sm text-gray-500">No invitations sent yet.</p>
              ) : (
                invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-lg border px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {inv.email}
                      </p>
                      <p className="text-xs text-gray-500">
                        Role: {inv.role === "ADMIN" ? "Administrator" : "Sales Agent"}
                        {" — "}
                        Sent: {new Date(inv.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(inv.status)}`}
                    >
                      {inv.status.charAt(0) + inv.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
