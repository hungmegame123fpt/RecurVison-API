"use client";
import { useState } from "react";
import { Button } from "antd";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Users, User } from "lucide-react";
import { useSubscription } from "@/contexts/SubscriptionContext";

interface PricingProps {
  onPlanSelect?: (planId: number, planName: string) => void;
}

export default function PricingComponent({ onPlanSelect }: PricingProps) {
  const { plans, currentPlanId } = useSubscription();
  const [activeTab, setActiveTab] = useState<"Individual" | "Enterprise">(
    "Individual"
  );
  const [individualSubTab, setIndividualSubTab] = useState<
    "Subscription" | "OneTime"
  >("Subscription");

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

  const isPopularPlan = (plan: any) => {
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

  return (
    <section className="relative min-h-screen bg-white overflow-hidden">
      <div className="container mx-auto p-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Select the perfect plan that fits your needs and unlock powerful
            features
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
            <div className="bg-gray-50 rounded-xl p-1.5 border border-gray-200 shadow-sm">
              <div className="flex space-x-1">
                <button
                  onClick={() => setIndividualSubTab("Subscription")}
                  className={`px-5 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    individualSubTab === "Subscription"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:bg-white hover:bg-opacity-50"
                  }`}
                >
                  Subscription Plans
                </button>
                <button
                  onClick={() => setIndividualSubTab("OneTime")}
                  className={`px-5 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    individualSubTab === "OneTime"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:bg-white hover:bg-opacity-50"
                  }`}
                >
                  One-time Services
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {currentPlans.map((plan) => {
            const isPopular = isPopularPlan(plan);
            const isCurrent = currentPlanId === plan.planId;

            return (
              <Card
                key={plan.planId}
                className={`relative rounded-3xl shadow-2xl border-0 overflow-hidden transition-all duration-500 hover:scale-105 ${
                  isPopular
                    ? "bg-black text-white transform scale-105"
                    : "bg-white"
                } ${isCurrent ? "ring-4 ring-green-400" : ""}`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-gradient-to-r from-green-400 to-green-500 text-black px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Current Plan Badge */}
                {isCurrent && !isPopular && (
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Current Plan
                    </div>
                  </div>
                )}

                <CardContent className="p-4">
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
                  <div className="mb-8">
                    <div
                      className={`text-center mb-4 ${
                        isPopular ? "text-gray-300" : "text-gray-600"
                      }`}
                    >
                      {"What's Included:"}
                    </div>
                    <div className="w-full h-px bg-gray-300 mb-6"></div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-4 mb-8">
                    {parseFeatures(plan.features).map(
                      (feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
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
                  <Button
                    className={`w-full py-4 rounded-full font-bold text-lg transition-all duration-300 ${
                      isCurrent ? "!text-green-600 !border-green-600" : ""
                    }`}
                    type={isCurrent ? "default" : "dashed"}
                    onClick={() => handlePlanClick(plan.planId, plan.planName)}
                    disabled={isCurrent}
                  >
                    {isCurrent ? "✓ Current Plan" : "Get Started"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Trust Indicators */}
        <div className="text-center mt-16">
          <div className="flex flex-wrap justify-center items-center gap-8 text-gray-600">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span>30-day money-back guarantee</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-purple-400 rounded-full mr-2"></div>
              <span>Secure payment</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
