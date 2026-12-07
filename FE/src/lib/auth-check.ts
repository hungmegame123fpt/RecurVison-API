"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/api/auth";
import { syncRoleToCookie } from "./auth-utils";

/**
 * Hook to check authentication status on app startup
 * This will verify if HTTP-only cookies are valid and sync with store
 */
export function useAuthCheck() {
  const { isAuthenticated, setLoading } = useAuthStore();

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        setLoading(true);

        // For already authenticated users, ensure role is in cookie
        if (isAuthenticated) {
          const { user } = useAuthStore.getState();
          if (user?.role) {
            syncRoleToCookie(user.role);
          }
          return;
        }

        // Check if HTTP-only cookies are valid by calling backend
        await authApi.checkAuth();

        // Double-check that role is in cookie after auth check
        const { user } = useAuthStore.getState();
        if (user?.role) {
          syncRoleToCookie(user.role);
        }
      } catch (error) {
        console.error("No valid authentication found");
      } finally {
        setLoading(false);
      }
    };

    // Only check on mount
    checkAuthStatus();
  }, []); // Empty dependency array - only run on mount

  return { isAuthenticated };
}
