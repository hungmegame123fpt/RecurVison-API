import axios, { AxiosInstance } from "axios";
import { BASE_URL } from "@/lib/axios";

// Create a separate axios instance for interview API with longer timeout
const interviewApi: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 150000, // 2.5 minutes timeout for interview processing
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Interview API interfaces
export interface Question {
  questionId: number;
  interviewId: number;
  questionText: string;
  answerText: string | null;
  feedback: string | null;
  questionScore: number | null;
}

export interface NextQuestion {
  id: string;
  Question: string;
  subtitle: string | null;
}

export interface StartInterviewResponse {
  interviewId: number;
  sessionId: string;
  questions: Question[];
}

export interface SubmitAnswerRequest {
  sessionId: string;
  answerText: string;
}

export interface SubmitAnswerResponse {
  interviewId: number;
  questionId: number;
  score: number;
  feedback: string;
  summary: string | null;
  nextQuestion: NextQuestion | null;
}

export const interviewApiService = {
  // Start a new interview session
  startInterview: async (
    cvId: number,
    jobDescription: string
  ): Promise<StartInterviewResponse> => {
    try {
      const response = await interviewApi.post(
        `/Interview/start?cvId=${cvId}`,
        JSON.stringify(jobDescription)
      );
      return response.data;
    } catch (error) {
      console.error("Error starting interview:", error);
      throw error;
    }
  },

  // Submit an answer to the current question
  submitAnswer: async (
    request: SubmitAnswerRequest
  ): Promise<SubmitAnswerResponse> => {
    try {
      const response = await interviewApi.post(
        "/Interview/submit-answer",
        request
      );
      return response.data;
    } catch (error) {
      console.error("Error submitting answer:", error);
      throw error;
    }
  },

  // Get interview session details (if needed)
  getInterviewSession: async (sessionId: string) => {
    try {
      const response = await interviewApi.get(
        `/Interview/session/${sessionId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error getting interview session:", error);
      throw error;
    }
  },
};

export default interviewApiService;
