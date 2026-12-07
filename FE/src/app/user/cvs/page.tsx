"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  Space,
  Popconfirm,
  Button as AntButton,
  message,
  Button,
  Modal,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Plus, FileText, Calendar, Download, Trash2 } from "lucide-react";
import { CV, cvApi } from "@/api/CV";
import { formatDate } from "@/lib/utils";
import UploadCVModal from "@/components/Modal/uploadCV";
import { useUser } from "@/store/authStore";
import toast from "react-hot-toast";
import LoadingCustom from "@/components/ui/LoadingCustom";

export default function CVListPage() {
  const [data, setData] = useState<CV[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null); // 👈 modal preview

  const user = useUser();

  const fetchData = async () => {
    try {
      setLoading(true);
      const apiData = await cvApi.getAllCVs();
      setData(apiData);
    } catch (error) {
      console.error("Error fetching data:", error);
      message.error("Failed to load CVs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpload = async (file: File) => {
    if (!user?.id) {
      message.error("User not authenticated");
      return;
    }

    setLoadingUpload(true);

    try {
      const uploadedCV = await cvApi.uploadCV(file, user.id);
      if (!uploadedCV) {
        message.error("Failed to upload CV");
        return;
      }

      toast.success("CV uploaded successfully", { duration: 3000 });
      fetchData();
      setIsUploadModalOpen(false);
    } catch (error: any) {
      console.error("Upload error:", error);
      const errorMessage =
        error?.response?.data?.message || error?.message || "Upload failed";
      message.error(errorMessage);
    } finally {
      setLoadingUpload(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!user?.id) {
      message.error("User not authenticated");
      return;
    }
    try {
      setLoadingDelete(true);
      await cvApi.deleteCV(id, user.id);
      setData(data.filter((item) => item.cvId !== id));
      message.success("CV deleted successfully");
    } catch (error: any) {
      console.error("Error deleting CV:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to delete CV";
      message.error(errorMessage);
    } finally {
      setLoadingDelete(false);
    }
  };

  const handleDownload = async (cv: CV) => {
    try {
      const link = document.createElement("a");
      link.href = cv.filePath;
      link.download = cv.title;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      message.success(`Downloading ${cv.title}`);
    } catch (error) {
      console.error("Download failed:", error);
      message.error("Failed to download CV");
    }
  };

  const columns: ColumnsType<CV> = [
    {
      title: "CV Name",
      dataIndex: "title",
      key: "title",
      render: (_text: string, record) => (
        <div
          className="flex items-center gap-2 cursor-pointer hover:underline text-blue-600"
          onClick={() => setPreviewUrl(record.filePath)}
        >
          <FileText className="h-4 w-4 text-blue-600" />
          <span className="font-medium">{record.title}</span>
        </div>
      ),
      sorter: (a, b) => a.title.localeCompare(b.title),
    },
    {
      title: "Upload Date",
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
            icon={<Download className="h-4 w-4" />}
            onClick={() => handleDownload(record)}
          >
            Download
          </AntButton>
          <Popconfirm
            title="Delete CV"
            description="Are you sure you want to delete this CV?"
            onConfirm={() => handleDelete(record.cvId)}
            okText="Yes"
            cancelText="No"
          >
            <AntButton
              danger
              size="small"
              icon={<Trash2 className="h-4 w-4" />}
              loading={loadingDelete}
            >
              Delete
            </AntButton>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) {
    return <LoadingCustom />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CV Management</h1>
          <p className="text-gray-600 mt-1">
            Upload, manage and organize your CV documents
          </p>
        </div>
        <Button
          onClick={() => setIsUploadModalOpen(true)}
          type="primary"
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Upload CV
        </Button>
      </div>

      <Card>
        <CardContent>
          <Table
            columns={columns}
            dataSource={data}
            rowKey="cvId"
            loading={loading}
            pagination={{
              total: data.length,
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} items`,
            }}
          />
        </CardContent>
      </Card>

      <UploadCVModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={handleUpload}
        loading={loadingUpload}
      />

      {/* 👇 PDF Preview Modal */}
      <Modal
        open={!!previewUrl}
        onCancel={() => setPreviewUrl(null)}
        footer={null}
        width="80%"
        style={{ top: 40 }}
        title="CV Preview"
      >
        {previewUrl && (
          <iframe
            src={previewUrl}
            title="CV Preview"
            className="w-full"
            style={{ height: "80vh", border: "none" }}
          />
        )}
      </Modal>
    </div>
  );
}
