"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  subscriptionApi,
  SubscriptionPlan,
  ActiveSubscription,
} from "@/api/subscription";

interface SubscriptionContextType {
  plans: SubscriptionPlan[];
  activeSubscription: ActiveSubscription | null;
  currentPlanId: number | null;
  loading: boolean;
  error: string | null;
  refetchData: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(
  undefined
);

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error(
      "useSubscription must be used within a SubscriptionProvider"
    );
  }
  return context;
};

interface SubscriptionProviderProps {
  children: ReactNode;
}

export const SubscriptionProvider: React.FC<SubscriptionProviderProps> = ({
  children,
}) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [activeSubscription, setActiveSubscription] =
    useState<ActiveSubscription | null>(null);
  const [currentPlanId, setCurrentPlanId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load subscription plans
      const plansData = await subscriptionApi.getPlans();
      setPlans(plansData.filter((plan) => plan.isActive));

      // Load current active subscription
      try {
        const activeSubscriptionData =
          await subscriptionApi.getActiveSubscription();
        setActiveSubscription(activeSubscriptionData);
        setCurrentPlanId(activeSubscriptionData.planId);
      } catch (error) {
        setActiveSubscription(null);
        setCurrentPlanId(null);
      }
    } catch (error) {
      console.error("Error loading subscription data:", error);
      setError("Failed to load subscription data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const refetchData = async () => {
    await loadData();
  };

  const value: SubscriptionContextType = {
    plans,
    activeSubscription,
    currentPlanId,
    loading,
    error,
    refetchData,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};
