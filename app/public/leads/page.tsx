"use client";

import { Suspense, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { capturePublicLead } from "@/services/lead.service";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

function PublicLeadCaptureForm() {
  const searchParams = useSearchParams();
  const organizationId = searchParams.get("orgId");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const mutation = useMutation({
    mutationFn: () => {
      if (!organizationId) {
        throw new Error("Organization ID is required");
      }
      return capturePublicLead({ ...formData, organizationId });
    },
    onSuccess: () => {
      alert("Lead captured successfully!");
      setFormData({ fullName: "", email: "", phone: "", message: "" });
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || "Failed to capture lead");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationId) {
      alert("Organization ID is required. Please access this page with a valid organization link.");
      return;
    }
    if (!formData.fullName || !formData.email) {
      alert("Please fill in required fields");
      return;
    }
    mutation.mutate();
  };

  if (!organizationId) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-text mb-2">Invalid Link</h1>
          <p className="text-sm text-text-muted">Please access this page with a valid organization link containing the organization ID.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-text mb-2">Contact Us</h1>
        <p className="text-sm text-text-muted mb-6">Fill out the form below and we'll get back to you.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name *"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder="John Doe"
            required
          />

          <Input
            label="Email *"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="john@example.com"
            required
          />

          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+1234567890"
          />

          <Input
            label="Message"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Tell us about your needs..."
          />

          <Button
            type="submit"
            isLoading={mutation.isPending}
            fullWidth
            className="mt-6"
          >
            Submit
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function PublicLeadCapturePage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      }
    >
      <PublicLeadCaptureForm />
    </Suspense>
  );
}
