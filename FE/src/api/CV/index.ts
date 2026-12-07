import { api } from "@/lib/axios";

export interface CVVersion {
  versionId: number;
  versionNumber: number;
  filePath: string;
  changeSummary: string;
  createdAt: string;
}

export interface CV {
  cvId: number;
  filePath: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface CVApiResponse {
  success: boolean;
  message: string;
  cvs: CV[];
}

export interface UserQuota {
  cvRemaining: number;
  maxCvsAllowed: number;
  interviewPerDayRemaining: number;
  maxInterviewPerDay: number;
}

export const cvApi = {
  // Get user subscription quota
  getUserQuota: async (): Promise<UserQuota> => {
    try {
      const response = await api.get("/UserSubscription/quota");
      return response.data.data || response.data;
    } catch (error) {
      // Fallback to mock data in development
      if (process.env.NODE_ENV === "development") {
        console.warn("Using mock data for quota:", error);
        return {
          cvRemaining: 47,
          maxCvsAllowed: 100,
          interviewPerDayRemaining: 5,
          maxInterviewPerDay: 10,
        };
      }
      throw error;
    }
  },

  // Get all CVs of user
  getAllCVs: async () => {
    try {
      const response = await api.get("/Cv/user");
      return response.data.cvs as unknown as CV[];
    } catch (error) {
      // Fallback to mock data in development
      if (process.env.NODE_ENV === "development") {
        console.warn("Using mock data for CVs:", error);
        const mockData = await fetch("/fakedata/cv-list.json").then((res) =>
          res.json()
        );
        return mockData.cvs || mockData;
      }
      throw error;
    }
  },

  // Upload CV
  uploadCV: async (file: File, userId: string, title?: string) => {
    const formData = new FormData();
    formData.append("File", file);
    formData.append("userId", userId);
    if (title) {
      formData.append("title", title);
    }

    const response = await api.upload<{ cv: CV }>("/Cv/import", formData);
    return response.data;
  },

  // Delete CV
  deleteCV: async (cvId: number, userId: string): Promise<void> => {
    await api.delete(`/Cv/${cvId}?userId=${userId}`);
  },

  // Get CV analysis
  getAnalysis: async (cvId: number): Promise<any> => {
    const response = await api.get(`/Cv/${cvId}/analysis`);
    return response.data.data;
  },
};
