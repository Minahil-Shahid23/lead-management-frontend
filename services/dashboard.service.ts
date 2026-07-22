import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

interface DashboardMetrics {
  totalLeads: number;
  recentActivityLogs: Array<{
    id: string;
    action: string;
    createdAt: string;
    metadata: any;
    user: {
      id: string;
      fullName: string;
      email: string;
    };
    lead?: {
      id: string;
      fullName: string;
    };
  }>;
  leadStatusBreakdown: Array<{
    status: string;
    count: number;
  }>;
  leadTrends: Array<{
    date: string;
    count: number;
  }>;
}

export const getDashboardMetrics = async (): Promise<ApiResponse<DashboardMetrics>> => {
  const response = await api.get<ApiResponse<DashboardMetrics>>("/dashboard");
  return response.data;
};
