"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Select,
  Button,
  Tag,
  message,
  Row,
  Col,
  Typography,
  Spin,
} from "antd";
import {
  SearchOutlined,
  LineChartOutlined,
  ExportOutlined,
  BookOutlined,
  BankOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useAuthStore } from "@/store/authStore";
import { cvApi, CV } from "@/api/CV";
import {
  jobTrackingApi,
  JobRecommendation,
  CourseRecommendation,
} from "@/api/job-tracking";

const { Option } = Select;
const { Title, Text } = Typography;

const JobTrackersPage: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [cvs, setCvs] = useState<CV[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<number | null>(null);
  const [jobRecommendations, setJobRecommendations] = useState<
    JobRecommendation[]
  >([]);
  const [courseRecommendations, setCourseRecommendations] = useState<
    CourseRecommendation[]
  >([]);

  // Load user's CVs on component mount
  useEffect(() => {
    const loadCVs = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const userCvs = await cvApi.getAllCVs();
        setCvs(userCvs);

        // Auto-select first CV if available
        if (userCvs.length > 0) {
          setSelectedCvId(userCvs[0].cvId);
        }
      } catch (error) {
        console.error("Error loading CVs:", error);
        message.error("Failed to load CVs");
      } finally {
        setLoading(false);
      }
    };

    loadCVs();
  }, [user]);

  // Get job recommendations
  const handleGetRecommendations = async () => {
    if (!selectedCvId) {
      message.warning("Please select a CV first");
      return;
    }
    try {
      setLoading(true);
      const response = await jobTrackingApi.getJobRecommendations(selectedCvId);
      setJobRecommendations(response.suggested_jobs || []);
      setCourseRecommendations(response.suggested_courses || []);
    } catch (error) {
      console.error("Error getting job recommendations:", error);
      message.error("Failed to get job recommendations");
    } finally {
      setLoading(false);
    }
  };

  // Render job card
  const JobCard = ({
    job,
    index,
  }: {
    job: JobRecommendation;
    index: number;
  }) => (
    <Card
      key={index}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        marginBottom: 0,
      }}
      bodyStyle={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "16px",
      }}
      actions={[
        <Button
          type="primary"
          icon={<ExportOutlined />}
          onClick={() => window.open(job.url, "_blank")}
          key="view"
        >
          View Job
        </Button>,
      ]}
    >
      <div style={{ marginBottom: 12 }}>
        <Title level={4} style={{ marginBottom: 4, fontSize: "16px" }}>
          {job.job_title}
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          <BankOutlined /> {job.company_name}
        </Text>
        {job.salary_range && (
          <div style={{ marginTop: 4 }}>
            <Text strong style={{ color: "#52c41a", fontSize: "13px" }}>
              💰 {job.salary_range}
            </Text>
          </div>
        )}
      </div>

      <div style={{ marginBottom: 12, flex: 1 }}>
        <Text style={{ fontSize: 13, lineHeight: 1.4 }}>
          {job.description.length > 120
            ? `${job.description.substring(0, 120)}...`
            : job.description}
        </Text>
      </div>

      <div>
        <Text
          strong
          style={{ marginBottom: 8, display: "block", fontSize: "13px" }}
        >
          Required Skills:
        </Text>
        <div>
          {job.required_skills.slice(0, 6).map((skill, skillIndex) => (
            <Tag
              key={skillIndex}
              color="blue"
              style={{ marginBottom: 4, fontSize: "11px" }}
            >
              {skill}
            </Tag>
          ))}
          {job.required_skills.length > 6 && (
            <Tag style={{ marginBottom: 4, fontSize: "11px" }}>
              +{job.required_skills.length - 6} more
            </Tag>
          )}
        </div>
      </div>
    </Card>
  );

  // Render course card
  const CourseCard = ({
    course,
    index,
  }: {
    course: CourseRecommendation;
    index: number;
  }) => (
    <Card
      key={index}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        marginBottom: 0,
      }}
      bodyStyle={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "16px",
      }}
      actions={[
        <Button
          type="primary"
          icon={<ExportOutlined />}
          onClick={() => window.open(course.url, "_blank")}
          key="view"
        >
          View Course
        </Button>,
      ]}
    >
      <div style={{ marginBottom: 12 }}>
        <Title level={4} style={{ marginBottom: 4, fontSize: "16px" }}>
          {course.course_name}
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          <BookOutlined /> {course.platform}
        </Text>
        <div style={{ marginTop: 4 }}>
          <Text style={{ color: "#1890ff", fontSize: "13px" }}>
            <ClockCircleOutlined /> {course.estimated_duration}
          </Text>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, lineHeight: 1.4 }}>
          {course.description.length > 120
            ? `${course.description.substring(0, 120)}...`
            : course.description}
        </Text>
      </div>
    </Card>
  );

  if (!user) {
    return <Spin />;
  }

  return (
    <div style={{ padding: "16px" }}>
      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <Title level={3} style={{ marginBottom: 8 }}>
          <LineChartOutlined /> Job Matching
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          Find job and course recommendations based on your CV
        </Text>
      </div>

      {/* CV Selection */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 16,
            alignItems: "end",
            flexWrap: "wrap",
          }}
        >
          <div style={{ minWidth: 250 }}>
            <Text
              strong
              style={{ display: "block", marginBottom: 8, fontSize: 14 }}
            >
              Select CV:
            </Text>
            <Select
              style={{ width: "100%" }}
              placeholder="Choose a CV"
              value={selectedCvId}
              onChange={setSelectedCvId}
              loading={loading}
              size="middle"
            >
              {cvs.map((cv) => (
                <Option key={cv.cvId} value={cv.cvId}>
                  {cv.title}
                </Option>
              ))}
            </Select>
          </div>
          <Button
            type="primary"
            onClick={handleGetRecommendations}
            loading={loading}
            disabled={!selectedCvId}
            icon={<SearchOutlined />}
            size="middle"
          >
            Get Recommendations
          </Button>
        </div>
      </div>

      {/* Job Recommendations */}
      {jobRecommendations.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ marginBottom: 16, color: "#1890ff" }}>
            <BankOutlined /> Job Recommendations ({jobRecommendations.length})
          </Title>
          <Row gutter={[16, 16]}>
            {jobRecommendations.map((job, index) => (
              <Col xs={24} sm={12} lg={8} key={index}>
                <JobCard job={job} index={index} />
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Course Recommendations */}
      {courseRecommendations.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ marginBottom: 16, color: "#52c41a" }}>
            <BookOutlined /> Course Recommendations (
            {courseRecommendations.length})
          </Title>
          <Row gutter={[16, 16]}>
            {courseRecommendations.map((course, index) => (
              <Col xs={24} sm={12} lg={8} key={index}>
                <CourseCard course={course} index={index} />
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Empty state */}
      {jobRecommendations.length === 0 &&
        courseRecommendations.length === 0 &&
        !loading && (
          <Card style={{ textAlign: "center", marginTop: 24 }}>
            <div style={{ padding: "32px" }}>
              <SearchOutlined
                style={{ fontSize: "40px", color: "#ccc", marginBottom: 16 }}
              />
              <Title level={4} style={{ color: "#999", marginBottom: 8 }}>
                No recommendations yet
              </Title>
              <Text type="secondary" style={{ fontSize: 14 }}>
                {`Select a CV and click "Get Recommendations" to start finding
                relevant jobs and courses`}
              </Text>
            </div>
          </Card>
        )}
    </div>
  );
};

export default JobTrackersPage;
