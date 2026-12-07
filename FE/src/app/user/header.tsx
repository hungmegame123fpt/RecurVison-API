"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  User,
  CreditCard,
  LogOut,
  Settings,
  HelpCircle,
  Crown,
} from "lucide-react";
import { authApi } from "@/api/auth/index";
import { cvApi, UserQuota } from "@/api/CV";
import { useRouter } from "next/navigation";
import { useUser } from "@/store/authStore";
import { useState, useEffect } from "react";

export function Header() {
  const router = useRouter();
  const user = useUser();
  const [quota, setQuota] = useState<UserQuota | null>(null);

  useEffect(() => {
    // Load user quota on component mount
    const loadQuota = async () => {
      try {
        const quotaData = await cvApi.getUserQuota();
        setQuota(quotaData);
      } catch (error) {
        console.error("Failed to load quota:", error);
      }
    };

    if (user) {
      loadQuota();
    }
  }, [user]);

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
      router.push("/auth");
    } catch (error) {
      console.error("Logout failed:", error);
      // Force redirect even if logout fails
      router.push("/auth");
    }
  };

  if (!user) {
    return null;
  }

  // Calculate used analyses and percentage
  const usedAnalyses = quota ? quota.maxCvsAllowed - quota.cvRemaining : 0;
  const percentage = quota
    ? Math.round((usedAnalyses / quota.maxCvsAllowed) * 100)
    : 0;

  const usedInterviews = quota
    ? quota.maxInterviewPerDay - quota.interviewPerDayRemaining
    : 0;
  const interviewPercentage = quota
    ? Math.round((usedInterviews / quota.maxInterviewPerDay) * 100)
    : 0;

  return (
    <header className="flex h-14 items-center justify-end  border-gray-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="cursor-pointer">
          <HelpCircle className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-8 w-8 rounded-full cursor-pointer"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.avatar} />
                <AvatarFallback className="bg-blue-600 text-white text-sm">
                  {user.firstName
                    ? user.firstName[0].toUpperCase() +
                      (user.lastName ? user.lastName[0].toUpperCase() : "")
                    : "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex items-center gap-3 p-2">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={user.avatar} alt={user.firstName} />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {user.firstName
                      ? user.firstName[0].toUpperCase() +
                        (user.lastName ? user.lastName[0].toUpperCase() : "")
                      : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium leading-none">
                      {user.firstName} {user.lastName}
                    </p>
                  </div>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigation("/user/profile")}
            >
              <User className="mr-2 h-4 w-4" />
              <span>Profile Settings</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigation("/user/settings")}
            >
              <Settings className="mr-2 h-4 w-4" />
              <span>Account Settings</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigation("/user/pricing")}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              <div className="flex flex-col">
                <span>Billing & Pricing</span>
                <span className="text-xs text-muted-foreground">
                  Manage your subscription
                </span>
              </div>
            </DropdownMenuItem>

            <div className="px-2 py-2">
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                  <span className="font-medium">
                    {quota
                      ? `${usedAnalyses} / ${quota.maxCvsAllowed}`
                      : "Loading..."}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                {quota && quota.cvRemaining <= 5 && (
                  <div className="text-xs text-orange-600 mt-1">
                    {quota.cvRemaining} of your dayily analyses remaining
                  </div>
                )}
              </div>
            </div>

            <div className="px-2 py-2">
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                  <span className="font-medium">
                    {quota
                      ? `${usedInterviews} / ${quota.maxInterviewPerDay}`
                      : "Loading..."}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${interviewPercentage}%` }}
                  ></div>
                </div>
                {quota && quota.interviewPerDayRemaining <= 5 && (
                  <div className="text-xs text-orange-600 mt-1">
                    {quota.interviewPerDayRemaining} of your daily interviews
                    remaining
                  </div>
                )}
              </div>
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer text-red-600 focus:text-red-600"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
