"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Select,
  Typography,
  Tag,
  message,
} from "antd";
import {
  TrophyOutlined,
  UserOutlined,
  RiseOutlined,
  FallOutlined,
} from "@ant-design/icons";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  revenueApi,
  RevenueData,
  RevenueStats,
  ServiceRevenue,
  PaymentMethod,
  TopCustomer,
} from "@/api/revenue";
import type { ColumnsType } from "antd/es/table";

const { Title, Text } = Typography;
const { Option } = Select;

const RevenueAnalyticsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<RevenueData[]>([]);
  const [serviceRevenue, setServiceRevenue] = useState<ServiceRevenue[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [topCustomers, setTopCustomers] = useState<TopCustomer[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState("12months");

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);

      // Fetch statistics and revenue data
      const [statsData, monthlyData] = await Promise.all([
        revenueApi.getRevenueStats(),
        revenueApi.getMonthlyRevenue(),
      ]);

      setStats(statsData);
      setMonthlyRevenue(monthlyData);

      // Fetch customer data
      const customerData = await revenueApi.getTopCustomers();
      setTopCustomers(customerData);

      // These might still use mock data for now
      const serviceData = await revenueApi.getServiceRevenue();
      const paymentData = await revenueApi.getPaymentMethods();
      setServiceRevenue(serviceData);
      setPaymentMethods(paymentData);
    } catch (error) {
      console.error("Error loading revenue data:", error);
      message.error("Failed to load revenue analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: "excel" | "pdf") => {
    try {
      await revenueApi.exportRevenueReport(format, selectedPeriod);
      message.success(`Revenue report exported to ${format.toUpperCase()}`);
    } catch (error) {
      console.error("Error exporting report:", error);
      message.error("Failed to export revenue report");
    }
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Check if payment date is recent (within last 7 days)
  const isRecentPayment = (dateStr: string) => {
    const paymentDate = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - paymentDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  // Table columns for top customers
  const customerColumns: ColumnsType<TopCustomer> = [
    {
      title: "Customer",
      dataIndex: "fullName",
      key: "fullName",
      render: (name: string, record: TopCustomer) => (
        <div>
          <div style={{ fontWeight: "bold" }}>
            {name}
            {isRecentPayment(record.lastPaymentDate) && (
              <Tag color="green" style={{ marginLeft: 8 }}>
                New
              </Tag>
            )}
          </div>
          <div style={{ color: "#666", fontSize: "12px" }}>{record.email}</div>
        </div>
      ),
    },
    {
      title: "Subscription",
      dataIndex: "subscriptionPlan",
      key: "subscriptionPlan",
      render: (type: string) => {
        const color = type.includes("Enterprise")
          ? "red"
          : type.includes("Pro") || type.includes("Annual")
          ? "blue"
          : type.includes("Monthly")
          ? "green"
          : "default";
        return <Tag color={color}>{type}</Tag>;
      },
    },
    {
      title: "Total Spent",
      dataIndex: "totalSpent",
      key: "totalSpent",
      render: (amount: number) => (
        <Text strong style={{ color: "#52c41a" }}>
          {formatCurrency(amount)}
        </Text>
      ),
      sorter: (a, b) => a.totalSpent - b.totalSpent,
    },
    {
      title: "Last Payment",
      dataIndex: "lastPaymentDate",
      key: "lastPaymentDate",
      render: (date: string) => {
        const formattedDate = new Date(date).toLocaleDateString();
        return isRecentPayment(date) ? (
          <Text strong style={{ color: "#1890ff" }}>
            {formattedDate}
          </Text>
        ) : (
          formattedDate
        );
      },
      sorter: (a, b) =>
        new Date(b.lastPaymentDate).getTime() -
        new Date(a.lastPaymentDate).getTime(),
      defaultSortOrder: "descend",
    },
  ];

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: "white",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <p style={{ margin: 0, fontWeight: "bold" }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ margin: 0, color: entry.color }}>
              {entry.name}:{" "}
              {typeof entry.value === "number"
                ? formatCurrency(entry.value)
                : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ padding: "24px" }}>
      <div
        style={{
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <Title level={2}>Revenue Analytics</Title>
          <Text type="secondary">
            Track revenue performance and financial metrics
          </Text>
        </div>
        <div>
          <Text strong style={{ marginRight: 8 }}>
            Last updated: {new Date().toLocaleDateString()}
          </Text>
        </div>
      </div>

      {/* Revenue Statistics */}
      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={stats.totalRevenue}
                formatter={(value) => formatCurrency(Number(value))}
                loading={loading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Monthly Growth"
                value={stats.monthlyGrowth}
                precision={1}
                suffix="%"
                prefix={
                  stats.monthlyGrowth >= 0 ? <RiseOutlined /> : <FallOutlined />
                }
                valueStyle={{
                  color: stats.monthlyGrowth >= 0 ? "#3f8600" : "#cf1322",
                }}
                loading={loading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Avg Revenue Per User"
                value={stats.averageRevenuePerUser}
                prefix={<UserOutlined />}
                formatter={(value) => formatCurrency(Number(value))}
                loading={loading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Active Subscriptions"
                value={stats.activeSubscriptions}
                prefix={<TrophyOutlined />}
                loading={loading}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Monthly Revenue Trend */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24}>
          <Card
            title="Monthly Revenue Trend"
            loading={loading}
            extra={
              stats && stats.monthlyGrowth > 0 ? (
                <Tag color="green">
                  <RiseOutlined /> {stats.monthlyGrowth}% Growth
                </Tag>
              ) : stats && stats.monthlyGrowth < 0 ? (
                <Tag color="red">
                  <FallOutlined /> {Math.abs(stats.monthlyGrowth)}% Decline
                </Tag>
              ) : null
            }
          >
            <div style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#1890ff"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    name="Revenue"
                    type="monotone"
                    dataKey="revenue"
                    stroke="#1890ff"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {monthlyRevenue.length > 0 && (
              <div style={{ marginTop: 16, textAlign: "center" }}>
                <Text type="secondary">
                  Showing revenue data for {monthlyRevenue.length} month
                  {monthlyRevenue.length > 1 ? "s" : ""}. Latest month:{" "}
                  {formatCurrency(
                    monthlyRevenue[monthlyRevenue.length - 1]?.revenue || 0
                  )}
                </Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Top Customers */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Top Customers</span>
                <div>
                  <Tag color="blue">
                    {topCustomers.length} Active Subscribers
                  </Tag>
                </div>
              </div>
            }
            loading={loading}
            extra={
              <div>
                <Text type="secondary">
                  Total Revenue: {formatCurrency(stats?.totalRevenue || 0)}
                </Text>
              </div>
            }
          >
            <Table
              columns={customerColumns}
              dataSource={topCustomers}
              rowKey={(record) => record.email}
              pagination={{
                pageSize: 5,
                showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20"],
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} customers`,
              }}
              loading={loading}
              locale={{ emptyText: "No customer data available" }}
              summary={() => (
                <Table.Summary fixed>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={2}>
                      <Text strong>Total</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1}>
                      <Text strong style={{ color: "#52c41a" }}>
                        {formatCurrency(
                          topCustomers.reduce(
                            (sum, customer) => sum + customer.totalSpent,
                            0
                          )
                        )}
                      </Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2}></Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RevenueAnalyticsPage;
