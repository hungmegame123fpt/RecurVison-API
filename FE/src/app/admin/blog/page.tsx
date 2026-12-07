"use client";
import { useState, useEffect } from "react";
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  Select,
  message,
  Tag,
  Upload,
  Radio,
} from "antd";
import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { UploadFile } from "antd/es/upload/interface";
import { Card } from "@/components/ui/card";
import { BlogPost, BlogAuthor, BlogCategory, blogApi } from "@/api/blog";

const { TextArea } = Input;
const { Option } = Select;

export default function BlogManagement() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [useExistingAuthor, setUseExistingAuthor] = useState(true);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load posts, authors, and categories in parallel
      const [postsData, authorsData, categoriesData] = await Promise.all([
        blogApi.getPosts(),
        blogApi.getAuthors(),
        blogApi.getCategories(),
      ]);

      setPosts(postsData);
      setAuthors(authorsData);
      setCategories(categoriesData);
    } catch (error) {
      message.error("Failed to load data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPost(null);
    form.resetFields();
    setFileList([]);
    setThumbnailFile(null);
    setAvatarFile(null);
    setUseExistingAuthor(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);

      // Create FormData for multipart/form-data submission
      const formData = new FormData();

      // Add text fields
      formData.append("Title", values.title);
      formData.append("Summary", values.summary);
      formData.append("Content", values.content);

      // Handle author information
      if (useExistingAuthor && values.authorId) {
        formData.append("AuthorId", values.authorId.toString());
      } else {
        // For manual author entry
        formData.append("AuthorName", values.authorName);
        formData.append("Position", values.position);

        // Add avatar file if selected
        if (avatarFile) {
          formData.append("Avatar", avatarFile);
        }
      }

      // Add thumbnail if selected
      if (thumbnailFile) {
        formData.append("ThumbnailImageUrl", thumbnailFile);
      }

      // Add selected categories
      if (values.categories) {
        // Handle if it's an array or single value
        if (Array.isArray(values.categories)) {
          values.categories.forEach((cat: string | number) => {
            formData.append("Categories", cat.toString());
          });
        } else {
          formData.append("Categories", values.categories.toString());
        }
      }

      const result = await blogApi.createBlogPost(formData);

      if (result.success) {
        message.success("Blog post created successfully");
        setIsModalOpen(false);
        form.resetFields();
        loadData(); // Reload data to show the new post
      } else {
        message.error(result.message || "Failed to create blog post");
      }
    } catch (error) {
      message.error("Failed to save blog post");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // File upload handlers
  const handleThumbnailChange = (info: any) => {
    const fileList = info.fileList;
    setThumbnailFile(info.file); // chính xác
    setFileList(fileList);
  };

  const handleAvatarChange = (info: any) => {
    setAvatarFile(info.file); // chính xác
  };

  const validateImage = (file: File) => {
    const isImage = file.type.startsWith("image/");
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isImage) message.error("Only image files are allowed");
    if (!isLt2M) message.error("Image must be smaller than 2MB");
    return isImage && isLt2M ? false : Upload.LIST_IGNORE;
  };

  const columns: ColumnsType<BlogPost> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "25%",
      render: (title: string, record: BlogPost) => (
        <div>
          <div className="font-medium">{title}</div>
        </div>
      ),
    },
    {
      title: "Summary",
      dataIndex: "summary",
      key: "summary",
      width: "25%",
      render: (summary: string) => (
        <div className="truncate max-w-xs">{summary}</div>
      ),
    },
    {
      title: "Author",
      key: "author",
      width: "20%",
      render: (_, record: BlogPost) => (
        <div className="flex items-center">
          {record.avatar && (
            <img
              src={record.avatar}
              alt={record.authorName}
              className="w-8 h-8 rounded-full mr-2"
            />
          )}
          <div>
            <div className="font-medium">{record.authorName}</div>
            <div className="text-xs text-gray-500">{record.position}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Categories",
      dataIndex: "categories",
      key: "categories",
      width: "20%",
      render: (categories: string[]) => (
        <div>
          {categories &&
            categories.map((category) => (
              <Tag key={category} className="mb-1">
                {category}
              </Tag>
            ))}
        </div>
      ),
    },
    {
      title: "Published Date",
      dataIndex: "publishedDate",
      key: "publishedDate",
      width: "12%",
      sorter: (a, b) => {
        const dateA = a.publishedDate ? new Date(a.publishedDate).getTime() : 0;
        const dateB = b.publishedDate ? new Date(b.publishedDate).getTime() : 0;
        return dateA - dateB;
      },
      render: (date: string) => {
        return date ? new Date(date).toLocaleDateString() : "-";
      },
    },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
          <p className="text-gray-600">Manage your blog posts and content</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          New Post
        </Button>
      </div>

      <Card className="p-6">
        <Table
          columns={columns}
          dataSource={posts}
          rowKey="blogPostId"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} posts`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={editingPost ? "Edit Blog Post" : "Create New Blog Post"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={900}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-4"
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Please enter the title" }]}
          >
            <Input placeholder="Enter blog post title" />
          </Form.Item>

          <Form.Item
            label="Summary"
            name="summary"
            rules={[{ required: true, message: "Please enter a summary" }]}
          >
            <TextArea
              rows={3}
              placeholder="Brief summary of the blog post"
              showCount
              maxLength={200}
            />
          </Form.Item>

          <Form.Item label="Thumbnail Image">
            <Upload
              accept="image/*"
              listType="picture-card"
              fileList={fileList}
              onChange={handleThumbnailChange}
              beforeUpload={validateImage}
              maxCount={1}
            >
              {fileList.length === 0 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item
            label="Content"
            name="content"
            rules={[{ required: true, message: "Please enter the content" }]}
          >
            <TextArea
              rows={12}
              placeholder="Write your blog post content here..."
              showCount
            />
          </Form.Item>

          <Form.Item
            label="Categories"
            name="categories"
            rules={[
              {
                required: true,
                message: "Please select at least one category",
              },
            ]}
          >
            <Select
              mode="multiple"
              placeholder="Select categories"
              optionFilterProp="children"
            >
              {categories.map((category) => (
                <Option key={category.blogCategoryId} value={category.name}>
                  {category.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Author Information */}
          <div className="border-t pt-4 mt-4">
            <h4 className="text-lg font-medium mb-3">Author Information</h4>

            <Form.Item>
              <Radio.Group
                value={useExistingAuthor}
                onChange={(e) => setUseExistingAuthor(e.target.value)}
              >
                <Radio value={true}>Use Existing Author</Radio>
                <Radio value={false}>Create New Author</Radio>
              </Radio.Group>
            </Form.Item>

            {useExistingAuthor ? (
              <Form.Item
                label="Select Author"
                name="authorId"
                rules={[
                  {
                    required: useExistingAuthor,
                    message: "Please select an author",
                  },
                ]}
              >
                <Select placeholder="Select an author">
                  {authors.map((author) => (
                    <Option key={author.authorId} value={author.authorId}>
                      {author.fullName} - {author.position}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            ) : (
              <>
                <Form.Item
                  label="Author Name"
                  name="authorName"
                  rules={[
                    {
                      required: !useExistingAuthor,
                      message: "Please enter author name",
                    },
                  ]}
                >
                  <Input placeholder="Enter author name" />
                </Form.Item>

                <Form.Item
                  label="Author Position"
                  name="position"
                  rules={[
                    {
                      required: !useExistingAuthor,
                      message: "Please enter author position",
                    },
                  ]}
                >
                  <Input placeholder="Enter author position or title" />
                </Form.Item>

                <Form.Item label="Author Avatar">
                  <Upload
                    accept="image/*"
                    listType="picture-card"
                    beforeUpload={validateImage}
                    maxCount={1}
                    onChange={handleAvatarChange}
                  >
                    <div>
                      <UploadOutlined />
                      <div style={{ marginTop: 8 }}>Avatar</div>
                    </div>
                  </Upload>
                </Form.Item>
              </>
            )}
          </div>

          <div className="flex justify-end space-x-2 border-t pt-4 mt-4">
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              {editingPost ? "Update Post" : "Create Post"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
