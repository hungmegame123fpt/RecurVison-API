import { useAuthStore } from "@/store/authStore";

// Utility to sync role to cookie for middleware
export function syncRoleToCookie(role: string) {
  if (typeof document !== "undefined") {
    try {
      // Set multiple versions of the cookie to ensure middleware can read it
      // Set with path and other attributes
      document.cookie = `user_role=${role};path=/;max-age=86400;SameSite=Lax`;

      // Set with minimal attributes (some browsers/environments have issues with complex attributes)
      document.cookie = `role=${role};path=/`;

      // Set with different formats as fallbacks
      document.cookie = `auth_role=${role};path=/`;
      document.cookie = `user-role=${role};path=/`;
    } catch (e) {
      console.error("Error setting role cookies:", e);
    }
  }
}

// Utility function to check if user is authenticated and has required role
export function checkAuthAccess(requiredRole?: "Member" | "Admin"): boolean {
  const { user, isAuthenticated } = useAuthStore.getState();

  if (!isAuthenticated || !user) {
    return false;
  }

  if (requiredRole && user.role !== requiredRole) {
    return false;
  }

  return true;
}

// Utility function to check role and redirect if needed
export function checkAndRedirectBasedOnRole(
  role: string | undefined
): string | null {
  // If no role, default to public homepage
  if (!role) return "/";

  // Redirect based on role
  switch (role) {
    case "Admin":
      return "/admin";
    case "Member":
      return "/user";
    default:
      return "/";
  }
}

// Simple helper to get current user
export function getCurrentUser() {
  return useAuthStore.getState().user;
}

// Simple helper to check if authenticated
export function isAuthenticated() {
  return useAuthStore.getState().isAuthenticated;
}
