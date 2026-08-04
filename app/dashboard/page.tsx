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
  const [logoutError, setLogoutError] = useState("");

  if (guardLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  function handleLogout() {
    setLogoutError("");
    const storedRefresh = sessionStorage.getItem("refreshToken") || refreshToken;
    if (!storedRefresh) {
      clearAuth();
      router.push("/login");
      return;
    }

    logoutMutation.mutate(
      { refreshToken: storedRefresh },
      {
        onSuccess: () => {
          clearAuth();
          router.push("/login");
        },
        onError: () => {
          clearAuth();
          router.push("/login");
        },
      },
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">LeadFlow CRM</h1>
          <div className="flex items-center gap-3">
            {user.role === "ADMIN" && (
              <Button variant="secondary" onClick={() => router.push("/invite")}>
                Invite Team
              </Button>
            )}
            <Button variant="ghost" onClick={handleLogout} isLoading={logoutMutation.isPending}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {logoutError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {logoutError}
          </div>
        )}

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Welcome, {user.fullName}
          </h2>

          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.fullName}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {user.role === "ADMIN" ? "Administrator" : "Sales Agent"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Email Verified
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {user.isEmailVerified ? "Yes" : "No"}
              </dd>
            </div>
            {user.lastLoginAt && (
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Last Login
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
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
