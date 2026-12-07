"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Tooltip,
  message,
  Typography,
  Empty,
} from "antd";
import {
  MailOutlined,
  CalendarOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { contactApi, ContactMessage } from "@/api/contact";

const { Title, Text } = Typography;

const ContactsManagement = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(false);

  // Load data
  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await contactApi.getMessages();
      setMessages(response);
    } catch (error) {
      message.error("Lỗi khi tải danh sách liên hệ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // Table columns
  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
      sorter: (a: ContactMessage, b: ContactMessage) => a.id - b.id,
    },
    {
      title: "Thông tin liên hệ",
      key: "contact_info",
      width: 250,
      render: (record: ContactMessage) => (
        <div>
          <div className="font-medium">{record.name}</div>
          <div className="text-sm text-gray-500 flex items-center gap-1">
            <MailOutlined /> {record.email}
          </div>
        </div>
      ),
    },
    {
      title: "Chủ đề",
      dataIndex: "subject",
      key: "subject",
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: "Nội dung",
      dataIndex: "message",
      key: "message",
      width: 300,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 140,
      sorter: (a: ContactMessage, b: ContactMessage) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (date: string) => (
        <Tooltip title={new Date(date).toLocaleString("vi-VN")}>
          <div className="flex items-center gap-1 text-sm">
            <CalendarOutlined />
            <span>
              {new Date(date).toLocaleString("vi-VN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý liên hệ</h1>
          <p className="text-gray-600">
            Danh sách các tin nhắn liên hệ từ người dùng
          </p>
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={loadMessages}
            loading={loading}
          >
            Làm mới
          </Button>
        </Space>
      </div>

      {/* Messages Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={messages}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total: number) => `Tổng cộng ${total} tin nhắn`,
          }}
          locale={{
            emptyText: <Empty description="Không có tin nhắn liên hệ nào" />,
          }}
        />
      </Card>
    </div>
  );
};

export default ContactsManagement;
