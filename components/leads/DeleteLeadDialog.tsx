"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Button } from "@/components/ui/Button";

interface DeleteLeadDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  leadName: string;
  isPending: boolean;
}

export function DeleteLeadDialog({ open, onClose, onConfirm, leadName, isPending }: DeleteLeadDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-lg">
          <DialogTitle className="text-lg font-semibold text-text">
            Delete Lead
          </DialogTitle>
          <p className="mt-2 text-sm text-text-secondary">
            Are you sure you want to delete <span className="font-medium text-text">{leadName}</span>? This action cannot be undone.
          </p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={onConfirm} isLoading={isPending}>
              Delete
            </Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
