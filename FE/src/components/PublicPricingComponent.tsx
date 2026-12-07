"use client";
import { useState, useEffect } from "react";
import { Button, Tooltip } from "antd";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Users, User } from "lucide-react";
import { subscriptionApi, SubscriptionPlan } from "@/api/subscription";
import LoadingCustom from "./ui/LoadingCustom";
import { useAuthStore } from "@/store/authStore";

interface PricingProps {
  onPlanSelect?: (planId: number, planName: string) => void;
}

export default function PublicPricingComponent({ onPlanSelect }: PricingProps) {
  const [activeTab, setActiveTab] = useState<"Individual" | "Enterprise">(
    "Individual"
  );
  const [individualSubTab, setIndividualSubTab] = useState<
    "Subscription" | "OneTime"
  >("Subscription");
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const plansData = await subscriptionApi.getPlans();
      setPlans(plansData);
    } catch (err) {
      console.error("Error loading plans:", err);
      setError("Failed to load pricing plans");
    } finally {
      setLoading(false);
    }
  };

  const handlePlanClick = (planId: number, planName: string) => {
    if (onPlanSelect) {
      onPlanSelect(planId, planName);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const parseFeatures = (featuresString: string) => {
    return featuresString
      .split(";")
      .map((feature) => feature.trim())
      .filter((f) => f.length > 0);
  };

  const isPopularPlan = (plan: SubscriptionPlan) => {
    // For subscription plans, Monthly Plan is most popular
    if (
      plan.billingCycle !== "One-time" &&
      plan.planName.toLowerCase().includes("monthly")
    ) {
      return true;
    }

    // For one-time plans, Combo A is most popular
    if (
      plan.billingCycle === "One-time" &&
      plan.planName.toLowerCase().includes("combo")
    ) {
      return true;
    }

    return false;
  };

  // Group plans by userType and billing cycle
  const individualPlans = plans.filter(
    (plan) => plan.userType === "Individual"
  );
  const enterprisePlans = plans.filter(
    (plan) => plan.userType === "Enterprise"
  );

  // Further split individual plans into one-time and subscription plans
  const oneTimePlans = individualPlans.filter(
    (plan) => plan.billingCycle === "One-time"
  );
  const subscriptionPlans = individualPlans.filter(
    (plan) => plan.billingCycle !== "One-time"
  );

  // Determine which plans to display based on active tabs
  let currentPlans = enterprisePlans;
  if (activeTab === "Individual") {
    currentPlans =
      individualSubTab === "OneTime" ? oneTimePlans : subscriptionPlans;
  }

  if (loading) {
    return <LoadingCustom />;
  }

  if (error) {
    return (
      <section className="relative min-h-screen bg-white overflow-hidden">
        <div className="container mx-auto p-4 relative z-10">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-lg text-red-600 mb-4">{error}</p>
              <Button onClick={fetchPlans} type="primary">
                Retry
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen bg-[#043873] overflow-hidden">
      <div
        className="absolute inset-0 bg-no-repeat bg-cover bg-center"
        style={{
          backgroundImage: `url('/images/pricing.svg')`,
        }}
      ></div>
      <div
        className={`container mx-auto px-4 ${"pt-32 pb-20"} relative min-h-screen flex flex-col justify-center`}
      >
        <div className="text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-blue-100">
            Choose the perfect plan for your needs
          </p>
        </div>
        {/* Main Tab Navigation */}
        <div className="flex justify-center mb-6">
          <div className="bg-gray-100 rounded-2xl p-2 border border-gray-200">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab("Individual")}
                className={`flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300  cursor-pointer ${
                  activeTab === "Individual"
                    ? "bg-white text-gray-900 shadow-lg"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <User className="w-5 h-5 mr-2" />
                Individual
              </button>
              <button
                onClick={() => setActiveTab("Enterprise")}
                className={`flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 cursor-pointer ${
                  activeTab === "Enterprise"
                    ? "bg-white text-gray-900 shadow-lg"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Users className="w-5 h-5 mr-2" />
                Enterprise
              </button>
            </div>
          </div>
        </div>

        {/* Individual Sub-tabs */}
        {activeTab === "Individual" && (
          <div className="flex justify-center mb-8">
            <div className="bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-xl p-1.5 border border-white border-opacity-30">
              <div className="flex space-x-1">
                <button
                  onClick={() => setIndividualSubTab("Subscription")}
                  className={`px-5 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    individualSubTab === "Subscription"
                      ? "bg-white text-gray-900"
                      : "text-white hover:bg-white hover:bg-opacity-20"
                  }`}
                >
                  Subscription Plans
                </button>
                <button
                  onClick={() => setIndividualSubTab("OneTime")}
                  className={`px-5 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    individualSubTab === "OneTime"
                      ? "bg-white text-gray-900"
                      : "text-white hover:bg-white hover:bg-opacity-20"
                  }`}
                >
                  One-time Services
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div
          className={`grid gap-8 max-w-6xl mx-auto ${
            currentPlans.length === 1
              ? "grid-cols-1 max-w-md"
              : currentPlans.length === 2
              ? "grid-cols-1 md:grid-cols-2 max-w-4xl"
              : "lg:grid-cols-3 md:grid-cols-2"
          }`}
        >
          {currentPlans.map((plan) => {
            const isPopular = isPopularPlan(plan);

            return (
              <Card
                key={plan.planId}
                className={`relative rounded-3xl shadow-2xl border-0 overflow-hidden transition-all duration-500 h-full flex flex-col ${
                  isPopular
                    ? "bg-black text-white transform scale-105"
                    : "bg-white"
                }`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-gradient-to-r from-green-400 to-green-500 text-black px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </div>
                  </div>
                )}

                <CardContent className="px-8 py-4 flex-1 flex flex-col">
                  {/* Plan Header */}
                  <div className="mb-8">
                    <h3
                      className={`text-2xl font-bold mb-4 ${
                        isPopular ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {plan.planName}
                    </h3>

                    <div className="mb-2">
                      <span
                        className={`text-4xl font-bold ${
                          isPopular ? "text-white" : "text-gray-900"
                        }`}
                      >
                        {plan.price === 0 ? "0vnđ" : formatPrice(plan.price)}
                      </span>
                      {plan.price > 0 && plan.billingCycle !== "One-time" && (
                        <span
                          className={`text-lg ${
                            isPopular ? "text-gray-300" : "text-gray-600"
                          }`}
                        >
                          /
                          {plan.billingCycle === "Monthly"
                            ? "mo"
                            : plan.billingCycle === "Quarterly"
                            ? "quarter"
                            : "year"}
                        </span>
                      )}
                    </div>

                    {/* Service type badges */}
                    {plan.billingCycle === "One-time" && (
                      <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                        One-time Service
                      </div>
                    )}
                    {plan.billingCycle === "Annual" && (
                      <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        Save 20%
                      </div>
                    )}
                    {plan.billingCycle === "Quarterly" && (
                      <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        Save 10%
                      </div>
                    )}

                    <p
                      className={`mt-4 ${
                        isPopular ? "text-gray-300" : "text-gray-600"
                      }`}
                    >
                      {plan.price === 0
                        ? "Ideal for those who want to quickly experience AI technology before upgrading."
                        : plan.billingCycle === "Monthly"
                        ? "Suitable for working people who regularly need support to improve their CV, practice in-depth AI interviews, and receive career recommendations."
                        : plan.billingCycle === "One-time"
                        ? "Perfect for one-time specific needs without commitment to a subscription."
                        : "For serious users who want to invest long-term, optimize costs and enjoy premium privileges."}
                    </p>
                  </div>

                  {/* What's Included */}
                  <div className="mb-8 text-center">
                    <div
                      className={`mb-4 ${
                        isPopular ? "text-gray-300" : "text-gray-600"
                      }`}
                    >
                      {"What's Included:"}
                    </div>
                    <div className="w-full h-px bg-gray-300 mb-6"></div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-4 mb-8 flex-1 items-center">
                    {parseFeatures(plan.features).map(
                      (feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          <div className={`rounded-full p-1 mr-3 mt-0.5`}>
                            <Check
                              className={`w-5 h-5 ${
                                isPopular ? "text-white" : "text-green-500"
                              }  mt-0.5 flex-shrink-0`}
                            />
                          </div>
                          <span
                            className={`leading-relaxed ${
                              isPopular ? "text-gray-300" : "text-gray-700"
                            }`}
                          >
                            {feature}
                          </span>
                        </li>
                      )
                    )}
                  </ul>

                  {/* CTA Button */}
                  <div className="mt-auto">
                    {isAdmin ? (
                      <Tooltip title="Admin accounts cannot subscribe to plans">
                        <Button
                          className={`w-full py-4 rounded-full font-bold text-lg transition-all duration-300 ${
                            isPopular
                              ? "!bg-white !text-black !font-bold !border-white opacity-70"
                              : "opacity-70"
                          }`}
                          type={isPopular ? "primary" : "default"}
                          disabled={true}
                        >
                          Admin Access
                        </Button>
                      </Tooltip>
                    ) : (
                      <Button
                        className={`w-full py-4 rounded-full font-bold text-lg transition-all duration-300 ${
                          isPopular
                            ? "!bg-white !text-black !font-bold !border-white hover:!bg-gray-100 hover:!text-black"
                            : ""
                        }`}
                        type={isPopular ? "primary" : "default"}
                        onClick={() =>
                          handlePlanClick(plan.planId, plan.planName)
                        }
                      >
                        Get Started
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
