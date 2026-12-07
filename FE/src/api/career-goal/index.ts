import axiosInstance from "@/lib/axios";

export interface CareerGoal {
  planId: number;
  milestoneId: number;
  targetTitle: string;
  targetDate: string;
  overallPath: string;
  currentPosition: string;
  status: "pending" | "complete" | "overdue";
}

export interface UpdateCareerGoalStatus {
  milestones: {
    milestoneId: number;
    achievementStatus: "pending" | "complete" | "overdue";
  }[];
}

export const careerGoalApi = {
  // Get career goal for current user
  getCareerGoal: async (): Promise<CareerGoal> => {
    const response = await axiosInstance.get(
      `/CareerPlan/user/next-career-goal`
    );
    return response.data;
  },

  // Update career goal status
  updateCareerGoal: async (data: UpdateCareerGoalStatus): Promise<any> => {
    const response = await axiosInstance.put(`/CareerPlan/career-plan`, data);
    return response.data;
  },

  // Delete career goal
  deleteCareerGoal: async (planId: number): Promise<any> => {
    const response = await axiosInstance.delete(
      `/CareerPlan/career-plan/${planId}`
    );
    return response.data;
  },
};
