"use client";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useLeadDetail } from "@/hooks/leads/useLeadActivity";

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
  const { data: leadData, isLoading, isError } = useLeadDetail(leadId);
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

  const infoRows = [
    { label: "Email", value: lead.email || "—" },
    { label: "Phone", value: lead.phone || "—" },
    { label: "Source", value: SOURCE_LABELS[lead.source as string] || lead.source || "—" },
    { label: "Status", value: <StatusBadge status={lead.status} /> },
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
    </div>
  );
}
