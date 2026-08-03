"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useLeads } from "@/hooks/leads/useLeads";
import { useCreateLead } from "@/hooks/leads/useCreateLead";
import { useUpdateLead } from "@/hooks/leads/useUpdateLead";
import { useDeleteLead } from "@/hooks/leads/useDeleteLead";
import { useImportLeads } from "@/hooks/leads/useImportLeads";
import { useAgents } from "@/hooks/leads/useAgents";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

import { LeadDialog } from "@/components/leads/LeadDialog";
import { LeadForm } from "@/components/leads/LeadForm";
import { ImportLeadDialog } from "@/components/leads/ImportLeadDialog";
import { DeleteLeadDialog } from "@/components/leads/DeleteLeadDialog";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-primary-light text-primary",
  CONTACTED: "bg-warning-light text-warning-text",
  QUALIFIED: "bg-info-light text-info-text",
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

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

function EmptyState({ onAdd, showAdd }: { onAdd: () => void; showAdd: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-border-light">
        <svg className="h-6 w-6 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      </div>
      <p className="mt-3 text-sm font-medium text-text">No leads found</p>
      {showAdd && (
        <>
          <p className="mt-1 text-sm text-text-muted">
            Get started by adding your first lead.
          </p>
          <Button onClick={onAdd} className="mt-4 gap-1.5">
            <PlusIcon className="h-4 w-4" />
            Add Lead
          </Button>
        </>
      )}
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-error-light">
        <svg className="h-6 w-6 text-error" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <p className="mt-3 text-sm font-medium text-text">Failed to load leads</p>
      <p className="mt-1 text-sm text-text-muted">{message}</p>
    </div>
  );
}

export default function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useLeads({ search: search || undefined, status: status || undefined, page, limit: 20 });
  const { data: agentsData } = useAgents();
  const createLeadMutation = useCreateLead();
  const updateLeadMutation = useUpdateLead();
  const deleteLeadMutation = useDeleteLead();
  const importLeadMutation = useImportLeads();

  const leads = data?.data?.leads || [];
  const meta = data?.data?.meta;
  const agents = agentsData?.data || [];

  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; fullName: string } | null>(null);

  function handleAssign(leadId: string, agentId: string) {
    updateLeadMutation.mutate({ id: leadId, data: { assignedToUserId: agentId || undefined } });
  }

  function handleCreate(data: { fullName: string; email: string; phone: string; source: string; status: string; notes: string; assignedToUserId: string }) {
    createLeadMutation.mutate(data, {
      onSuccess: () => {
        setCreateOpen(false);
      },
    });
  }

  function handleImport(file: File, columnMapping: Record<string, string>) {
    importLeadMutation.mutate(
      { file, columnMapping },
      {
        onSuccess: (res) => {
          setImportOpen(false);
          const summary = res?.data;
          const message =
            summary && typeof summary.imported === "number"
              ? `Imported ${summary.imported} lead${summary.imported === 1 ? "" : "s"}${
                  summary.failed ? `, ${summary.failed} failed` : ""
                }`
              : "Leads imported successfully";
          alert(message);
        },
      },
    );
  }

  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    deleteLeadMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
      },
      onError: () => {
        setDeleteTarget(null);
      },
    });
  }

  const apiError = error as { response?: { data?: { message?: string } } } | null;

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
          {isAdmin && (
            <div className="flex items-center gap-2 self-start">
              <Button
                variant="secondary"
                onClick={() => setImportOpen(true)}
                className="gap-1.5"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                Import
              </Button>
              <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
                <PlusIcon className="h-4 w-4" />
                Add Lead
              </Button>
            </div>
          )}
        </div>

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

        <div className="rounded-xl border border-border bg-surface shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : isError ? (
            <ErrorState message={apiError?.response?.data?.message || "An unexpected error occurred."} />
          ) : leads.length === 0 ? (
            <EmptyState onAdd={() => setCreateOpen(true)} showAdd={isAdmin} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-border-light/50">
                  <tr>
                    <th className="px-4 py-3 font-medium text-text-secondary">Name</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Contact</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Source</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Status</th>
                    {isAdmin && <th className="px-4 py-3 font-medium text-text-secondary">Assigned To</th>}
                    <th className="px-4 py-3 font-medium text-text-secondary">Created</th>
                    <th className="px-4 py-3 font-medium text-text-secondary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {leads.map((lead: { id: string; fullName: string; email: string | null; phone: string | null; source: string; status: string; assignedToUserId: string | null; assignedTo: { id: string; fullName: string } | null; createdAt: string }) => (
                    <tr key={lead.id} className="hover:bg-border-light/30">
                      <td className="px-4 py-3">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {lead.fullName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {lead.email || lead.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-text-secondary">
                          {lead.source?.charAt(0) + lead.source?.slice(1).toLowerCase().replace("_", " ") || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={lead.status} />
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <select
                            value={lead.assignedToUserId || ""}
                            onChange={(e) => handleAssign(lead.id, e.target.value)}
                            className="rounded-lg border border-border bg-surface px-2 py-1.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary-ring"
                          >
                            <option value="">Unassigned</option>
                            {agents.map((agent: { id: string; fullName: string }) => (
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
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/leads/${lead.id}`}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-border-light hover:text-text transition-colors"
                            aria-label="View lead"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ id: lead.id, fullName: lead.fullName })}
                              className="rounded-lg p-1.5 text-text-muted hover:bg-error-light hover:text-error transition-colors"
                              aria-label="Delete lead"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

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

      <LeadDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Lead"
        description="Create a new lead in the system."
      >
        {createOpen && (
          <LeadForm
            onSubmit={handleCreate}
            onCancel={() => setCreateOpen(false)}
            isPending={createLeadMutation.isPending}
            mode="create"
          />
        )}
      </LeadDialog>

      <ImportLeadDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
        isPending={importLeadMutation.isPending}
      />

      <DeleteLeadDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        leadName={deleteTarget?.fullName || ""}
        isPending={deleteLeadMutation.isPending}
      />
    </SidebarLayout>
  );
}
