import { api } from "@/lib/axios";

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data: boolean;
  errors: string[];
}

/**
 * Change user password API
 * Password must be at least 8 characters long
 */
export const changePasswordApi = {
  /**
   * Change the user's password
   * @param data Object containing currentPassword and newPassword
   * @returns API response with success status
   */
  changePassword: async (
    data: ChangePasswordRequest
  ): Promise<ChangePasswordResponse> => {
    const response = await api.post(`/Auth/change-password`, data);
    return {
      success: response.data.success,
      message: response.data.message ?? "",
      data: response.data.data,
      errors: response.data.errors ?? [],
    };
  },
};
