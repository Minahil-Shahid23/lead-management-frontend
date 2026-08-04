"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteLead } from "@/services/lead.service";

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead"] });
      queryClient.invalidateQueries({ queryKey: ["lead-activity"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}