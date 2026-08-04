"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { importLeads } from "@/services/lead.service";

interface ImportLeadsPayload {
  file: File;
  columnMapping: Record<string, string>;
}

export function useImportLeads() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, columnMapping }: ImportLeadsPayload) =>
      importLeads(file, columnMapping),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead"] });
      queryClient.invalidateQueries({ queryKey: ["lead-activity"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
