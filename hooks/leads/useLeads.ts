"use client";

import { useQuery } from "@tanstack/react-query";
import { getLeads } from "@/services/lead.service";

interface UseLeadsParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export function useLeads(params: UseLeadsParams) {
  return useQuery({
    queryKey: ["leads", params],
    queryFn: () => getLeads(params),
  });
}