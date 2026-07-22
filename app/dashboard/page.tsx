// "use client";

// import { useQuery } from "@tanstack/react-query";
// import { useAuth } from "@/hooks/useAuth";
// import { getDashboardMetrics } from "@/services/dashboard.service";
// import { SidebarLayout } from "@/components/layout/SidebarLayout";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// const statusColors: Record<string, string> = {
//   NEW: "bg-blue-50 border-blue-200",
//   CONTACTED: "bg-yellow-50 border-yellow-200",
//   QUALIFIED: "bg-green-50 border-green-200",
//   CONVERTED: "bg-purple-50 border-purple-200",
//   LOST: "bg-red-50 border-red-200",
// };

// export default function DashboardPage() {
//   const { user } = useAuth();

//   const { data: dashboardData, isLoading } = useQuery({
//     queryKey: ["dashboard"],
//     queryFn: getDashboardMetrics,
//     enabled: !!user,
//   });

//   if (isLoading) {
//     return (
//       <SidebarLayout>
//         <div className="flex items-center justify-center">
//           <LoadingSpinner size="lg" />
//         </div>
//       </SidebarLayout>
//     );
//   }

//   const metrics = dashboardData?.data;

//   return (
//     <SidebarLayout>
//       <div className="max-w-7xl mx-auto">
//         <h1 className="text-2xl font-bold text-text mb-6">Dashboard</h1>

//         <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
//           <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
//             <dt className="text-sm font-medium text-text-muted">Total Leads</dt>
//             <dd className="mt-2 text-3xl font-bold text-text">{metrics?.totalLeads || 0}</dd>
//           </div>

//           {metrics?.leadStatusBreakdown?.map((item) => (
//             <div
//               key={item.status}
//               className={`rounded-xl border p-5 shadow-sm ${statusColors[item.status] || "bg-surface border-border"}`}
//             >
//               <dt className="text-sm font-medium text-text-muted">{item.status}</dt>
//               <dd className="mt-2 text-3xl font-bold text-text">{item.count}</dd>
//             </div>
//           ))}
//         </div>

//         <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
//           <h3 className="text-lg font-semibold text-text mb-4">Recent Activity</h3>
//           <div className="space-y-4">
//             {metrics?.recentActivityLogs?.length ? (
//               metrics.recentActivityLogs.map((log) => (
//                 <div key={log.id} className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0">
//                   <div className="flex-1">
//                     <p className="text-sm font-medium text-text">{log.action}</p>
//                     <p className="text-xs text-text-muted mt-1">
//                       {log.user?.fullName || "System/Public User"} • {new Date(log.createdAt).toLocaleString()}
//                     </p>
//                     {log.lead && (
//                       <p className="text-xs text-text-muted mt-1">Lead: {log.lead.fullName}</p>
//                     )}
//                   </div>
//                 </div>
//               ))
//             ) : (
//               <p className="text-sm text-text-muted">No recent activity</p>
//             )}
//           </div>
//         </div>
//       </div>
//     </SidebarLayout>
//   );
// }

"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardMetrics } from "@/services/dashboard.service";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  NEW: { bg: "bg-primary-light", text: "text-primary", dot: "bg-primary" },
  CONTACTED: { bg: "bg-warning-light", text: "text-warning-text", dot: "bg-warning" },
  QUALIFIED: { bg: "bg-accent/10", text: "text-accent-hover", dot: "bg-accent" },
  CONVERTED: { bg: "bg-success-light", text: "text-success-text", dot: "bg-success" },
  LOST: { bg: "bg-error-light", text: "text-error-text", dot: "bg-error" },
};

const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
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

export default function DashboardPage() {
  const { user } = useAuth();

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
  const isAdmin = user?.role === "ADMIN";
  const teamPerformance = metrics?.byAgent || [];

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

        {/* Team performance — Admin only */}
        {isAdmin && teamPerformance.length > 0 && (
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6 mb-8">
            <h3 className="text-lg font-semibold text-text mb-4">Team Performance</h3>
            <div className="space-y-3">
              {teamPerformance.map((agent: any) => {
                const maxAgentCount = Math.max(...teamPerformance.map((a: any) => a.count), 1);
                const widthPct = Math.max((agent.count / maxAgentCount) * 100, 4);
                return (
                  <div key={agent.userId} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 truncate text-xs font-medium text-text-secondary">
                      {agent.fullName}
                    </span>
                    <div className="h-2.5 flex-1 rounded-full bg-border-light overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-xs font-semibold text-text">
                      {agent.count}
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