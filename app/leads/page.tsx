"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLeads } from "@/hooks/leads/useLeads";
import { useUpdateLead } from "@/hooks/leads/useUpdateLead";
import { useAgents } from "@/hooks/leads/useAgents";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "CONVERTED", "LOST"];

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-primary-light text-primary",
  CONTACTED: "bg-warning-light text-warning-text",
  CONVERTED: "bg-success-light text-success-text",
  LOST: "bg-error-light text-error-text",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || "bg-border-light text-text-muted"}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-border-light">
        <svg className="h-6 w-6 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      </div>
      <p className="mt-3 text-sm font-medium text-text">No leads found</p>
      <p className="mt-1 text-sm text-text-muted">
        New leads will show up here as they come in.
      </p>
    </div>
  );
}

export default function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useLeads({ search: search || undefined, status: status || undefined, page, limit: 20 });
  const { data: agentsData } = useAgents();
  const updateLeadMutation = useUpdateLead();

  const leads = data?.data?.leads || [];
  const meta = data?.data?.meta;
  const agents = agentsData?.data || [];

  function handleStatusChange(leadId: string, newStatus: string) {
    updateLeadMutation.mutate({ id: leadId, data: { status: newStatus } });
  }

  function handleAssign(leadId: string, agentId: string) {
    updateLeadMutation.mutate({ id: leadId, data: { assignedToUserId: agentId || undefined } });
  }

  return (
    <SidebarLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-text">Leads</h1>
            <p className="mt-1 text-sm text-text-secondary">
              {meta?.total ?? 0} total lead{meta?.total === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="sm:w-72">
            <Input
              placeholder="Search by name or email..."
              leftIcon={<SearchIcon className="h-5 w-5" />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:w-48">
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-surface shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : leads.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-border-light/50">
                  <tr>
                    <th className="px-4 py-3 font-medium text-text-secondary">Name</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Contact</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Status</th>
                    {isAdmin && <th className="px-4 py-3 font-medium text-text-secondary">Assigned To</th>}
                    <th className="px-4 py-3 font-medium text-text-secondary">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {leads.map((lead: any) => (
                    <tr key={lead.id} className="hover:bg-border-light/30">
                      <td className="px-4 py-3 font-medium text-text">{lead.fullName}</td>
                      <td className="px-4 py-3 text-text-secondary">
                        {lead.email || lead.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          className="rounded-lg border-0 bg-transparent text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-ring"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0) + s.slice(1).toLowerCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <select
                            value={lead.assignedToUserId || ""}
                            onChange={(e) => handleAssign(lead.id, e.target.value)}
                            className="rounded-lg border border-border bg-surface px-2 py-1.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary-ring"
                          >
                            <option value="">Unassigned</option>
                            {agents.map((agent: any) => (
                              <option key={agent.id} value={agent.id}>
                                {agent.fullName}
                              </option>
                            ))}
                          </select>
                        </td>
                      )}
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-text-muted">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page >= meta.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}