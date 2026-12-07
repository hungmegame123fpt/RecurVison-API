// Revenue Analytics types
export interface RevenueData {
  month: string;
  revenue: number;
  growth: number;
}

export interface ServiceRevenue {
  service: string;
  revenue: number;
  percentage: number;
  color: string;
}

export interface RevenueStats {
  totalRevenue: number;
  monthlyGrowth: number;
  averageRevenuePerUser: number;
  activeSubscriptions: number;
}

export interface PaymentMethod {
  method: string;
  amount: number;
  percentage: number;
  transactions: number;
}

export interface TopCustomer {
  fullName: string;
  email: string;
  totalSpent: number;
  subscriptionPlan: string;
  lastPaymentDate: string;
}

export interface CompleteRevenueResponse {
  totalRevenue: number;
  monthlyGrowth: number;
  avgRevenuePerUser: number;
  activeSubscriptions: number;
  monthlyRevenueTrend: {
    month: string;
    revenue: number;
  }[];
}

// Import axios instance
import axiosInstance from "@/lib/axios";

// Function for fetching mock data - only used for APIs that aren't implemented yet
async function fetchMock<T>(path: string): Promise<T> {
  const res = await fetch(`/fakedata/${path}`);
  if (!res.ok) throw new Error(`Failed to fetch mock: ${path}`);
  const json = await res.json();
  return json.data ?? json;
}

// Revenue Analytics API
export const revenueApi = {
  // Get revenue statistics
  getRevenueStats: async (): Promise<RevenueStats> => {
    try {
      const response = await axiosInstance.get<CompleteRevenueResponse>(
        "/AdminStatistics/revenue"
      );

      return {
        totalRevenue: response.data.totalRevenue,
        monthlyGrowth: response.data.monthlyGrowth,
        averageRevenuePerUser: response.data.avgRevenuePerUser,
        activeSubscriptions: response.data.activeSubscriptions,
      };
    } catch (error) {
      console.error("Error fetching revenue stats:", error);
      throw error;
    }
  },

  // Get monthly revenue data
  getMonthlyRevenue: async (): Promise<RevenueData[]> => {
    try {
      const response = await axiosInstance.get<CompleteRevenueResponse>(
        "/AdminStatistics/revenue"
      );

      // Map the API response to our RevenueData interface
      return response.data.monthlyRevenueTrend.map((item) => ({
        month: item.month,
        revenue: item.revenue,
        growth: 0, // API doesn't provide growth data, default to 0
      }));
    } catch (error) {
      console.error("Error fetching monthly revenue:", error);
      throw error;
    }
  },

  // Get service revenue breakdown
  getServiceRevenue: async (): Promise<ServiceRevenue[]> => {
    try {
      // API endpoint not available yet - this would be updated when API is ready
      throw new Error("API not implemented");
    } catch (error) {
      console.warn("Mock: getServiceRevenue");
      const data = await fetchMock<{ services: ServiceRevenue[] }>(
        "service-revenue.json"
      );
      return data.services;
    }
  },

  // Get payment methods breakdown
  getPaymentMethods: async (): Promise<PaymentMethod[]> => {
    console.warn("Mock: getPaymentMethods");
    const data = await fetchMock<{ methods: PaymentMethod[] }>(
      "payment-methods.json"
    );
    return data.methods;
  },

  // Get top customers
  getTopCustomers: async (): Promise<TopCustomer[]> => {
    try {
      const response = await axiosInstance.get<TopCustomer[]>(
        "/AdminStatistics/top-customers"
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching top customers:", error);
      throw error;
    }
  },

  // Export revenue report
  exportRevenueReport: async (
    format: "excel" | "pdf",
    period: string
  ): Promise<void> => {
    try {
      // TODO: Implement when API endpoint is available
      // await axiosInstance.get(`/AdminStatistics/export-revenue?format=${format}&period=${period}`);
      throw new Error("API not implemented");
    } catch (error) {
      console.warn("Mock: exportRevenueReport", { format, period });
      return Promise.resolve();
    }
  },
};
