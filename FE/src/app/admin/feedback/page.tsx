"use client";

import { useEffect, useState } from "react";
import { feedbackApi, Feedback } from "@/api/feedback";
import { Card, Table, Space, Button, message, Typography } from "antd";
import { ReloadOutlined, StarFilled } from "@ant-design/icons";
import { getInitials, getColorClass } from "@/lib/profile-utils";

const { Title, Text } = Typography;

export default function FeedbackManagementPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      setLoading(true);
      const data = await feedbackApi.getAllFeedbacks();
      setFeedbacks(data);
    } catch (error) {
      console.error("Failed to load feedbacks:", error);
      message.error("Failed to load feedbacks");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "User",
      dataIndex: "userEmail",
      key: "userEmail",
      render: (email: string) => (
        <div className="flex items-center">
          <div
            className={`w-8 h-8 ${getColorClass(
              email
            )} rounded-full flex items-center justify-center mr-3`}
          >
            <span className="text-white text-xs font-bold">
              {getInitials(email)}
            </span>
          </div>
          <Text>{email}</Text>
        </div>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      width: 150,
      render: (rating: number) => (
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <StarFilled
              key={i}
              style={{
                color: i < rating ? "#fadb14" : "#d9d9d9",
                marginRight: 2,
              }}
            />
          ))}
          <Text className="ml-2">{rating}/5</Text>
        </div>
      ),
      sorter: (a: Feedback, b: Feedback) => a.rating - b.rating,
    },
    {
      title: "Feedback",
      dataIndex: "content",
      key: "content",
      render: (text: string) => (
        <div className="whitespace-pre-wrap">{text}</div>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date: string) =>
        new Date(date).toLocaleString("vi-VN", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      sorter: (a: Feedback, b: Feedback) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      defaultSortOrder: "descend" as const,
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Title level={2}>Feedback Management</Title>
          <Text type="secondary">View and manage user feedback</Text>
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={loadFeedbacks}
            loading={loading}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* Feedbacks Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={feedbacks}
          rowKey="feedbackId"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} feedbacks`,
          }}
        />
      </Card>
    </div>
  );
}
