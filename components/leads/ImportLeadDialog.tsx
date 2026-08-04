"use client";

import { useState } from "react";
import { LeadDialog } from "@/components/leads/LeadDialog";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";

interface ImportLeadDialogProps {
  open: boolean;
  onClose: () => void;
  onImport: (file: File, columnMapping: Record<string, string>) => void;
  isPending: boolean;
}

const NO_COLUMN = "";

export function ImportLeadDialog({
  open,
  onClose,
  onImport,
  isPending,
}: ImportLeadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [fullNameCol, setFullNameCol] = useState("");
  const [emailCol, setEmailCol] = useState("");
  const [phoneCol, setPhoneCol] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setFile(null);
    setHeaders([]);
    setFullNameCol("");
    setEmailCol("");
    setPhoneCol("");
    setError("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] || null;
    setError("");
    setFile(selected);
    setHeaders([]);
    setFullNameCol("");
    setEmailCol("");
    setPhoneCol("");

    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a .csv file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const firstLine = text.split(/\r?\n/)[0] || "";
      const cols = firstLine
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      setHeaders(cols);
      if (cols.length > 0) {
        setFullNameCol(cols[0]);
      }
    };
    reader.readAsText(selected);
  }

  function handleSubmit() {
    if (!file) {
      setError("Please choose a CSV file first");
      return;
    }
    if (!fullNameCol) {
      setError("Select the column that contains the lead name");
      return;
    }

    const columnMapping: Record<string, string> = { fullName: fullNameCol };
    if (emailCol) columnMapping.email = emailCol;
    if (phoneCol) columnMapping.phone = phoneCol;

    onImport(file, columnMapping);
  }

  return (
    <LeadDialog
      open={open}
      onClose={handleClose}
      title="Import Leads"
      description="Upload a CSV file and map its columns."
    >
      <div className="space-y-4">
        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}

        <input
          type="file"
          accept=".csv,text/csv,application/vnd.ms-excel"
          onChange={handleFileChange}
          className="block w-full text-sm text-text file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-primary-hover"
        />

        {headers.length > 0 && (
          <>
            <Select
              label="Full Name column (required)"
              value={fullNameCol}
              onChange={(e) => setFullNameCol(e.target.value)}
            >
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>

            <Select
              label="Email column"
              value={emailCol}
              onChange={(e) => setEmailCol(e.target.value)}
            >
              <option value={NO_COLUMN}>— none —</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>

            <Select
              label="Phone column"
              value={phoneCol}
              onChange={(e) => setPhoneCol(e.target.value)}
            >
              <option value={NO_COLUMN}>— none —</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>
          </>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} isLoading={isPending}>
            Import
          </Button>
        </div>
      </div>
    </LeadDialog>
  );
}
