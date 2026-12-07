import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
  AxiosError,
} from "axios";

// Type definitions for better TypeScript support with pnpm
export interface ApiResponse<T = any> {
  id: any;
  errors: never[];
  pageSize: any;
  totalPages: any;
  pageNumber: any;
  totalRecords: any;
  isSentMail: boolean;
  result: any;
  cvs(cvs: any): unknown;
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status: number;
}

// Public, browser-safe API configuration. Use NEXT_PUBLIC_API_URL in local .env.local
// or deployment environment variables. HTTP is used only for local development.
export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5167/api"
    : "https://recrut-byawdcbrhud3htct.southeastasia-01.azurewebsites.net/api");

// Create axios instance with default config for HTTP-only cookies
const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 50000, // 50 seconds timeout
  withCredentials: true, // Important: Send cookies with requests
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    // Add headers that might be required by Azure backend
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Request interceptor - Logging only (no token needed for HTTP-only cookies)
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // No token handling needed - cookies sent automatically

    // Log request in development with detailed cookie info
    if (process.env.NODE_ENV === "development") {
      console.log("🚀 API Request:", {
        method: config.method?.toUpperCase(),
        url: config.url,
        fullUrl: `${config.baseURL}${config.url}`,
        params: config.params,
        withCredentials: config.withCredentials,
        headers: config.headers,
      });
    }

    return config;
  },
  (error: any) => {
    console.error("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle responses, errors, etc.
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development with detailed info
    if (process.env.NODE_ENV === "development") {
      console.log("✅ API Response:", {
        status: response.status,
        url: response.config.url,
      });
    }

    return response;
  },
  (error: AxiosError<ApiError>) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      console.error("❌ API Error:", {
        status,
        url: error.config?.url,
        message: data?.message || error.message,
        data,
      });

      // Handle specific error codes
      switch (status) {
        case 401:
          // Unauthorized - only redirect to login for protected routes
          if (typeof window !== "undefined") {
            const pathname = window.location.pathname;
            // Only redirect if not already on auth page AND on a protected route
            if (
              pathname !== "/auth" &&
              (pathname.startsWith("/user") || pathname.startsWith("/admin"))
            ) {
              window.location.href = `/auth?redirect=${encodeURIComponent(
                pathname
              )}`;
            }
          }
          break;
        case 403:
          console.error("Access forbidden");
          break;
        case 404:
          console.error("Resource not found");
          break;
        case 422:
          console.error("Validation error:", data?.errors);
          break;
        case 500:
          console.error("Internal server error");
          break;
        default:
          console.error("API Error:", data?.message || "Something went wrong");
      }
    } else if (error.request) {
      // Network error
      console.error("❌ Network Error:", error.message);
    } else {
      // Something else
      console.error("❌ Error:", error.message);
    }

    return Promise.reject(error);
  }
);

// Helper methods for common API operations with improved TypeScript support
export const api = {
  // GET request
  get: <T = any>(
    url: string,
    params?: any
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.get(url, { params });
  },

  // POST request
  post: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.post(url, data, config);
  },

  // PUT request
  put: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.put(url, data, config);
  },

  // PATCH request
  patch: <T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.patch(url, data, config);
  },

  // DELETE request
  delete: <T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.delete(url, config);
  },

  // Upload file
  upload: <T = any>(
    url: string,
    formData: FormData
  ): Promise<AxiosResponse<ApiResponse<T>>> => {
    return axiosInstance.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Raw axios instance for custom requests
  raw: axiosInstance,
};

// Auth helpers for HTTP-only cookie authentication
export const authApi = {
  // Check authentication status by calling backend
  isAuthenticated: async (): Promise<boolean> => {
    try {
      await api.get("/Auth/profile");
      return true;
    } catch (error) {
      return false;
    }
  },

  // Get current user info
  getCurrentUser: async (): Promise<any | null> => {
    try {
      const response = await api.get("/Auth/profile");
      return response.data.data.user;
    } catch (error) {
      return null;
    }
  },

  // Logout (backend will clear cookies)
  logout: async (): Promise<void> => {
    try {
      await api.post("/Auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Redirect to auth page after logout
      if (typeof window !== "undefined") {
        window.location.href = "/auth";
      }
    }
  },
};

// Debug utilities for authentication troubleshooting
export const authDebug = {
  // Log current authentication state
  logAuthState: () => {
    if (typeof window !== "undefined") {
      console.log("🔍 Authentication Debug:", {
        cookies: document.cookie,
        baseURL: BASE_URL,
        currentPath: window.location.pathname,
        hostname: window.location.hostname,
        protocol: window.location.protocol,
      });
    }
  },

  // Test authentication with detailed logging
  testAuth: async () => {
    console.log("🧪 Testing authentication...");
    authDebug.logAuthState();

    try {
      const response = await api.get("/Auth/profile");
      console.log("✅ Auth test successful:", response.data);
      return true;
    } catch (error: any) {
      console.log("❌ Auth test failed:", {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
        headers: error.config?.headers,
      });
      return false;
    }
  },

  // Test CV API with detailed logging
  testCvApi: async () => {
    console.log("🧪 Testing CV API...");
    authDebug.logAuthState();

    try {
      const response = await api.get("/Cv/user");
      console.log("✅ CV API test successful:", response.data);
      return true;
    } catch (error: any) {
      console.log("❌ CV API test failed:", {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
        headers: error.config?.headers,
      });
      return false;
    }
  },
};

export default axiosInstance;
