"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getOrganizationSettings } from "@/services/settings.service";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import BusinessInfoForm from "@/components/settings/BusinessInfoForm";
import WorkingHoursForm from "@/components/settings/WorkingHoursForm";
import TeamInviteForm from "@/components/settings/TeamInviteForm";
import BillingForm from "@/components/settings/BillingForm";

type TabType = "business" | "hours" | "team" | "billing";

export default function SettingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>("business");

  const { data: orgData, isLoading } = useQuery({
    queryKey: ["organization-settings"],
    queryFn: getOrganizationSettings,
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <SidebarLayout>
        <div className="flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </SidebarLayout>
    );
  }

  const org = orgData?.data;

  const tabs = [
    { id: "business" as TabType, label: "Business Info", icon: "🏢" },
    { id: "hours" as TabType, label: "Working Hours", icon: "🕐" },
    { id: "team" as TabType, label: "Team Invite", icon: "👥" },
    { id: "billing" as TabType, label: "Billing", icon: "💳" },
  ];

  const handleFormSuccess = () => {
    // Invalidate queries to refresh data after settings updates
    queryClient.invalidateQueries({ queryKey: ["organization-settings"] });
  };

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-text mb-6">Settings</h1>

        {/* Tab Navigation */}
        <div className="border-b border-border mb-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-text-muted hover:text-text hover:border-border"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          {activeTab === "business" && (
            <BusinessInfoForm
              initialData={org ? {
                name: org.name,
                industry: org.industry,
                companySize: org.companySize,
                timezone: org.timezone,
                location: org.location,
              } : undefined}
              onSuccess={handleFormSuccess}
              isSettingsMode={true}
            />
          )}

          {activeTab === "hours" && (
            <WorkingHoursForm
              initialData={org?.workingHours}
              onSuccess={handleFormSuccess}
              isSettingsMode={true}
            />
          )}

          {activeTab === "team" && (
            <TeamInviteForm onSuccess={handleFormSuccess} isSettingsMode={true} />
          )}

          {activeTab === "billing" && (
            <BillingForm
              initialPlan={org?.subscriptionTier}
              onSuccess={handleFormSuccess}
              isSettingsMode={true}
            />
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
