import { api } from "@/lib/axios";

interface ApiResponse<T> {
  message?: string;
  data?: T;
  success?: boolean;
  errors?: string[];
}

// User Management types
export interface User {
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  lastLogin?: string;
  accountStatus: "Active" | "Inactive" | "Suspended";
  emailVerified: boolean;
  googleId?: string;
  registrationSource?: string;
  profilePhotoPath?: string;
  subscriptionStatus?: "ACTIVE" | "PENDING" | "EXPIRED" | "CANCELLED" | null;
  fullName?: string; // computed field
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  newSignupsToday: number;
  newSignupsThisWeek: number;
  newSignupsThisMonth: number;
}

export interface RolePermissions {
  role: string;
  permissions: string[];
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  details?: string;
}

export interface UsersResponse {
  data: User[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface UsageStatistics {
  aiInterview: number;
  cvAnalysis: number;
  roleInterview: number;
  notYetExplored: number;
}

export interface UserEngagement {
  label: string;
  count: number;
  percentage: number;
}

export interface InterviewSessionData {
  date: string;
  count: number;
}

export interface InterviewSessionsResponse {
  data: InterviewSessionData[];
  peak: {
    date: string;
    count: number;
  };
  low: {
    date: string;
    count: number;
  };
}

async function fetchMock<T>(path: string): Promise<T> {
  const res = await fetch(`/fakedata/${path}`);
  if (!res.ok) throw new Error(`Failed to fetch mock: ${path}`);
  const json = await res.json();
  return json.data ?? json;
}

/**
 * Admin API client for user management operations
 *
 * Key User Status Operations:
 * - To suspend a user: Use `adminApi.suspendUser(userId)`
 * - To activate a user: Use `adminApi.activateUser(userId)`
 *
 * These methods will call the appropriate API endpoints:
 * - POST /api/User/{userId}/suspend
 * - POST /api/User/{userId}/activate
 */
export const adminApi = {
  getAllUsers: async (
    pageNumber: number = 1,
    pageSize: number = 10,
    Search: string,
    Status: string
  ): Promise<any> => {
    try {
      const response = await api.get(
        `/User?PageNumber=${pageNumber}&PageSize=${pageSize}&Search=${Search}&Status=${Status}`
      );
      const rawResponse = response.data;
      const usersWithFullName = rawResponse.data.map((user: User) => ({
        ...user,
        fullName: `${user.firstName} ${user.lastName}`.trim(),
      }));

      return {
        data: usersWithFullName,
        totalRecords: rawResponse.totalRecords,
        pageNumber: rawResponse.pageNumber,
        pageSize: rawResponse.pageSize,
        totalPages: rawResponse.totalPages,
      };
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    }
  },

  getUserStats: async (): Promise<any> => {
    const res = await api.get<UserStats>("/AdminStatistics/user/stats");
    return res;
  },

  getUserEngagement: async (): Promise<UserEngagement[]> => {
    try {
      const response = await api.get("/AdminStatistics/user-engagement");
      return response.data.data || response.data;
    } catch (error) {
      console.error("Error fetching user engagement:", error);
      throw error;
    }
  },

  getInterviewSessions: async (
    range: "daily" | "weekly" | "monthly" = "daily"
  ): Promise<InterviewSessionsResponse> => {
    try {
      const response = await api.get(
        `/AdminStatistics/interview-sessions?range=${range}`
      );
      return response.data.data || response.data;
    } catch (error) {
      console.error("Error fetching interview sessions:", error);
      throw error;
    }
  },

  suspendUser: async (userId: number): Promise<ApiResponse<any>> => {
    try {
      const response = await api.post(`/User/${userId}/suspend`, {});
      return response.data;
    } catch (error) {
      console.error("Error suspending user:", error);
      throw error;
    }
  },

  activateUser: async (userId: number): Promise<ApiResponse<any>> => {
    try {
      const response = await api.post(`/User/${userId}/activate`, {});
      return response.data;
    } catch (error) {
      console.error("Error activating user:", error);
      throw error;
    }
  },

  updateUserRole: async (
    userId: string,
    role: "Admin" | "Candidate"
  ): Promise<void> => {
    console.warn("Mock: updateUserRole", { userId, role });
    return Promise.resolve();
  },

  deleteUser: async (userId: string): Promise<void> => {
    console.warn("Mock: deleteUser", userId);
    return Promise.resolve();
  },

  getRolePermissions: async (): Promise<RolePermissions[]> => {
    console.warn("Mock: getRolePermissions");
    const data = await fetchMock<{ roles: RolePermissions[] }>(
      "admin-roles.json"
    );
    return data.roles;
  },

  getUsageStatistics: async (): Promise<UsageStatistics> => {
    console.warn("Mock: getUsageStatistics");
    return await fetchMock<UsageStatistics>("admin-usage-stats.json");
  },

  exportUsers: async (format: "excel" | "pdf"): Promise<void> => {
    console.warn("Mock: exportUsers", format);
    return Promise.resolve();
  },
};
