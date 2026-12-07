import { api } from "@/lib/axios";

export interface SubscriptionPlan {
  planId: number;
  planName: string;
  userType: "Individual" | "Enterprise";
  price: number;
  billingCycle: string;
  features: string;
  isActive: boolean;
  activeSubscriptionCount: number;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  paymentUrl: string;
  orderCode: number;
  subscriptionId: number;
}

export interface ActiveSubscription {
  subscriptionId: number;
  userId: number;
  planId: number;
  startDate: string;
  endDate: string | null;
  isAutoRenew: boolean;
  paymentStatus: string;
  lastPaymentDate: string | null;
  interviewPerDayRemaining: number;
  voiceInterviewRemaining: number;
  cvRemaining: number;
  lastQuotaResetDate: string;
  user: {
    userId: number;
    email: string;
    firstName: string;
    lastName: string;
    createdAt: string;
    lastLogin: string;
    accountStatus: string;
    googleId: string;
    emailVerified: boolean;
    // ... other user fields
  };
}

export const subscriptionApi = {
  // Get all subscription plans
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    try {
      const response = await api.raw.get("/SubscriptionPlans");
      return response.data;
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      throw error;
    }
  },

  // Create payment for a plan
  createPayment: async (planId: number): Promise<PaymentResponse> => {
    try {
      const response = await api.raw.post(
        `/Subscription/create-payment?planId=${planId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error creating payment:", error);
      throw error;
    }
  },

  // Get user's active subscription
  getActiveSubscription: async (): Promise<ActiveSubscription> => {
    try {
      const response = await api.raw.get("/Subscription/user/active");
      return response.data;
    } catch (error) {
      console.error("Error fetching active subscription:", error);
      throw error;
    }
  },
};
