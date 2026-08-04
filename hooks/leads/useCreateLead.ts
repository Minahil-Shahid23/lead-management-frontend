"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLead } from "@/services/lead.service";

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: Parameters<typeof createLead>[0],
    ) => createLead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead"] });
      queryClient.invalidateQueries({ queryKey: ["lead-activity"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
