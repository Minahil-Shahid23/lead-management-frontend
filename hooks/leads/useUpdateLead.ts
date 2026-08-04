"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateLead } from "@/services/lead.service";

interface UpdateLeadPayload {
  id: string;
  data: {
    status?: string;
    assignedToUserId?: string;
    fullName?: string;
    email?: string;
    phone?: string;
  };
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateLeadPayload) => updateLead(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead"] });
      queryClient.invalidateQueries({ queryKey: ["lead-activity"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}