"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Select,
  Button,
  Input,
  Steps,
  Typography,
  message,
  Alert,
  Progress,
  Space,
  Divider,
} from "antd";
import {
  PlayCircleOutlined,
  MessageOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useAuthStore } from "@/store/authStore";
import { cvApi, CV } from "@/api/CV";
import {
  interviewPracticeApi,
  StartInterviewResponse,
  SubmitAnswerResponse,
  NextQuestion,
} from "@/api/interview-practice";

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Step } = Steps;

type InterviewStep = "setup" | "interview" | "completed";

interface InterviewProgress {
  currentQuestionNumber: number;
  totalQuestions: number;
  answers: Array<{
    questionText: string;
    answerText: string;
    score: number;
    feedback: string;
  }>;
}

const LOCAL_STORAGE_KEY = "realtime_interview_state";

interface SavedInterviewState {
  selectedCvId: number | null;
  jobDescription: string;
  currentStep: InterviewStep;
  sessionId: string;
  interviewId: number;
  currentQuestion: string;
  currentAnswer: string;
  interviewSummary: string;
  progress: InterviewProgress;
  lastUpdated: number;
}

const RealTimeInterviewComponent: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [cvs, setCvs] = useState<CV[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<number | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [currentStep, setCurrentStep] = useState<InterviewStep>("setup");

  // Interview session state
  const [sessionId, setSessionId] = useState<string>("");
  const [interviewId, setInterviewId] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [currentAnswer, setCurrentAnswer] = useState<string>("");
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [interviewSummary, setInterviewSummary] = useState<string>("");
  const [progress, setProgress] = useState<InterviewProgress>({
    currentQuestionNumber: 1,
    totalQuestions: 5, // Estimated
    answers: [],
  });

  // Reference for debouncing the answer saving
  const answerSaveTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Save interview state to localStorage with logging to help debug
  const saveInterviewState = () => {
    if (typeof window === "undefined") return;

    // Don't save if we don't have any meaningful state to save
    if (currentStep === "setup" && !sessionId && !currentQuestion) {
      // Skip saving initial state
      return;
    }

    const state: SavedInterviewState = {
      selectedCvId,
      jobDescription,
      currentStep,
      sessionId,
      interviewId,
      currentQuestion,
      currentAnswer,
      interviewSummary,
      progress,
      lastUpdated: Date.now(),
    };

    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Error saving interview state to localStorage:", error);
    }
  };

  // Restore interview state from localStorage
  const restoreInterviewState = () => {
    if (typeof window === "undefined") return false;

    try {
      // Check if we have a saved state
      const savedStateJson = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!savedStateJson) return false;

      const state: SavedInterviewState = JSON.parse(savedStateJson);

      // Check if the saved state is not too old (e.g., 24 hours)
      const isStateExpired =
        Date.now() - state.lastUpdated > 24 * 60 * 60 * 1000;
      if (isStateExpired) {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        return false;
      }

      // Check if we have essential fields for a meaningful restoration
      if (!state.currentQuestion && state.currentStep === "interview") {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        return false;
      }

      // Restore the state in order of importance
      if (state.currentStep) setCurrentStep(state.currentStep);
      if (state.selectedCvId) setSelectedCvId(state.selectedCvId);
      if (state.jobDescription) setJobDescription(state.jobDescription);
      if (state.sessionId) setSessionId(state.sessionId);
      if (state.interviewId) setInterviewId(state.interviewId);
      if (state.currentQuestion) setCurrentQuestion(state.currentQuestion);
      if (state.currentAnswer) setCurrentAnswer(state.currentAnswer);
      if (state.interviewSummary) setInterviewSummary(state.interviewSummary);
      if (state.progress) setProgress(state.progress);

      // If we were in the interview or completed step, inform the user
      if (state.currentStep !== "setup") {
        setTimeout(() => {
          message.info("Your previous interview session has been restored");
        }, 1000);
      }

      return true;
    } catch (error) {
      console.error(
        "Error restoring interview state from localStorage:",
        error
      );
      // If there's an error, clear the saved state
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      return false;
    }
  };

  // Load user's CVs on component mount and restore interview state
  useEffect(() => {
    const loadCVs = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const userCvs = await cvApi.getAllCVs();
        setCvs(userCvs);

        // Only set the default selected CV if we don't have a saved state
        if (userCvs.length > 0 && selectedCvId === null) {
          setSelectedCvId(userCvs[0].cvId);
        }
      } catch (error) {
        console.error("Error loading CVs:", error);
        message.error("Failed to load CVs");
      } finally {
        setLoading(false);
      }
    };

    // First try to restore any saved state
    const stateRestored = restoreInterviewState();

    // Then load the CVs
    loadCVs();

    // Set up beforeunload event to save state when page is about to unload
    const handleBeforeUnload = () => {
      saveInterviewState();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    // Cleanup function
    return () => {
      // Save state when component unmounts
      saveInterviewState();
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [user]);

  // Force save on important user actions (not just state changes)
  const forceSaveState = () => {
    saveInterviewState();
    // Add a small delay to ensure state is saved before any navigation
    return new Promise((resolve) => setTimeout(resolve, 100));
  };

  // Save state whenever important state variables change
  useEffect(() => {
    // Wait a moment before saving to ensure all state updates are completed
    const timeoutId = setTimeout(() => {
      if (currentStep !== "setup" || (jobDescription && selectedCvId)) {
        saveInterviewState();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    currentStep,
    sessionId,
    interviewId,
    currentQuestion,
    currentAnswer,
    // Use stringified progress to properly detect changes in the object
    JSON.stringify(progress),
    interviewSummary,
    // We also want to save setup state if the user has started entering data
    jobDescription,
    selectedCvId,
  ]);

  // Periodic auto-save every 10 seconds during an active interview
  useEffect(() => {
    // Only set up auto-save if we're in an active interview
    if (currentStep !== "interview" || !sessionId) {
      return;
    }

    const autoSaveInterval = setInterval(() => {
      saveInterviewState();
    }, 10000); // Every 10 seconds

    return () => {
      clearInterval(autoSaveInterval);
    };
  }, [currentStep, sessionId]);

  // Start real-time interview
  const handleStartInterview = async () => {
    if (!selectedCvId) {
      message.warning("Please select a CV first");
      return;
    }

    if (!jobDescription.trim()) {
      message.warning("Please enter a job description");
      return;
    }

    try {
      setLoading(true);
      message.info("Starting interview... This may take a moment.");

      const response: StartInterviewResponse =
        await interviewPracticeApi.startRealTimeInterview(
          selectedCvId,
          jobDescription
        );

      // Update state in one batch if possible
      await Promise.all([
        setSessionId(response.sessionId),
        setInterviewId(response.interviewId),
      ]);

      // Set the first question
      if (response.questions && response.questions.length > 0) {
        setCurrentQuestion(response.questions[0].questionText);
        setCurrentStep("interview");

        // Force immediate save after important state change
        setTimeout(() => {
          saveInterviewState();
          message.success("Interview started successfully!");
        }, 100);
      } else {
        message.error("No questions received from the server");
      }
    } catch (error) {
      console.error("Error starting interview:", error);
      message.error("Failed to start interview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Submit current answer and get next question
  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      message.warning("Please provide an answer before submitting");
      return;
    }

    try {
      setIsSubmittingAnswer(true);

      // Save current state before submitting (so if there's an error or page reload, we have the answer)
      await forceSaveState();

      message.info(
        "Processing your answer... Please wait (this may take up to 4 minutes)"
      );

      const response: SubmitAnswerResponse =
        await interviewPracticeApi.submitRealTimeAnswer({
          sessionId,
          answerText: currentAnswer,
        });

      // Store the completed answer
      const newAnswer = {
        questionText: currentQuestion,
        answerText: currentAnswer,
        score: response.score,
        feedback: response.feedback,
      };

      const newProgress = {
        ...progress,
        currentQuestionNumber: progress.currentQuestionNumber + 1,
        answers: [...progress.answers, newAnswer],
      };

      setProgress(newProgress);

      // Check if there's a next question
      if (response.nextQuestion) {
        setCurrentQuestion(response.nextQuestion.Question);
        setCurrentAnswer("");

        // Force save after question update
        setTimeout(() => {
          saveInterviewState();
          message.success("Answer submitted successfully!");
        }, 100);
      } else {
        // Interview completed - store summary if available
        if (response.summary) {
          setInterviewSummary(response.summary);
        }
        setCurrentStep("completed");

        // Force save after completion
        setTimeout(() => {
          saveInterviewState();
          message.success(
            `Interview completed! Your total score: ${response.score}/10`
          );
        }, 100);
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
      message.error("Failed to submit answer. Please try again.");
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  // Reset interview
  const handleResetInterview = () => {
    setCurrentStep("setup");
    setSessionId("");
    setInterviewId(0);
    setCurrentQuestion("");
    setCurrentAnswer("");
    setJobDescription("");
    setInterviewSummary("");
    setProgress({
      currentQuestionNumber: 1,
      totalQuestions: 5,
      answers: [],
    });

    // Clear the saved state from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  const renderSetupStep = () => (
    <Card>
      <Title level={3}>Setup Your Interview</Title>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div>
          <Text strong>Select your CV:</Text>
          <Select
            style={{ width: "100%", marginTop: 8 }}
            placeholder="Choose a CV for the interview"
            value={selectedCvId}
            onChange={setSelectedCvId}
            loading={loading}
          >
            {cvs.map((cv) => (
              <Option key={cv.cvId} value={cv.cvId}>
                {cv.title}
              </Option>
            ))}
          </Select>
        </div>

        <div>
          <Text strong>Job Description:</Text>
          <TextArea
            rows={6}
            placeholder="Enter the job description or your career goal (e.g., 'Tôi muốn là một lập trình viên fullstack')"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            style={{ marginTop: 8 }}
          />
        </div>

        <Alert
          message="Real-time Interview"
          description="This interview will ask you questions one by one. Each answer submission may take up to 1-2 minutes to process as the AI analyzes your response."
          type="info"
          showIcon
        />

        <Button
          type="primary"
          size="large"
          icon={<PlayCircleOutlined />}
          onClick={handleStartInterview}
          loading={loading}
          disabled={!selectedCvId || !jobDescription.trim()}
        >
          Start Interview
        </Button>
      </Space>
    </Card>
  );

  const renderInterviewStep = () => (
    <Card>
      <div style={{ marginBottom: 24 }}>
        <Progress
          percent={
            (progress.currentQuestionNumber / progress.totalQuestions) * 100
          }
          strokeColor="#52c41a"
        />
        <Text type="secondary">
          Question {progress.currentQuestionNumber} of {progress.totalQuestions}{" "}
          (estimated)
        </Text>
      </div>

      <Title level={4}>
        <MessageOutlined /> Current Question:
      </Title>
      <Card type="inner" style={{ backgroundColor: "#f0f8ff" }}>
        <Paragraph>{currentQuestion}</Paragraph>
      </Card>

      <div style={{ marginTop: 24 }}>
        <Text strong>Your Answer:</Text>
        <TextArea
          rows={6}
          placeholder="Type your detailed answer here..."
          value={currentAnswer}
          onChange={(e) => {
            setCurrentAnswer(e.target.value);
            // Auto-save after a pause in typing
            if (e.target.value && e.target.value.length > 10) {
              // Use debouncing technique to avoid too frequent saves
              if (answerSaveTimeoutRef.current) {
                clearTimeout(answerSaveTimeoutRef.current);
              }
              answerSaveTimeoutRef.current = setTimeout(() => {
                saveInterviewState();
              }, 2000);
            }
          }}
          style={{ marginTop: 8 }}
        />
      </div>

      <div style={{ marginTop: 24, textAlign: "center" }}>
        <Space>
          <Button onClick={handleResetInterview}>Restart Interview</Button>
          <Button
            type="primary"
            size="large"
            icon={
              isSubmittingAnswer ? (
                <ClockCircleOutlined />
              ) : (
                <CheckCircleOutlined />
              )
            }
            onClick={handleSubmitAnswer}
            loading={isSubmittingAnswer}
            disabled={!currentAnswer.trim()}
          >
            {isSubmittingAnswer ? "Processing Answer..." : "Submit Answer"}
          </Button>
        </Space>
      </div>

      {isSubmittingAnswer && (
        <Alert
          message="Processing Your Answer"
          description="The AI is analyzing your response. This may take up to 1-2 minutes. Please be patient and do not close this page."
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
        />
      )}
    </Card>
  );

  const renderCompletedStep = () => {
    // Get the final total score (from the last question)
    const totalScore =
      progress.answers.length > 0
        ? progress.answers[progress.answers.length - 1].score
        : 0;

    const getScoreColor = (score: number) => {
      if (score >= 7) return "#52c41a"; // Green
      if (score >= 5) return "#faad14"; // Orange
      return "#ff4d4f"; // Red
    };

    return (
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Card>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <CheckCircleOutlined style={{ fontSize: 48, color: "#52c41a" }} />
            <Title level={3}>Interview Completed!</Title>
            <Text>
              {`Thank you for completing the interview. Here's your comprehensive
              evaluation:`}
            </Text>
          </div>

          {/* Overall Score */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <Title level={4}>Overall Performance</Title>
            <Progress
              type="circle"
              percent={totalScore * 10 * 10}
              format={() => `${totalScore * 10}/10`}
              strokeColor={getScoreColor(totalScore)}
              size={120}
            />
            <div style={{ marginTop: 16 }}>
              <Text strong style={{ fontSize: 16 }}>
                Total Score: {totalScore * 10}/10
              </Text>
            </div>
          </div>
        </Card>

        {/* AI Summary */}
        {interviewSummary && (
          <Card title="AI Interview Summary" style={{ marginBottom: 24 }}>
            <Alert
              message="Professional Assessment"
              description={interviewSummary}
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          </Card>
        )}

        {/* Detailed Question Analysis */}
        <Card title="Question by Question Analysis">
          <Space direction="vertical" style={{ width: "100%" }} size="middle">
            {progress.answers.map((answer, index) => (
              <Card key={index} type="inner" style={{ marginBottom: 16 }}>
                <div style={{ marginBottom: 12 }}>
                  <Text strong style={{ fontSize: 16 }}>
                    Question {index + 1}:
                  </Text>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <Text>{answer.questionText}</Text>
                </div>

                <Divider style={{ margin: "12px 0" }} />

                <div style={{ marginBottom: 12 }}>
                  <Text strong>Your Answer:</Text>
                  <Paragraph
                    style={{
                      marginTop: 8,
                      background: "#f5f5f5",
                      padding: 12,
                      borderRadius: 4,
                    }}
                  >
                    {answer.answerText}
                  </Paragraph>
                </div>

                {answer.feedback && (
                  <div>
                    <Text strong>Feedback:</Text>
                    <Paragraph style={{ marginTop: 8, color: "#666" }}>
                      {answer.feedback}
                    </Paragraph>
                  </div>
                )}
              </Card>
            ))}
          </Space>
        </Card>

        {/* Action buttons */}
        <Card>
          <div style={{ textAlign: "center" }}>
            <Space size="large">
              <Button
                type="primary"
                size="large"
                onClick={handleResetInterview}
              >
                Start New Interview
              </Button>
            </Space>
          </div>
        </Card>
      </Space>
    );
  };

  return (
    <div>
      <Steps
        current={
          currentStep === "setup" ? 0 : currentStep === "interview" ? 1 : 2
        }
        style={{ marginBottom: 32 }}
      >
        <Step title="Setup" description="Select CV and job description" />
        <Step title="Interview" description="Answer questions one by one" />
        <Step title="Results" description="Review your performance" />
      </Steps>

      {currentStep === "setup" && renderSetupStep()}
      {currentStep === "interview" && renderInterviewStep()}
      {currentStep === "completed" && renderCompletedStep()}
    </div>
  );
};

export default RealTimeInterviewComponent;
