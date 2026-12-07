import axiosInstance from "@/lib/axios";

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  location: string | null;
  company: string | null;
  position: string | null;
  memberSince: string;
  planStatus: string;
  accountStatus: string;
  cvsAnalyzed: number;
  cvsThisMonth: number;
}

export interface UpdateUserProfile {
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  location: string | null;
  company: string | null;
  position: string | null;
}

export interface ProfileApiResponse {
  success: boolean;
  message: string | null;
  data: UserProfile;
  errors: any[];
}

export const profileApi = {
  // Get user profile
  getProfile: async (): Promise<UserProfile> => {
    try {
      const response = await axiosInstance.get<ProfileApiResponse>(
        "/Auth/profile"
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (
    profileData: Partial<UpdateUserProfile>
  ): Promise<UserProfile> => {
    try {
      const response = await axiosInstance.put<ProfileApiResponse>(
        "/Auth/profile",
        profileData
      );
      return response.data.data;
    } catch (error) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  },
};
