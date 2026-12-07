"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Tabs } from "antd";
import NewPricingComponent from "@/components/NewPricingComponent";
import CurrentSubscriptionCard from "@/components/CurrentSubscriptionCard";
import { subscriptionApi } from "@/api/subscription";
import {
  SubscriptionProvider,
  useSubscription,
} from "@/contexts/SubscriptionContext";
import LoadingCustom from "@/components/ui/LoadingCustom";

const { TabPane } = Tabs;

function PricingPageContent() {
  const searchParams = useSearchParams();
  const { loading, error } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [activeTab, setActiveTab] = useState("current");

  useEffect(() => {
    const planName = searchParams.get("plan");
    const planIdParam = searchParams.get("planId");

    if (planName && planIdParam) {
      setSelectedPlan({ id: parseInt(planIdParam), name: planName });
      // Auto switch to upgrade tab when coming with plan selection
      setActiveTab("upgrade");
    } else if (planName) {
      // Try to find plan by name (for backward compatibility)
      setSelectedPlan({ id: 0, name: planName });
      setActiveTab("upgrade");
    }
  }, [searchParams]);

  // Listen for switch to upgrade tab event
  useEffect(() => {
    const handleSwitchToUpgrade = () => {
      setActiveTab("upgrade");
    };

    window.addEventListener("switchToUpgrade", handleSwitchToUpgrade);
    return () => {
      window.removeEventListener("switchToUpgrade", handleSwitchToUpgrade);
    };
  }, []);

  const handlePlanSelect = async (planId: number, planName: string) => {
    setSelectedPlan({ id: planId, name: planName });

    // Handle plan selection based on planId
    if (planId === 15) {
      // Starter Plan (Free)
      alert("You are already on the Free plan!");
      return;
    }

    setIsProcessingPayment(true);

    try {
      // Create payment for the selected plan directly
      const paymentResponse = await subscriptionApi.createPayment(planId);

      if (paymentResponse.success) {
        // Redirect to payment URL immediately
        window.location.href = paymentResponse.paymentUrl;
      } else {
        alert(`Error: ${paymentResponse.message}`);
        setIsProcessingPayment(false);
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Failed to create payment. Please try again.");
      setIsProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingCustom />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Error Loading Data
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            className="mb-8 custom-tabs"
          >
            <TabPane tab="Current Subscription" key="current">
              <div className="space-y-6">
                <CurrentSubscriptionCard />
              </div>
            </TabPane>

            <TabPane tab="Upgrade Plans" key="upgrade">
              <div className="space-y-6">
                {selectedPlan && (
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-blue-800 text-center">
                      You selected the <strong>{selectedPlan.name}</strong>{" "}
                      plan.
                      {selectedPlan.id !== 15 &&
                        " Click any plan to upgrade instantly!"}
                    </p>
                  </div>
                )}

                {isProcessingPayment && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <h3 className="text-lg font-semibold mb-2">
                          Processing Payment
                        </h3>
                        <p className="text-gray-600">
                          Creating secure payment link...
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          You will be redirected to PayOS payment page
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <NewPricingComponent onPlanSelect={handlePlanSelect} />
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    </>
  );
}

export default function UserPricingPage() {
  return (
    <SubscriptionProvider>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <LoadingCustom />
          </div>
        }
      >
        <PricingPageContent />
      </Suspense>
    </SubscriptionProvider>
  );
}
