"use client";

import { useUser, useIsAuthenticated, useAuthActions } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authApi } from "@/api/auth/index";
import { useRouter } from "next/navigation";

export function UserProfile() {
  const user = useUser();
  const isAuthenticated = useIsAuthenticated();
  const { logout } = useAuthActions();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      router.push("/auth");
    } catch (error) {
      console.error("Logout error:", error);
      // Force logout even if API fails
      logout();
      router.push("/auth");
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage
          src={user.avatar}
          alt={`${user.firstName} ${user.lastName} `}
        />
        <AvatarFallback>
          {user.firstName
            ? user.firstName[0].toUpperCase() +
              (user.lastName ? user.lastName[0].toUpperCase() : "")
            : "U"}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col">
        <span className="text-sm font-medium">{`${user.firstName} ${user.lastName} `}</span>
        <span className="text-xs text-gray-500">{user.email}</span>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleLogout}
        className="ml-2"
      >
        Logout
      </Button>
    </div>
  );
}

export default UserProfile;
