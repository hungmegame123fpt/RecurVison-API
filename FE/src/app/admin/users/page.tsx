"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Tag,
  Select,
  Button,
  Input,
  Row,
  Col,
  Modal,
  message,
  Dropdown,
  Typography,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import {
  adminApi,
  User,
  UserStats,
  UsersResponse,
  UserEngagement,
} from "@/api/admin";
import type { ColumnsType } from "antd/es/table";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Shield, Users } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from "recharts";

const { Option } = Select;
const { Search } = Input;
const { Title } = Typography;

// Transform API data for chart display
const transformEngagementData = (data: UserEngagement[]) => {
  return data.map((item) => ({
    service: item.label,
    users: item.count,
    percentage: item.percentage,
    fill: getServiceColor(item.label),
  }));
};

// Get color for each service type
const getServiceColor = (label: string): string => {
  const colorMap: { [key: string]: string } = {
    "AI Interview": "#ef4444",
    "CV Analysis": "#3b82f6",
    "Both Services": "#10b981",
    "Not Participated": "#94a3b8",
  };
  return colorMap[label] || "#6b7280";
};

// Dynamic statusData based on statsSƯ
type StatusDatum = {
  status: string;
  users: number;
  percentage: number;
  fill: string;
};
const getStatusData = (stats: UserStats | null): StatusDatum[] => {
  if (!stats) return [];
  const total = stats.totalUsers || 0;
  const active = stats.activeUsers || 0;
  const inactive = Math.max(total - active, 0);
  return [
    {
      status: "Active",
      users: active,
      percentage: total > 0 ? Math.round((active / total) * 100) : 0,
      fill: "#10b981",
    },
    {
      status: "Inactive",
      users: inactive,
      percentage: total > 0 ? Math.round((inactive / total) * 100) : 0,
      fill: "#f59e0b",
    },
  ];
};

const UserManagementPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [engagementData, setEngagementData] = useState<UserEngagement[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("All Status");
  const [selectedSubscription, setSelectedSubscription] =
    useState<string>("All Subscriptions");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Get chart data
  const usageData = transformEngagementData(engagementData);
  const chartHeight = usageData.length * 90;

  // Load data
  useEffect(() => {
    loadUsers();
    loadStats();
    loadEngagementData();
  }, [pagination.current, pagination.pageSize, searchKeyword, selectedStatus]);

  // Filter users when filters change
  useEffect(() => {
    let filtered = users;

    // Filter by status
    if (selectedStatus !== "All Status") {
      filtered = filtered.filter(
        (user) => user.accountStatus === selectedStatus
      );
    }

    // Filter by subscription
    if (selectedSubscription !== "All Subscriptions") {
      if (selectedSubscription === "No Subscription") {
        filtered = filtered.filter((user) => !user.subscriptionStatus);
      } else {
        filtered = filtered.filter(
          (user) => user.subscriptionStatus === selectedSubscription
        );
      }
    }

    // Filter by search keyword
    if (searchKeyword) {
      filtered = filtered.filter(
        (user) =>
          (user.fullName || `${user.firstName} ${user.lastName}`)
            .toLowerCase()
            .includes(searchKeyword.toLowerCase()) ||
          user.email.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [users, selectedStatus, selectedSubscription, searchKeyword]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response: UsersResponse = await adminApi.getAllUsers(
        pagination.current,
        pagination.pageSize,
        searchKeyword,
        selectedStatus
      );

      setUsers(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.totalRecords,
      }));
    } catch (error) {
      console.error("Error loading users:", error);
      message.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await adminApi.getUserStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const loadEngagementData = async () => {
    try {
      const data = await adminApi.getUserEngagement();
      setEngagementData(data);
    } catch (error) {
      console.error("Error loading engagement data:", error);
    }
  };

  // Handle user status change - Activate or Suspend
  const handleStatusChange = async (
    userId: number,
    action: "activate" | "suspend"
  ) => {
    try {
      if (action === "activate") {
        await adminApi.activateUser(userId);
        message.success("User activated successfully");
      } else {
        await adminApi.suspendUser(userId);
        message.success("User suspended successfully");
      }
      loadUsers(); // Reload data
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      message.error(`Failed to ${action} user`);
    }
  };

  // Get subscription status badge
  const getSubscriptionBadge = (status?: string | null) => {
    if (!status) return <Tag color="gray">No Subscription</Tag>;

    const statusConfig: { [key: string]: { color: string; text: string } } = {
      ACTIVE: { color: "green", text: "Active" },
      PENDING: { color: "orange", text: "Pending" },
      EXPIRED: { color: "red", text: "Expired" },
      CANCELLED: { color: "gray", text: "Cancelled" },
    };

    const config = statusConfig[status] || { color: "blue", text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // Table columns
  const columns: ColumnsType<User> = [
    {
      title: "User Info",
      key: "userInfo",
      render: (_, record) => (
        <div>
          <div className="font-medium">
            {record.fullName || `${record.firstName} ${record.lastName}`}
          </div>
          <div className="text-sm text-gray-500">{record.email}</div>
          {record.googleId && <Tag color="blue">Google Account</Tag>}
        </div>
      ),
      sorter: (a, b) =>
        (a.fullName || `${a.firstName} ${a.lastName}`).localeCompare(
          b.fullName || `${b.firstName} ${b.lastName}`
        ),
    },
    {
      title: "Status",
      dataIndex: "accountStatus",
      key: "accountStatus",
      render: (status: string) => (
        <Tag
          color={
            status === "Active"
              ? "green"
              : status === "Suspended"
              ? "red"
              : "orange"
          }
        >
          {status}
        </Tag>
      ),
      // filters: [
      //   { text: "Active", value: "Active" },
      //   { text: "Inactive", value: "Inactive" },
      //   { text: "Suspended", value: "Suspended" },
      // ],
      // onFilter: (value, record) => record.accountStatus === value,
    },
    {
      title: "Email Verified",
      dataIndex: "emailVerified",
      key: "emailVerified",
      render: (verified: boolean) => (
        <Tag color={verified ? "green" : "orange"}>
          {verified ? "✓ Verified" : "✗ Not Verified"}
        </Tag>
      ),
      // filters: [
      //   { text: "Verified", value: true },
      //   { text: "Not Verified", value: false },
      // ],
      // onFilter: (value, record) => record.emailVerified === value,
    },
    {
      title: "Subscription",
      dataIndex: "subscriptionStatus",
      key: "subscriptionStatus",
      render: (status) => getSubscriptionBadge(status),
      // filters: [
      //   { text: "Active", value: "ACTIVE" },
      //   { text: "Pending", value: "PENDING" },
      //   { text: "Expired", value: "EXPIRED" },
      //   { text: "Cancelled", value: "CANCELLED" },
      //   { text: "No Subscription", value: "none" },
      // ],
      // onFilter: (value, record) => {
      //   if (value === "none") return !record.subscriptionStatus;
      //   return record.subscriptionStatus === value;
      // },
    },
    {
      title: "Registration",
      key: "registration",
      render: (_, record) => (
        <div>
          <div className="text-sm">
            {new Date(record.createdAt).toLocaleDateString("vi-VN")}
          </div>
        </div>
      ),
      sorter: (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: "Last Login",
      dataIndex: "lastLogin",
      key: "lastLogin",
      render: (lastLogin: string | null) => (
        <div className="text-sm">
          {lastLogin
            ? new Date(lastLogin).toLocaleDateString("vi-VN")
            : "Never"}
        </div>
      ),
      sorter: (a, b) => {
        const dateA = a.lastLogin ? new Date(a.lastLogin).getTime() : 0;
        const dateB = b.lastLogin ? new Date(b.lastLogin).getTime() : 0;
        return dateA - dateB;
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => {
        const statusItems = [];

        // Determine which actions to show based on current status
        if (record.accountStatus === "Active") {
          statusItems.push({
            key: "suspend",
            label: "Suspend User",
            onClick: () => handleStatusChange(record.userId, "suspend"),
          });
        } else if (
          record.accountStatus === "Suspended" ||
          record.accountStatus === "Inactive"
        ) {
          statusItems.push({
            key: "activate",
            label: "Activate User",
            onClick: () => handleStatusChange(record.userId, "activate"),
          });
        }

        const menuItems = [...statusItems];

        return (
          <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
            <Button
              type="text"
              icon={<MoreOutlined />}
              size="small"
              style={{ padding: 0 }}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="p-6">
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>User & Access Management</Title>
      </div>
      <div className="space-y-6">
        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white shadow-sm">
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Total Users</p>
                  <span className="text-3xl font-bold text-gray-900">
                    {stats.totalUsers}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm">
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Active Users</p>
                  <span className="text-3xl font-bold text-gray-900">
                    {stats.activeUsers}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Role Management & Permissions */}
        <div className="flex flex-col bg-white p-6 rounded-lg shadow-sm">
          <div className="mb-4">
            <Title level={3}>Role Management & Permissions</Title>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Shield className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-lg font-semibold text-gray-900">
                      Admin
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">Manage users</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">Set up system</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">
                        Control AI access rights
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-lg font-semibold text-gray-900">
                      Candidate
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">Create CV</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">
                        Use AI to analyze and optimize CV
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-gray-700">
                        Participate in AI Interview
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Usage Statistics Chart */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">
                Usage Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ height: chartHeight }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={usageData}
                    layout="vertical"
                    margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                  >
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="service"
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                      width={100}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: number) => `${value}%`}
                      cursor={{ fill: "rgba(0,0,0,0.05)" }}
                      contentStyle={{ fontSize: "12px", borderRadius: "8px" }}
                    />
                    <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
                      {usageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                      <LabelList
                        dataKey="percentage"
                        position="right"
                        fill="#374151"
                        fontSize={12}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="space-y-2 border-t pt-4">
                {Array.from(
                  { length: Math.ceil(usageData.length / 2) },
                  (_, i) => {
                    const pair = usageData.slice(i * 2, i * 2 + 2);
                    return (
                      <div key={i} className="grid grid-cols-2 gap-12">
                        {pair.map((item) => (
                          <div
                            key={item.service}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-sm"
                                style={{
                                  backgroundColor: item.fill || "#3b82f6",
                                }}
                              ></div>
                              <span className="text-sm text-gray-700">
                                {item.service}
                              </span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">
                              {item.users} users
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                )}
              </div>
            </CardContent>
          </Card>

          {/* Account Status Distribution Chart */}
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-900">
                Account Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ height: chartHeight }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={getStatusData(stats)}
                    margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
                  >
                    <XAxis
                      dataKey="status"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                    />
                    <YAxis hide />
                    <Bar dataKey="users" radius={[4, 4, 0, 0]}>
                      <LabelList
                        content={({ x, y, width, index }) => {
                          const statusData = getStatusData(stats);
                          if (
                            typeof index !== "number" ||
                            index < 0 ||
                            index >= statusData.length
                          )
                            return null;
                          const item = statusData[index];
                          const label = `${item.users} (${item.percentage}%)`;
                          return (
                            <text
                              x={Number(x) + Number(width) / 2}
                              y={typeof y === "number" ? y - 8 : -8}
                              fill="#374151"
                              fontSize={12}
                              textAnchor="middle"
                            >
                              {label}
                            </text>
                          );
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-row justify-between items-center text-center pt-4 border-t">
                <div className="text-sm text-gray-600">Total Users:</div>
                <div className="text-xl font-bold text-gray-900">
                  {stats ? stats.totalUsers : 0}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <Row gutter={[16, 16]} align="bottom" style={{ marginBottom: 16 }}>
            <Col xs={24} sm={8} md={6}>
              <Search
                placeholder="Search users..."
                allowClear
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                prefix={<SearchOutlined />}
              />
            </Col>
            {/* <Col xs={12} sm={4} md={3}>
              <Select
                style={{ width: "100%" }}
                value={selectedSubscription}
                onChange={setSelectedSubscription}
              >
                <Option value="All Subscriptions">All Subscriptions</Option>
                <Option value="ACTIVE">Active</Option>
                <Option value="PENDING">Pending</Option>
                <Option value="EXPIRED">Expired</Option>
                <Option value="CANCELLED">Cancelled</Option>
                <Option value="No Subscription">No Subscription</Option>
              </Select>
            </Col> */}
            <Col xs={12} sm={4} md={3}>
              <Select
                style={{ width: "100%" }}
                value={selectedStatus}
                onChange={setSelectedStatus}
              >
                <Option value="All Status">All Status</Option>
                <Option value="Active">Active</Option>
                <Option value="Inactive">Inactive</Option>
                <Option value="Suspended">Suspended</Option>
              </Select>
            </Col>
          </Row>
          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="userId"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} users`,
              onChange: (page, pageSize) => {
                setPagination((prev) => ({
                  ...prev,
                  current: page,
                  pageSize: pageSize || 10,
                }));
              },
            }}
          />
        </Card>
      </div>
    </div>
  );
};

export default UserManagementPage;
