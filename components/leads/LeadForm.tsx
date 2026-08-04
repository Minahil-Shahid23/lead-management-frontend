"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { useAgents } from "@/hooks/leads/useAgents";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"] as const;
const SOURCE_OPTIONS = ["MANUAL", "IMPORT", "PUBLIC_FORM"] as const;

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

interface LeadFormData {
  fullName: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  notes: string;
  assignedToUserId: string;
}

interface LeadFormProps {
  initialData?: Partial<LeadFormData>;
  onSubmit: (data: LeadFormData) => void;
  onCancel: () => void;
  isPending: boolean;
  mode: "create" | "edit";
}

export function LeadForm({ initialData, onSubmit, onCancel, isPending, mode }: LeadFormProps) {
  const { user } = useAuth();
  const isSalesAgent = user?.role === "SALES_AGENT" && mode === "edit";
  const { data: agentsData } = useAgents();
  const agents = agentsData?.data || [];

  const [fullName, setFullName] = useState(initialData?.fullName || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [source, setSource] = useState(initialData?.source || "MANUAL");
  const [status, setStatus] = useState(initialData?.status || "NEW");
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [assignedToUserId, setAssignedToUserId] = useState(initialData?.assignedToUserId || "");
  const [formError, setFormError] = useState("");

  function validate(): string | null {
    if (!fullName.trim()) return "Full name is required";
    if (fullName.trim().length < 2) return "Full name must be at least 2 characters";
    if (email && !validateEmail(email)) return "Invalid email format";
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    onSubmit({
      fullName: fullName.trim(),
      email: email.trim() || "",
      phone: phone.trim() || "",
      source,
      status,
      notes,
      assignedToUserId,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <Alert type="error" message={formError} onClose={() => setFormError("")} />
      )}

      {isSalesAgent ? (
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </Select>
      ) : (
        <>
          <Input
            label="Full Name"
            type="text"
            placeholder="e.g. John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              {SOURCE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ")}
                </option>
              ))}
            </Select>

            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </div>

          <Select
            label="Assigned Agent"
            value={assignedToUserId}
            onChange={(e) => setAssignedToUserId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {agents.map((agent: { id: string; fullName: string }) => (
              <option key={agent.id} value={agent.id}>
                {agent.fullName}
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-secondary">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about this lead..."
              rows={3}
              className="block w-full rounded-lg border border-border px-3 py-2.5 text-sm text-text placeholder-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary-ring focus:border-primary bg-surface"
            />
          </div>
        </>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {mode === "create" ? "Create Lead" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
