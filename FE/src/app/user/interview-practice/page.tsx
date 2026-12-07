"use client";

import React from "react";
import { Typography, Divider, Spin } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import { useAuthStore } from "@/store/authStore";
import RealTimeInterviewComponent from "@/components/RealTimeInterview";

const { Title, Text } = Typography;

const InterviewPracticePage: React.FC = () => {
  const { user } = useAuthStore();

  if (!user) {
    return <Spin />;
  }

  return (
    <div style={{ padding: "24px" }}>
      <Title level={2}>
        <ThunderboltOutlined /> Real-time AI Interview Practice
      </Title>
      <Text type="secondary">
        Experience a real interview with AI that asks questions one by one and
        provides immediate feedback
      </Text>

      <Divider />

      <RealTimeInterviewComponent />
    </div>
  );
};

export default InterviewPracticePage;
