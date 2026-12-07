import axiosInstance from "@/lib/axios";

export interface Feedback {
  feedbackId: number;
  userEmail: string;
  content: string;
  rating: number;
  createdAt: string;
}

export interface FeedbackRequest {
  content: string;
  rating: number;
}

export const feedbackApi = {
  // Get all feedbacks
  getAllFeedbacks: async (): Promise<Feedback[]> => {
    try {
      const response = await axiosInstance.get<Feedback[]>("/Feedback/all");
      return response.data;
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      throw error;
    }
  },

  // Get top rated feedbacks
  getTopRatedFeedbacks: async (limit: number = 3): Promise<Feedback[]> => {
    try {
      // First get all feedbacks
      const allFeedbacks = await feedbackApi.getAllFeedbacks();

      // Then sort and limit them
      return allFeedbacks
        .sort((a, b) => b.rating - a.rating) // Sort by rating (highest first)
        .slice(0, limit); // Take only the top N
    } catch (error) {
      console.error("Error fetching top rated feedbacks:", error);
      throw error;
    }
  },

  // Submit a new feedback
  submitFeedback: async (feedback: FeedbackRequest): Promise<void> => {
    try {
      await axiosInstance.post("/Feedback", feedback);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      throw error;
    }
  },
};
