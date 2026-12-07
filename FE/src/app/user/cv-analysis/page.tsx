"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  Tag,
  Space,
  Button as AntButton,
  message,
  Modal,
  Select,
  Upload,
  Button,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Plus, FileText, Eye, Calendar, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { InboxOutlined } from "@ant-design/icons";
import { CV, cvApi } from "@/api/CV";
import { AnalysisCV } from "@/api/analysic-cv";
import toast from "react-hot-toast";

interface CVAnalysis {
  id: number;
  cv: { id: number; name: string; url: string };
  jd: { id: number; name: string; url: string };
  score: number;
  match: string;
  createdAt: string;
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { cvId: string; jdFile: File | null }) => void;
  cvList: { cvId: string; title: string }[];
  loadingUpload: boolean;
}

function UploadModal({
  isOpen,
  onClose,
  onSubmit,
  cvList,
  loadingUpload,
}: UploadModalProps) {
  const [selectedCvId, setSelectedCvId] = useState<string | undefined>(
    undefined
  );
  const [jdFile, setJdFile] = useState<File | null>(null);

  const beforeUpload = (file: File) => {
    setJdFile(file);
    return false; // prevent auto upload
  };

  const handleOk = () => {
    if (selectedCvId && jdFile) {
      onSubmit({ cvId: selectedCvId, jdFile });
      setSelectedCvId(undefined);
      setJdFile(null);
    } else {
      message.error("Please select a CV and upload Job Description (PDF)");
    }
  };

  const handleCancel = () => {
    setSelectedCvId(undefined);
    setJdFile(null);
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      title="Select CV & Upload JD"
      onOk={handleOk}
      onCancel={handleCancel}
      okText="Extract & Analyze"
      confirmLoading={loadingUpload}
    >
      <div className="mb-4">
        <label className="font-medium mb-2 block">Select your CV</label>
        <Select
          style={{ width: "100%" }}
          placeholder="Choose a CV"
          value={selectedCvId}
          onChange={setSelectedCvId}
          options={cvList.map((cv) => ({ value: cv.cvId, label: cv.title }))}
        />
      </div>
      <div>
        <label className="font-medium mb-2 block">
          Upload Job Description (PDF)
        </label>
        <Upload.Dragger
          accept=".txt" // 👈 Chỉ chấp nhận file .txt
          maxCount={1}
          beforeUpload={beforeUpload}
          fileList={
            jdFile ? [{ uid: "1", name: jdFile.name, status: "done" }] : []
          }
          onRemove={() => {
            setJdFile(null);
            return true;
          }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click or drag a .txt file to upload</p>
        </Upload.Dragger>
      </div>
    </Modal>
  );
}

function getMatchColor(match: string) {
  switch (match.toLowerCase()) {
    case "excellent":
      return "green";
    case "very high":
      return "cyan";
    case "high":
      return "blue";
    case "good":
      return "lime";
    case "medium":
      return "orange";
    default:
      return "default";
  }
}

const getMatchFromScore = (score: number): string => {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Very High";
  if (score >= 60) return "High";
  if (score >= 40) return "Good";
  return "Medium";
};

function getScoreColor(score: number) {
  if (score >= 90) return "#52c41a"; // green
  if (score >= 80) return "#1890ff"; // blue
  if (score >= 70) return "#faad14"; // yellow
  return "#ff7a45"; // orange
}

export default function CVAnalysisListPage() {
  const [data, setData] = useState<CVAnalysis[]>([]);
  const [cvs, setCvs] = useState<CV[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [apiData, analysis] = await Promise.all([
        cvApi.getAllCVs(),
        AnalysisCV.getAnalysisCVSummaries(),
      ]);

      setData(analysis);
      setCvs(apiData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async ({
    cvId,
    jdFile,
  }: {
    cvId: string;
    jdFile: File | null;
  }) => {
    if (!jdFile) {
      message.error("Please upload a Job Description file.");
      return;
    }
    setLoadingUpload(true);
    try {
      const uploaded = await AnalysisCV.uploadAnalysisCV(cvId, jdFile);
      if (!uploaded) {
        message.error("Failed to upload CV");
        return;
      }

      toast.success("Analysis successfully", { duration: 3000 });
      window.location.replace(`/user/cv-analysis/${uploaded?.data?.id}`);
      setIsUploadModalOpen(false);
    } catch (error: any) {
      console.error("Upload error:", error);
      const errorMessage =
        error?.response?.data || error?.message || "Upload failed";
      message.error(errorMessage);
      toast.error(errorMessage, {
        duration: 3000,
      });
    } finally {
      setLoadingUpload(false);
    }
  };

  const handleView = (id: number) => {
    router.push(`/user/cv-analysis/${id}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
  };

  const columns: ColumnsType<CVAnalysis> = [
    {
      title: "Resume",
      dataIndex: "cv",
      key: "cv",
      render: (cv) => {
        if (!cv) return null;
        const cvUrl = cv.url;
        return (
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-600" />
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline"
            >
              {cv.name}
            </a>
          </div>
        );
      },
    },
    {
      title: "Job Description",
      dataIndex: "jd",
      key: "jd",
      render: (jd) => {
        if (!jd) return null;
        const jdUrl = jd.url;
        return (
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-green-600" />
            <a
              href={jdUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 font-medium hover:underline"
            >
              {jd.name}
            </a>
          </div>
        );
      },
    },
    {
      title: "Score",
      dataIndex: "score",
      key: "score",
      render: (score: number) => (
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-gray-400" />
          <span style={{ color: getScoreColor(score), fontWeight: "bold" }}>
            {score}%
          </span>
        </div>
      ),
      sorter: (a, b) => a.score - b.score,
    },
    {
      title: "Match",
      key: "match",
      render: (_: any, record: CVAnalysis) => {
        const match = getMatchFromScore(record.score);
        return <Tag color={getMatchColor(match)}>{match}</Tag>;
      },
    },

    {
      title: "Created",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <span>{formatDate(date)}</span>
        </div>
      ),
      sorter: (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <AntButton
            type="primary"
            ghost
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => handleView(record.id)}
          >
            View
          </AntButton>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CV Analysis</h1>
          <p className="text-gray-600 mt-1">
            Manage and review your CV analysis results
          </p>
        </div>
        <Button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2"
          type="primary"
        >
          <Plus className="h-4 w-4" />
          Extract & Analyze
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            loading={loading}
            pagination={{
              total: data.length,
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} items`,
            }}
            locale={{
              emptyText: (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No analyses yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Upload your first CV and job description to get started.
                  </p>
                  <Button onClick={() => setIsUploadModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Extract & Analyze
                  </Button>
                </div>
              ),
            }}
          />
        </CardContent>
      </Card>

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={handleUpload}
        cvList={cvs.map((cv) => ({ cvId: String(cv.cvId), title: cv.title }))}
        loadingUpload={loadingUpload}
      />
    </div>
  );
}
