"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { LeadDetailsCard } from "@/components/leads/LeadDetailsCard";
import { LeadActivityTimeline } from "@/components/leads/LeadActivityTimeline";
import { LeadDialog } from "@/components/leads/LeadDialog";
import { LeadForm } from "@/components/leads/LeadForm";
import { DeleteLeadDialog } from "@/components/leads/DeleteLeadDialog";
import { useLeadDetail } from "@/hooks/leads/useLeadActivity";
import { useUpdateLead } from "@/hooks/leads/useUpdateLead";
import { useDeleteLead } from "@/hooks/leads/useDeleteLead";

function BackIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

export default function LeadDetailPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: leadData } = useLeadDetail(id);
  const updateLeadMutation = useUpdateLead();
  const deleteLeadMutation = useDeleteLead();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const lead = leadData?.data;

  function handleEdit(data: { fullName: string; email: string; phone: string; source: string; status: string; notes: string; assignedToUserId: string }) {
    updateLeadMutation.mutate(
      { id, data },
      {
        onSuccess: () => {
          setSuccess("Lead updated successfully");
          setEditOpen(false);
        },
        onError: (err: unknown) => {
          const apiErr = err as { response?: { data?: { message?: string } } };
          setError(apiErr?.response?.data?.message || "Failed to update lead");
        },
      },
    );
  }

  function handleDelete() {
    deleteLeadMutation.mutate(id, {
      onSuccess: () => {
        router.push("/leads");
      },
      onError: (err: unknown) => {
        const apiErr = err as { response?: { data?: { message?: string } } };
        setError(apiErr?.response?.data?.message || "Failed to delete lead");
        setDeleteOpen(false);
      },
    });
  }

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.push("/leads")}
            className="gap-1.5"
          >
            <BackIcon />
            Back to Leads
          </Button>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => setEditOpen(true)}
                className="gap-1.5"
              >
                <EditIcon />
                Edit
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                className="gap-1.5"
              >
                <TrashIcon />
                Delete
              </Button>
            </div>
          )}
        </div>

        {success && (
          <div className="mb-4">
            <Alert type="success" message={success} onClose={() => setSuccess("")} />
          </div>
        )}

        {error && (
          <div className="mb-4">
            <Alert type="error" message={error} onClose={() => setError("")} />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <LeadDetailsCard leadId={id} />
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-text mb-4">Activity Timeline</h3>
              <LeadActivityTimeline leadId={id} />
            </div>
          </div>
        </div>
      </div>

      <LeadDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Lead"
        description="Update lead information."
      >
        {editOpen && lead && (
          <LeadForm
            initialData={{
              fullName: lead.fullName,
              email: lead.email || "",
              phone: lead.phone || "",
              source: lead.source,
              status: lead.status,
              assignedToUserId: lead.assignedToUserId || "",
            }}
            onSubmit={handleEdit}
            onCancel={() => setEditOpen(false)}
            isPending={updateLeadMutation.isPending}
            mode="edit"
          />
        )}
      </LeadDialog>

      <DeleteLeadDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        leadName={lead?.fullName || "this lead"}
        isPending={deleteLeadMutation.isPending}
      />
    </SidebarLayout>
  );
}
