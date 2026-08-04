"use client";

import { useQuery } from "@tanstack/react-query";
import { getAgents } from "@/services/lead.service";

export function useAgents() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: getAgents,
  });
}