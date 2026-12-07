import { api } from "@/lib/axios";
import { BASE_URL } from "@/lib/axios";
import axios, { AxiosInstance } from "axios";

// Create a separate axios instance for interview API with longer timeout
const interviewApi: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 300000, // 5 minutes timeout for interview processing (to handle 3-4 minute responses)
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Interview Practice types
export interface InterviewQuestion {
  id: string;
  question: string;
  category: string; // "technical", "behavioral", "situational", etc.
  difficulty: "easy" | "medium" | "hard";
  expectedAnswer?: string; // For reference
}

export interface InterviewPracticeRequest {
  cvId: number;
  jobDescription: string;
  questionCount?: number; // Default 5
}

export interface InterviewPracticeResponse {
  sessionId: string;
  questions: InterviewQuestion[];
}

export interface InterviewAnswer {
  questionId: string;
  answer: string;
}

export interface InterviewSubmissionRequest {
  sessionId: string;
  answers: InterviewAnswer[];
}

export interface InterviewScore {
  questionId: string;
  question: string;
  userAnswer: string;
  score: number; // 0-10
  feedback: string;
  improvementTips?: string[];
}

export interface InterviewSubmissionResponse {
  sessionId: string;
  overallScore: number; // 0-10
  scores: InterviewScore[];
  generalFeedback: string;
  strengths: string[];
  areasForImprovement: string[];
}

// New Real-time Interview types
export interface RealTimeQuestion {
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
  questions: RealTimeQuestion[];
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

// Interview Practice API
export const interviewPracticeApi = {
  // Generate interview questions based on CV and job description (Old batch method)
  generateQuestions: async (
    request: InterviewPracticeRequest
  ): Promise<InterviewPracticeResponse> => {
    try {
      const response = await api.post<InterviewPracticeResponse>(
        "/Interview/generate",
        request
      );
      return response.data.data;
    } catch (error) {
      // Fallback to mock data in development
      if (process.env.NODE_ENV === "development") {
        console.warn("Using mock data for interview questions:", error);
        const mockData = await fetch("/fakedata/interview-questions.json").then(
          (res) => res.json()
        );
        return mockData;
      }
      throw error;
    }
  },

  // Submit answers for scoring (Old batch method)
  submitAnswers: async (
    request: InterviewSubmissionRequest
  ): Promise<InterviewSubmissionResponse> => {
    try {
      const response = await api.post<InterviewSubmissionResponse>(
        "/Interview/submit",
        request
      );
      return response.data.data;
    } catch (error) {
      // Fallback to mock data in development
      if (process.env.NODE_ENV === "development") {
        console.warn("Using mock data for interview scoring:", error);
        const mockData = await fetch("/fakedata/interview-results.json").then(
          (res) => res.json()
        );
        return mockData;
      }
      throw error;
    }
  },

  // NEW Real-time Interview Methods
  // Start a new real-time interview session
  startRealTimeInterview: async (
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
      console.error("Error starting real-time interview:", error);
      throw error;
    }
  },

  // Submit an answer to the current question in real-time
  submitRealTimeAnswer: async (
    request: SubmitAnswerRequest
  ): Promise<SubmitAnswerResponse> => {
    try {
      const response = await interviewApi.post(
        "/Interview/submit-answer",
        request
      );
      return response.data;
    } catch (error) {
      console.error("Error submitting real-time answer:", error);
      throw error;
    }
  },

  // Get interview session details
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

  // Get interview history
  getInterviewHistory: async (): Promise<any[]> => {
    try {
      const response = await api.get("/Interview/history");
      return response.data.data;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Mock: Getting interview history");
        return [];
      }
      throw error;
    }
  },
};
