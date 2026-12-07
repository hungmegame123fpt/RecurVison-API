"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PublicPricingComponent from "@/components/PublicPricingComponent";
import { useAuthStore } from "@/store/authStore";

export default function PricingPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  // Get authentication state from store
  const isUserAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Handle hydration mismatch by confirming we're on client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePlanSelect = (planId: number, planName: string) => {
    // Get user from store
    const user = useAuthStore.getState().user;

    // If not authenticated, redirect to login page with return URL
    if (!isUserAuthenticated) {
      const returnUrl = `/user/pricing?plan=${planName}&planId=${planId}`;
      router.push(`/auth?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    // Only allow Members to access pricing page
    if (user?.role === "Member") {
      // If authenticated and role is Member, go to the pricing page
      router.push(`/user/pricing?plan=${planName}&planId=${planId}`);
    }
    return;
  };

  // Only render component after client-side hydration to avoid mismatch
  if (!isClient) {
    return null; // Or a simple loading state
  }

  return <PublicPricingComponent onPlanSelect={handlePlanSelect} />;
}
