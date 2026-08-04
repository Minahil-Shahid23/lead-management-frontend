"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inviteTeam } from "@/services/onboarding.services";
import type { ApiResponse } from "@/types/api";
import type { TeamInviteRequest, TeamInviteResponse } from "@/types/onboarding";

export function useTeamInvite() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<TeamInviteResponse>, Error, TeamInviteRequest>({
    mutationFn: (data) => inviteTeam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["onboarding-state"] });
    },
  });
}