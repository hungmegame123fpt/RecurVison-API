"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "antd";
import { useSubscription } from "@/contexts/SubscriptionContext";
import {
  Calendar,
  Users,
  MessageSquare,
  Mic,
  FileText,
  RefreshCw,
} from "lucide-react";

export default function CurrentSubscriptionCard() {
  const { activeSubscription, loading, error, refetchData } = useSubscription();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "expired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPlanName = (planId: number) => {
    const planNames: { [key: number]: string } = {
      15: "Starter Plan",
      16: "Monthly Plan",
      17: "Quarterly Plan",
      18: "Annual Plan",
      19: "Enterprise Plan",
    };
    return planNames[planId] || `Plan ${planId}`;
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin mr-2" />
            <span>Loading subscription details...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !activeSubscription) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <p>{error || "No subscription found"}</p>
            <Button onClick={refetchData} className="mt-4">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Current Subscription</span>
          <Badge className={getStatusColor(activeSubscription.paymentStatus)}>
            {activeSubscription.paymentStatus}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Plan Info */}
        <div>
          <h3 className="text-lg font-semibold mb-2">
            {getPlanName(activeSubscription.planId)}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-blue-500" />
              <span>Started: {formatDate(activeSubscription.startDate)}</span>
            </div>
            {activeSubscription.endDate && (
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-red-500" />
                <span>Expires: {formatDate(activeSubscription.endDate)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Usage Stats */}
        <div>
          <h4 className="font-medium mb-3">Current Usage</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <MessageSquare className="w-4 h-4 mr-2 text-blue-500" />
                <span className="text-sm">Text Interviews</span>
              </div>
              <span className="font-semibold text-blue-700">
                {activeSubscription.interviewPerDayRemaining}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center">
                <Mic className="w-4 h-4 mr-2 text-purple-500" />
                <span className="text-sm">Voice Interviews</span>
              </div>
              <span className="font-semibold text-purple-700">
                {activeSubscription.voiceInterviewRemaining}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <FileText className="w-4 h-4 mr-2 text-green-500" />
                <span className="text-sm">CVs Remaining</span>
              </div>
              <span className="font-semibold text-green-700">
                {activeSubscription.cvRemaining}
              </span>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="pt-4 border-t">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2 text-gray-500" />
            <span className="text-sm text-gray-600">
              {activeSubscription.user.firstName}{" "}
              {activeSubscription.user.lastName} (
              {activeSubscription.user.email})
            </span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Last quota reset:{" "}
            {formatDate(activeSubscription.lastQuotaResetDate)}
          </div>
        </div>

        {/* Auto Renewal */}
        <div className="flex items-center justify-between pt-4 border-t">
          <span className="text-sm">Auto Renewal</span>
          <Badge
            variant={activeSubscription.isAutoRenew ? "default" : "secondary"}
          >
            {activeSubscription.isAutoRenew ? "Enabled" : "Disabled"}
          </Badge>
        </div>

        {/* Upgrade CTA */}
        {activeSubscription.planId === 15 && (
          <div className="pt-4 border-t">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">
                🚀 Ready to unlock more features?
              </h4>
              <p className="text-sm text-blue-700 mb-3">
                Upgrade to get unlimited CV evaluations, more interview
                sessions, and advanced features!
              </p>
              <Button
                className="w-full"
                type="primary"
                onClick={() => {
                  const event = new CustomEvent("switchToUpgrade");
                  window.dispatchEvent(event);
                }}
              >
                View Upgrade Plans
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
