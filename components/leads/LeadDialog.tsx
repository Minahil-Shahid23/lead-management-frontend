"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

interface LeadDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function LeadDialog({ open, onClose, title, description, children }: LeadDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-lg">
          <DialogTitle className="text-lg font-semibold text-text">
            {title}
          </DialogTitle>
          {description && (
            <p className="mt-1 text-sm text-text-secondary">{description}</p>
          )}
          <div className="mt-4">
            {children}
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
