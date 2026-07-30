"use client";

import { useQuery } from "@tanstack/react-query";
import { getLeadActivity, getLeadById } from "@/services/lead.service";

export function useLeadDetail(id: string | null) {
  return useQuery({
    queryKey: ["lead", id],
    queryFn: () => getLeadById(id as string),
    enabled: !!id,
  });
}

export function useLeadActivity(id: string | null) {
  return useQuery({
    queryKey: ["lead-activity", id],
    queryFn: () => getLeadActivity(id as string),
    enabled: !!id,
  });
}