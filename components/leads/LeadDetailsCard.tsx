"use client";

import { useState } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Alert } from "@/components/ui/Alert";
import { useAuth } from "@/hooks/useAuth";
import { useLeadDetail } from "@/hooks/leads/useLeadActivity";
import { useUpdateLead } from "@/hooks/leads/useUpdateLead";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"] as const;

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-primary-light text-primary",
  CONTACTED: "bg-warning-light text-warning-text",
  QUALIFIED: "bg-info-light text-info-text",
  CONVERTED: "bg-success-light text-success-text",
  LOST: "bg-error-light text-error-text",
};

const SOURCE_LABELS: Record<string, string> = {
  MANUAL: "Manual",
  IMPORT: "Import",
  PUBLIC_FORM: "Public Form",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || "bg-border-light text-text-muted"}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

interface LeadDetailsCardProps {
  leadId: string | null;
}

export function LeadDetailsCard({ leadId }: LeadDetailsCardProps) {
  const { user } = useAuth();
  const canChangeStatus = user?.role === "ADMIN" || user?.role === "SALES_AGENT";
  const { data: leadData, isLoading, isError } = useLeadDetail(leadId);
  const updateStatusMutation = useUpdateLead();
  const [statusFeedback, setStatusFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const lead = leadData?.data;

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="rounded-xl border border-error-border bg-error-light p-6 text-center">
        <p className="text-sm font-medium text-error-text">Failed to load lead details.</p>
      </div>
    );
  }

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextStatus = e.target.value;
    if (nextStatus === lead.status) return;
    setStatusFeedback(null);
    updateStatusMutation.mutate(
      { id: leadId as string, data: { status: nextStatus } },
      {
        onSuccess: () => {
          setStatusFeedback({ type: "success", message: "Status updated successfully" });
        },
        onError: (err: unknown) => {
          const apiErr = err as { response?: { data?: { message?: string } } };
          setStatusFeedback({
            type: "error",
            message: apiErr?.response?.data?.message || "Failed to update status",
          });
        },
      },
    );
  }

  const infoRows = [
    { label: "Email", value: lead.email || "—" },
    { label: "Phone", value: lead.phone || "—" },
    { label: "Source", value: SOURCE_LABELS[lead.source as string] || lead.source || "—" },
    {
      label: "Status",
      value: canChangeStatus ? (
        <div className="flex items-center justify-end gap-2">
          <select
            value={lead.status}
            onChange={handleStatusChange}
            disabled={updateStatusMutation.isPending}
            aria-label="Status"
            className="rounded-lg border border-border bg-surface px-2 py-1.5 text-xs font-medium text-text focus:outline-none focus:ring-2 focus:ring-primary-ring disabled:cursor-not-allowed disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          {updateStatusMutation.isPending && <LoadingSpinner size="sm" />}
        </div>
      ) : (
        <StatusBadge status={lead.status} />
      ),
    },
    {
      label: "Assigned To",
      value: lead.assignedTo ? lead.assignedTo.fullName : "Unassigned",
    },
    {
      label: "Created",
      value: new Date(lead.createdAt).toLocaleString(),
    },
    {
      label: "Last Updated",
      value: new Date(lead.updatedAt).toLocaleString(),
    },
  ];

  return (
    <div className="divide-y divide-border-light">
      <div className="pb-4">
        <h3 className="text-xl font-semibold text-text">{lead.fullName}</h3>
      </div>
      <dl className="divide-y divide-border-light">
        {infoRows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-3">
            <dt className="text-sm text-text-secondary">{row.label}</dt>
            <dd className="text-sm font-medium text-text text-right">{row.value}</dd>
          </div>
        ))}
      </dl>

      {statusFeedback && (
        <div className="pt-4">
          <Alert
            type={statusFeedback.type}
            message={statusFeedback.message}
            onClose={() => setStatusFeedback(null)}
          />
        </div>
      )}
    </div>
  );
}
