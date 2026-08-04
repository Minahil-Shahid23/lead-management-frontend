"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useAuthGuard } from "@/hooks/useAuth";
import { useLogout } from "@/hooks/useLogout";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function DashboardPage() {
  const router = useRouter();
  const { user, refreshToken, clearAuth } = useAuth();
  const { isAuthenticated, isLoading: guardLoading } = useAuthGuard();
  const logoutMutation = useLogout();

  if (guardLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  function handleLogout() {
    const storedRefresh = sessionStorage.getItem("refreshToken") || refreshToken;
    if (!storedRefresh) {
      clearAuth();
      router.push("/login");
      return;
    }
    logoutMutation.mutate({ refreshToken: storedRefresh });
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-border bg-surface shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <h1 className="text-lg font-bold text-text sm:text-xl">LeadFlow CRM</h1>
          <div className="flex items-center gap-2 sm:gap-3">
            {user.role === "ADMIN" && (
              <Button variant="secondary" onClick={() => router.push("/invite")} className="text-xs sm:text-sm">
                Invite Team
              </Button>
            )}
            <Button variant="ghost" onClick={handleLogout} isLoading={logoutMutation.isPending} className="text-xs sm:text-sm">
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-text">
            Welcome, {user.fullName}
          </h2>

          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-sm font-medium text-text-muted">Name</dt>
              <dd className="mt-1 text-sm text-text">{user.fullName}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-text-muted">Email</dt>
              <dd className="mt-1 text-sm text-text">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-text-muted">Role</dt>
              <dd className="mt-1 text-sm text-text">
                {user.role === "ADMIN" ? "Administrator" : "Sales Agent"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-text-muted">
                Email Verified
              </dt>
              <dd className="mt-1 text-sm text-text">
                {user.isEmailVerified ? "Yes" : "No"}
              </dd>
            </div>
            {user.lastLoginAt && (
              <div>
                <dt className="text-sm font-medium text-text-muted">
                  Last Login
                </dt>
                <dd className="mt-1 text-sm text-text">
                  {new Date(user.lastLoginAt).toLocaleString()}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </main>
    </div>
  );
}
