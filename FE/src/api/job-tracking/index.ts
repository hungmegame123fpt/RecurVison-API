import { api } from "@/lib/axios";

// Job tracking types
export interface JobRecommendation {
  id?: string;
  job_title: string;
  company_name: string;
  salary_range?: string;
  description: string;
  required_skills: string[];
  url: string;
}

export interface CourseRecommendation {
  course_name: string;
  platform: string;
  description: string;
  estimated_duration: string;
  url: string;
}

export interface JobTrackingResponse {
  suggested_jobs: JobRecommendation[];
  suggested_courses: CourseRecommendation[];
  totalCount?: number;
  cvAnalysis?: {
    skills: string[];
    experience: string;
    education: string;
  };
}

// Job tracking API
export const jobTrackingApi = {
  // Get job recommendations based on CV
  getJobRecommendations: async (cvId: number): Promise<JobTrackingResponse> => {
    try {
      const response = await api.get(`/JobMatching/ai/suggested-jobs/${cvId}`);
      return response.data.data || response.data;
    } catch (error) {
      // Fallback to mock data in development
      if (process.env.NODE_ENV === "development") {
        console.warn("Using mock data for job recommendations:", error);
        const mockData = await fetch("/fakedata/job-recommendations.json").then(
          (res) => res.json()
        );
        return mockData;
      }
      throw error;
    }
  },

  // Save job for later (bookmark)
  saveJob: async (jobId: string): Promise<void> => {
    try {
      await api.post(`/Job/save/${jobId}`);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Saving job", jobId);
        // Simulate API call
        return Promise.resolve();
      }
      throw error;
    }
  },

  // Remove saved job
  removeSavedJob: async (jobId: string): Promise<void> => {
    try {
      await api.delete(`/Job/save/${jobId}`);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Removing saved job", jobId);
        // Simulate API call
        return Promise.resolve();
      }
      throw error;
    }
  },

  // Get saved jobs
  getSavedJobs: async (): Promise<JobRecommendation[]> => {
    try {
      const response = await api.get<{ jobs: JobRecommendation[] }>(
        "/Job/saved"
      );
      return response.data.data.jobs;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Getting saved jobs");
        // Return empty array for mock
        return [];
      }
      throw error;
    }
  },

  // Apply to job (track application)
  applyToJob: async (jobId: string, cvId: number): Promise<void> => {
    try {
      await api.post("/Job/apply", { jobId, cvId });
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Applying to job", { jobId, cvId });
        // Simulate API call
        return Promise.resolve();
      }
      throw error;
    }
  },

  // Get application history
  getApplicationHistory: async (): Promise<any[]> => {
    try {
      const response = await api.get("/Job/applications");
      return response.data.data;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Getting application history");
        // Return empty array for mock
        return [];
      }
      throw error;
    }
  },
};
