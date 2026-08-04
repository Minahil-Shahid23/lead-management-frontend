"use client";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useLeadActivity } from "@/hooks/leads/useLeadActivity";

const ACTION_LABELS: Record<string, string> = {
  CREATE_LEAD: "Lead created",
  UPDATE_LEAD: "Lead updated",
  DELETE_LEAD: "Lead deleted",
  ASSIGN_LEAD: "Lead assigned",
  LOGIN: "User logged in",
  LOGOUT: "User logged out",
  REGISTER: "User registered",
  VERIFY_EMAIL: "Email verified",
  RESET_PASSWORD: "Password reset",
  INVITATION_SENT: "Invitation sent",
  INVITATION_ACCEPTED: "Invitation accepted",
};

function ActivityIcon({ action }: { action: string }) {
  const icons: Record<string, string> = {
    CREATE_LEAD: "➕",
    UPDATE_LEAD: "✏️",
    DELETE_LEAD: "🗑️",
    ASSIGN_LEAD: "👤",
    LOGIN: "🔑",
    LOGOUT: "🚪",
  };

  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-border-light text-sm">
      {icons[action] || "•"}
    </div>
  );
}

interface LeadActivityTimelineProps {
  leadId: string | null;
}

export function LeadActivityTimeline({ leadId }: LeadActivityTimelineProps) {
  const { data: activityData, isLoading } = useLeadActivity(leadId);
  const activities = activityData?.data || [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  if (!activities.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-sm text-text-muted">No activity recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {activities.map((log: { id: string; action: string; metadata?: { change?: string; from?: string; to?: string; assignedToUserId?: string }; createdAt: string; user?: { id: string; fullName: string; email: string } }, idx: number) => (
          <li key={log.id}>
            <div className="relative pb-8">
              {idx < activities.length - 1 && (
                <span
                  className="absolute left-4 top-8 -ml-px h-full w-0.5 bg-border-light"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex items-start gap-3">
                <ActivityIcon action={log.action} />
                <div className="min-w-0 flex-1">
                  <div>
                    <p className="text-sm font-medium text-text">
                      {ACTION_LABELS[log.action] || log.action}
                    </p>
                    {log.metadata?.change && (
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {log.metadata.change === "status"
                          ? `Status changed from ${log.metadata.from?.toLowerCase()} to ${log.metadata.to?.toLowerCase()}`
                          : `Details updated`}
                      </p>
                    )}
                    {log.metadata?.assignedToUserId && (
                      <p className="mt-0.5 text-xs text-text-secondary">
                        Assigned to a new agent
                      </p>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-text-muted">
                    <span>{log.user?.fullName || "System"}</span>
                    <span>•</span>
                    <time dateTime={log.createdAt}>
                      {new Date(log.createdAt).toLocaleString()}
                    </time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
