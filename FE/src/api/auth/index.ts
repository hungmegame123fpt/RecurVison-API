import { api } from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";
import { syncRoleToCookie } from "@/lib/auth-utils";

// Auth API for HTTP-only cookie based authentication with store integration
export const authApi = {
  login: async (email: string, password: string) => {
    const { setError, login: loginToStore } = useAuthStore.getState();

    try {
      // Don't set loading in store for login - let component handle it
      setError(null);

      const response = await api.post("/Auth/login", {
        email,
        password,
      });

      // Extract user data from response
      if (response.data?.result?.data) {
        const userData = response.data.result.data;
        // Get role from response, using type assertion to avoid TypeScript errors
        const userRole = (response.data as any).role || "Member";

        // Also sync role to cookie for middleware
        syncRoleToCookie(userRole);

        // Save user to store
        loginToStore({
          id: userData.userId || "",
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          avatar: userData.profilePhotoPath || "",
          role: userRole, // Use the role from the correct location
          emailVerified: userData.emailVerified || false,
          createdAt: userData.createdAt,
          email: userData.email || email,
        });
      }

      return response.data;
    } catch (error) {
      setError("Login failed");
      throw error;
    }
    // Don't set loading to false in store - let component handle it
  },

  signup: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    try {
      const response = await api.post("/Auth/register", userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Verify OTP
  verifyOTP: async (email: string, otpCode: string) => {
    const { setLoading, setError } = useAuthStore.getState();

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/Auth/verify-otp", {
        email,
        code: otpCode,
      });

      return response.data;
    } catch (error) {
      setError("OTP verification failed");
      throw error;
    } finally {
      setLoading(false);
    }
  },

  // Resend OTP
  resendOTP: async (email: string) => {
    const { setLoading, setError } = useAuthStore.getState();

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/Auth/resend-otp", {
        email,
      });

      return response.data;
    } catch (error) {
      setError("Failed to resend OTP");
      throw error;
    } finally {
      setLoading(false);
    }
  },

  // Google login
  googleLogin: async (credential: string, userInfo: any) => {
    const {
      setLoading,
      setError,
      login: loginToStore,
    } = useAuthStore.getState();

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/Auth/google", {
        credential,
        userInfo,
      });

      // Extract user data from response
      if (response.data?.data?.user) {
        const user = response.data.data.user;
        // Get role from response, similar to login function
        const userRole = (response.data as any).role || "Member";

        // Also sync role to cookie for middleware
        syncRoleToCookie(userRole);

        // Save user to store
        loginToStore({
          id: user.id || user.userId || "",
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || userInfo.email,
          avatar: user.avatar || userInfo.picture,
          role: userRole, // Use the role from the correct location
          emailVerified: user.emailVerified || true,
          createdAt: user.createdAt,
        });
      }

      return response.data.data;
    } catch (error) {
      setError("Google login failed");
      throw error;
    } finally {
      setLoading(false);
    }
  },

  // Logout and clear store
  logout: async (): Promise<void> => {
    const {
      logout: logoutFromStore,
      setLoading,
      setError,
    } = useAuthStore.getState();

    try {
      setLoading(true);
      await api.post("/Auth/logout");
    } catch (error) {
      console.error("Logout API error:", error);
      setError("Logout failed");
    } finally {
      // Always clear store even if API fails
      logoutFromStore();

      // Clear role cookie
      if (typeof document !== "undefined") {
        document.cookie =
          "user_role=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT";
      }

      setLoading(false);
    }
  },

  // Check authentication status and sync with store
  checkAuth: async (): Promise<{ user: any } | null> => {
    const { setLoading, setError, clearUser } = useAuthStore.getState();

    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/Auth/profile");

      if (response.data?.data) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      // Clear store if auth check fails
      clearUser();
      setError("Authentication check failed");
      return null;
    } finally {
      setLoading(false);
    }
  },

  // Refresh authentication (if needed)
  refresh: async () => {
    const { setLoading, setError } = useAuthStore.getState();

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/auth/refresh");
      return response.data.data;
    } catch (error) {
      setError("Token refresh failed");
      return null;
    } finally {
      setLoading(false);
    }
  },
};
