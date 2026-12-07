import { api } from "@/lib/axios";

export const AnalysisCV = {
  getAnalysisCVById: async (id: string): Promise<any> => {
    try {
      const response = await api.get(`/Cv/analysis/${id}`);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch analysis CV:", error);
      throw error;
    }
  },

  uploadAnalysisCV: async (cvId: string, jdFile: File) => {
    const formData = new FormData();
    formData.append("cvId", cvId);
    formData.append("jdFile", jdFile);
    const response = await api.upload<any>(`/Cv/analyze`, formData);
    return response;
  },

  getAnalysisCVSummaries: async (): Promise<any> => {
    try {
      const response = await api.get(`/Cv/analysis-summaries`);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch CV summary:", error);
      throw error;
    }
  },
};
