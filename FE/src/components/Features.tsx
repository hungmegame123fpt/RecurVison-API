"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  CheckCircle,
  FileText,
  Database,
  Target,
  Video,
  Edit,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Button,
  Modal,
  Select,
  message,
  Steps,
  Divider,
  Typography,
} from "antd";
import {
  careerGoalApi,
  CareerGoal,
  UpdateCareerGoalStatus,
} from "@/api/career-goal";
import { Loading } from "./ui/loading";
const { Title, Text, Paragraph } = Typography;

interface FeaturesProps {
  showCareerGoal?: boolean;
  maxWidth?: string;
}

export function Features({
  showCareerGoal = true,
  maxWidth = "max-w-4xl",
}: FeaturesProps) {
  const [careerGoalData, setCareerGoalData] = useState<CareerGoal | null>(null);
  const [careerGoalLoading, setCareerGoalLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPlanModalVisible, setIsPlanModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [status, setStatus] = useState<"pending" | "complete" | "overdue">(
    "pending"
  );
  const [careerPlanDetails, setCareerPlanDetails] = useState<
    { title: string; yearToComplete: number }[]
  >([]);
  const [planLoading, setPlanLoading] = useState(false);
  const { Option } = Select;

  // Load career goal data when component mounts (only if showCareerGoal is true)
  useEffect(() => {
    if (!showCareerGoal) return;
    loadCareerGoalData();
  }, [showCareerGoal]);

  const loadCareerGoalData = async () => {
    setCareerGoalLoading(true);
    try {
      const response = await careerGoalApi.getCareerGoal();
      setCareerGoalData(response);
      if (response && response.status) {
        setStatus(response.status);
      }
    } catch (error) {
      console.error("Error loading career goal data:", error);
    } finally {
      setCareerGoalLoading(false);
    }
  };

  const handleStatusChange = (value: string) => {
    setStatus(value as "pending" | "complete" | "overdue");
  };

  const handleUpdateStatus = async () => {
    if (!careerGoalData) return;

    setIsUpdating(true);
    try {
      const updateData: UpdateCareerGoalStatus = {
        milestones: [
          {
            milestoneId: careerGoalData.milestoneId,
            achievementStatus: status,
          },
        ],
      };

      await careerGoalApi.updateCareerGoal(updateData);
      message.success("Career goal status updated successfully");
      setIsModalVisible(false);

      // Reload data to show updated status
      await loadCareerGoalData();
    } catch (error) {
      console.error("Error updating career goal:", error);
      message.error("Failed to update career goal status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCareerGoal = async () => {
    if (!careerGoalData) return;

    setIsDeleting(true);
    try {
      await careerGoalApi.deleteCareerGoal(careerGoalData.planId);
      message.success("Career goal deleted successfully");
      setCareerGoalData(null);
    } catch (error) {
      console.error("Error deleting career goal:", error);
      message.error("Failed to delete career goal");
    } finally {
      setIsDeleting(false);
    }
  };

  const getCurrentMilestoneIndex = () => {
    // Determine the current milestone index by finding the step matching the targetTitle
    if (!careerGoalData || careerPlanDetails.length === 0) return 0;

    // Find the index of the step with the same title as the target title
    const currentIndex = careerPlanDetails.findIndex(
      (step) => step.title === careerGoalData.targetTitle
    );

    // If found, return that index, otherwise default to the first step
    return currentIndex !== -1 ? currentIndex : 0;
  };

  const loadCareerPlanDetails = async () => {
    if (!careerGoalData) return;

    setPlanLoading(true);
    try {
      // Use careerGoalApi to fetch plan details
      const response = await api.raw.get(
        `/CareerPlan/by-plan/${careerGoalData.planId}`
      );

      const data = response.data;
      setCareerPlanDetails(data);
      setIsPlanModalVisible(true);
    } catch (error) {
      console.error("Error loading career plan details:", error);
      message.error("Failed to load career plan details");
    } finally {
      setPlanLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "complete":
        return (
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
            Complete
          </span>
        );
      case "overdue":
        return (
          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">
            Overdue
          </span>
        );
      case "pending":
      default:
        return (
          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">
            Pending
          </span>
        );
    }
  };

  return (
    <div className={`${showCareerGoal ? "min-h-screen bg-gray-50" : ""} p-6`}>
      {/* Loading indicator for career goal data */}
      {showCareerGoal && careerGoalLoading && (
        <div className={`${maxWidth} mx-auto mb-8`}>
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center">
              <Loading size="sm" className="mr-2" />
              <span className="text-gray-500">Loading career goal...</span>
            </div>
          </div>
        </div>
      )}

      {/* Header Section - Only shown if showCareerGoal is true AND we have career goal data */}
      {showCareerGoal && careerGoalData && !careerGoalLoading && (
        <div className={`${maxWidth} mx-auto mb-8`}>
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex justify-between items-start">
              <div className="w-full">
                <div className="flex justify-between items-start mb-4">
                  <h1 className="text-2xl font-bold text-gray-900">
                    Next Career Goal: {careerGoalData.targetTitle}
                  </h1>
                  <div className="flex gap-2">
                    <Button
                      type="primary"
                      onClick={loadCareerPlanDetails}
                      loading={planLoading}
                    >
                      View Plan
                    </Button>
                    <Button
                      type="default"
                      icon={<Edit size={16} />}
                      onClick={() => setIsModalVisible(true)}
                    >
                      Edit Status
                    </Button>
                    <Button
                      danger
                      icon={<Trash2 size={16} />}
                      onClick={handleDeleteCareerGoal}
                      loading={isDeleting}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <div>
                    <div className="text-gray-500 mb-1">Target Title</div>
                    <div className="font-medium">
                      {careerGoalData.targetTitle}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 mb-1">Target Date</div>
                    <div className="font-medium">
                      {careerGoalData.targetDate}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 mb-1">Career Path</div>
                    <div className="font-medium">
                      {careerGoalData.overallPath}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 mb-1">Current Position</div>
                    <div className="font-medium">
                      {careerGoalData.currentPosition || "Not specified"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 mb-1">Status</div>
                    <div className="font-medium">
                      {getStatusBadge(careerGoalData.status || "pending")}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Edit Modal - Only shown when we have career goal data */}
      {showCareerGoal && careerGoalData && (
        <Modal
          title="Update Career Goal Status"
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={[
            <Button key="cancel" onClick={() => setIsModalVisible(false)}>
              Cancel
            </Button>,
            <Button
              key="update"
              type="primary"
              loading={isUpdating}
              onClick={handleUpdateStatus}
            >
              Update Status
            </Button>,
          ]}
        >
          <div className="mb-4">
            <p className="mb-2 font-medium">
              Goal: {careerGoalData?.targetTitle}
            </p>
            <div className="mb-4">
              <p className="text-gray-500 mb-2">
                Current Status: {careerGoalData?.status || "pending"}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Update the status of your career goal
              </p>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status:
                </label>
                <Select
                  style={{ width: "100%" }}
                  value={status}
                  onChange={handleStatusChange}
                >
                  <Option value="pending">Pending</Option>
                  <Option value="overdue">Overdue</Option>
                  <Option value="complete">Complete</Option>
                </Select>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Career Plan Detail Modal */}
      {showCareerGoal && careerGoalData && (
        <Modal
          title={
            <div>
              <Title level={4}>Career Path Details</Title>
              <Text type="secondary">
                Plan for: {careerGoalData?.targetTitle}
              </Text>
            </div>
          }
          open={isPlanModalVisible}
          onCancel={() => setIsPlanModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setIsPlanModalVisible(false)}>
              Close
            </Button>,
          ]}
          width={800}
        >
          {planLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loading size="lg" />
              <span className="ml-3">Loading career plan details...</span>
            </div>
          ) : (
            <div className="mb-4">
              <Title level={5}>
                Your journey to becoming a {careerGoalData?.targetTitle}
              </Title>
              <Paragraph className="text-gray-500 mb-8">
                This roadmap will guide you through the milestones you need to
                achieve your career goal. Your current milestone is highlighted
                in blue.
              </Paragraph>

              <div className="my-8 px-4">
                <Steps
                  direction="vertical"
                  current={getCurrentMilestoneIndex()}
                  items={careerPlanDetails.map((step, index) => {
                    const isCurrent = step.title === careerGoalData.targetTitle;
                    const isCompleted = index < getCurrentMilestoneIndex();

                    return {
                      title: (
                        <div
                          className={`font-medium ${
                            isCurrent ? "text-blue-600" : ""
                          }`}
                        >
                          {step.title}
                        </div>
                      ),
                      description: (
                        <div>
                          <Text type="secondary">
                            Timeline: {step.yearToComplete}{" "}
                            {step.yearToComplete > 1 ? "years" : "year"}
                          </Text>
                          {isCurrent && (
                            <div className="mt-1 bg-blue-100 text-blue-800 text-xs py-1 px-2 rounded inline-block">
                              {careerGoalData.status === "complete"
                                ? "Completed"
                                : careerGoalData.status === "overdue"
                                ? "Overdue"
                                : "Current Focus"}
                            </div>
                          )}
                        </div>
                      ),
                      status: isCurrent
                        ? "process"
                        : isCompleted
                        ? "finish"
                        : "wait",
                    };
                  })}
                />
              </div>

              <Divider />

              <div className="bg-blue-50 p-4 rounded-md">
                <Text type="secondary" className="block mb-1">
                  <strong>Pro Tip:</strong> Break down each milestone into
                  smaller, actionable tasks to make your progress more
                  manageable and trackable.
                </Text>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Features Grid */}
      <div className={`${maxWidth} mx-auto`}>
        <div className="grid md:grid-cols-2 gap-6">
          {/* CV Analysis */}
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl font-bold">CV Analysis</CardTitle>
              </div>
              <p className="text-gray-600 text-sm">
                Intelligent CV analysis and enhancement features:
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Automated keyword extraction
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Format standardization
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Skills gap analysis
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Centralized CV Management */}
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <Database className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl font-bold">
                  Centralized CV Management
                </CardTitle>
              </div>
              <p className="text-gray-600 text-sm">
                Advanced document management system:
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Smart categorization
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Advanced search capabilities
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Secure cloud storage
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Job Matching */}
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl font-bold">
                  Job Matching
                </CardTitle>
              </div>
              <p className="text-gray-600 text-sm">
                Comprehensive career development suggestions:
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Skill development mapping
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Industry trend analysis
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Personalized recommendations
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Virtual Interviews */}
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <Video className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl font-bold">
                  Virtual Interviews
                </CardTitle>
              </div>
              <p className="text-gray-600 text-sm">
                Complete text/video interview solution with:
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  AI-powered behavior analysis
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Advanced AI feedback (voice-based response evaluation).
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  Personalized AI interview simulations.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
