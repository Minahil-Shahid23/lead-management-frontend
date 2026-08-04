"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardMetrics } from "@/services/dashboard.service";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  NEW: { bg: "bg-primary-light", text: "text-primary", dot: "bg-primary" },
  CONTACTED: { bg: "bg-warning-light", text: "text-warning-text", dot: "bg-warning" },
  CONVERTED: { bg: "bg-success-light", text: "text-success-text", dot: "bg-success" },
  LOST: { bg: "bg-error-light", text: "text-error-text", dot: "bg-error" },
};

const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CONVERTED: "Converted",
  LOST: "Lost",
};

const ACTION_ICONS: Record<string, string> = {
  CREATE_LEAD: "➕",
  UPDATE_LEAD: "✏️",
  DELETE_LEAD: "🗑️",
  ASSIGN_LEAD: "👤",
  LOGIN: "🔑",
  LOGOUT: "🚪",
  INVITATION_SENT: "✉️",
  INVITATION_ACCEPTED: "✅",
};

function ActionIcon({ action }: { action: string }) {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-border-light text-sm">
      {ACTION_ICONS[action] || "•"}
    </div>
  );
}

function EmptyLeadsState() {
  return (
    <div className="col-span-full rounded-xl border border-dashed border-border bg-surface p-8 text-center">
      <p className="text-sm font-medium text-text">No leads yet</p>
      <p className="mt-1 text-sm text-text-muted">
        Once leads start coming in, you'll see them broken down by status here.
      </p>
    </div>
  );
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
  );
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function PublicFormLinkCard({ organizationId }: { organizationId: string }) {
  const [copied, setCopied] = useState(false);
  const formUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/public-form/${organizationId}`
      : "";

  function handleCopy() {
    navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6 mb-8">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
          <LinkIcon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-text">Your public lead form</h3>
          <p className="mt-0.5 text-xs text-text-muted">
            Share this link or embed it on your website to start capturing leads.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 truncate rounded-lg border border-border bg-border-light/50 px-3 py-2 text-xs text-text-secondary">
              {formUrl}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-hover"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboardMetrics,
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <SidebarLayout>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </SidebarLayout>
    );
  }

  const metrics = dashboardData?.data;
  const totalLeads = metrics?.totalLeads || 0;
  const statusBreakdown = metrics?.leadStatusBreakdown || [];
  const maxStatusCount = Math.max(...statusBreakdown.map((s: any) => s.count), 1);

  return (
    <SidebarLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-text">
            Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here's what's happening with your leads today.
          </p>
        </div>

        {isAdmin && user?.organizationId && (
          <PublicFormLinkCard organizationId={user.organizationId} />
        )}

        {/* Stats cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-xl border border-primary bg-primary p-5 shadow-sm">
            <dt className="text-sm font-medium text-white/70">Total Leads</dt>
            <dd className="mt-2 text-3xl font-bold text-white">{totalLeads}</dd>
          </div>

          {totalLeads === 0 ? (
            <EmptyLeadsState />
          ) : (
            statusBreakdown.map((item: any) => {
              const style = STATUS_STYLES[item.status] || { bg: "bg-surface", text: "text-text", dot: "bg-text-muted" };
              return (
                <div
                  key={item.status}
                  className={`rounded-xl border border-border-light p-5 shadow-sm ${style.bg}`}
                >
                  <dt className={`flex items-center gap-1.5 text-sm font-medium ${style.text}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {STATUS_LABELS[item.status] || item.status}
                  </dt>
                  <dd className="mt-2 text-3xl font-bold text-text">{item.count}</dd>
                </div>
              );
            })
          )}
        </div>

        {/* Status breakdown bar chart */}
        {totalLeads > 0 && (
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6 mb-8">
            <h3 className="text-lg font-semibold text-text mb-4">Leads by Status</h3>
            <div className="space-y-3">
              {statusBreakdown.map((item: any) => {
                const style = STATUS_STYLES[item.status] || { dot: "bg-text-muted" };
                const widthPct = Math.max((item.count / maxStatusCount) * 100, 4);
                return (
                  <div key={item.status} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 text-xs font-medium text-text-secondary">
                      {STATUS_LABELS[item.status] || item.status}
                    </span>
                    <div className="h-2.5 flex-1 rounded-full bg-border-light overflow-hidden">
                      <div
                        className={`h-full rounded-full ${style.dot}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-xs font-semibold text-text">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent activity */}
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-semibold text-text mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {metrics?.recentActivityLogs?.length ? (
              metrics.recentActivityLogs.map((log: any) => (
                <div key={log.id} className="flex items-start gap-3 pb-4 border-b border-border-light last:border-0 last:pb-0">
                  <ActionIcon action={log.action} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text">{log.action}</p>
                    <p className="text-xs text-text-muted mt-1">
                      {log.user?.fullName || "System/Public User"} • {new Date(log.createdAt).toLocaleString()}
                    </p>
                    {log.lead && (
                      <p className="text-xs text-text-muted mt-1">Lead: {log.lead.fullName}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-text-muted">No recent activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}