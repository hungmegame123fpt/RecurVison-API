import { Modal, Upload as AntUpload, Upload, Typography, message } from "antd";
import type { UploadProps } from "antd";
import { useState } from "react";
import { UploadIcon } from "lucide-react";

const { Dragger } = AntUpload;
const { Text } = Typography;

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (file: File) => void;
  loading?: boolean;
}

function UploadCVModal({
  isOpen,
  onClose,
  onSubmit,
  loading,
}: UploadModalProps) {
  const [fileList, setFileList] = useState<any[]>([]);

  const handleOk = () => {
    if (loading) return;
    if (fileList.length > 0) {
      const file = fileList[0].originFileObj;
      onSubmit(file);
      setFileList([]);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isPDF = file.type === "application/pdf";
      if (!isPDF) {
        message.error("Only PDF files are allowed!");
        return Upload.LIST_IGNORE;
      }
      return false;
    },
    fileList,
    onChange(info) {
      setFileList(info.fileList.slice(-1));
    },
    accept: ".pdf",
    maxCount: 1,
    showUploadList: false,
  };

  return (
    <Modal
      title="Upload Your CV"
      open={isOpen}
      onOk={handleOk}
      onCancel={() => {
        setFileList([]);
        onClose();
      }}
      okText="Upload"
      okButtonProps={{ disabled: fileList.length === 0 }}
      confirmLoading={loading}
    >
      <Dragger {...uploadProps}>
        {fileList.length === 0 ? (
          <>
            <div className="ant-upload-drag-icon flex justify-center items-center">
              <UploadIcon size={32} />
            </div>
            <p className="ant-upload-text text-center">
              Click or drag file to this area to upload
            </p>
            <p className="ant-upload-hint text-center">
              Only PDF files are allowed. Max size: 5 MB.
            </p>
          </>
        ) : (
          <div className="text-center text-sm text-gray-700 py-6">
            <Text strong>{fileList[0].name}</Text>{" "}
            <Text type="secondary">
              ({(fileList[0].size / 1024 / 1024).toFixed(1)} MB)
            </Text>
          </div>
        )}
      </Dragger>
    </Modal>
  );
}

export default UploadCVModal;
