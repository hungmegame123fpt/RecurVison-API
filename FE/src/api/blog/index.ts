import { api } from "@/lib/axios";

export interface BlogPost {
  blogPostId: number;
  title: string;
  summary: string;
  content: string | null;
  thumbnailImageUrl: string;
  authorName: string;
  position: string;
  avatar: string;
  categories: string[];
  publishedDate: string;
  status?: "draft" | "published" | "archived"; // Added for compatibility with admin UI
  tags?: string[]; // Added for compatibility with admin UI
  views?: number;
  likes?: number;
  comments?: number;
  readingTime?: number;
}

export interface BlogAuthor {
  authorId: number;
  fullName: string;
  position: string;
  profileImageUrl: string;
  blogPosts?: any[];
}

export interface BlogCategory {
  blogCategoryId: number;
  name: string;
  blogPosts?: any[];
}

export interface BlogListResponse {
  success?: boolean;
  data?: BlogPost[];
  message?: string;
}

export interface BlogDetailResponse {
  success?: boolean;
  data?: BlogPost;
  message?: string;
}

export interface BlogStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  archivedPosts: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  avgReadingTime: number;
}

export interface CreateBlogPostData {
  title: string;
  content: string;
  summary: string;
  authorId?: number;
  authorName?: string;
  position?: string;
  categories: string[]; // Changed from number[] to string[]
  thumbnailImage?: File;
  avatarImage?: File;
}

export interface UpdateBlogPostData extends CreateBlogPostData {
  blogPostId: number;
}

export const blogApi = {
  // Get all blog posts (real API)
  getPosts: async (): Promise<BlogPost[]> => {
    try {
      const response = await api.raw.get("/Blog");
      return response.data;
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      throw error;
    }
  },

  // Get single blog post by ID (real API)
  getPost: async (id: number): Promise<BlogPost> => {
    try {
      const response = await api.raw.get(`/Blog/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching blog post:", error);
      throw error;
    }
  },

  // Get all blog authors
  getAuthors: async (): Promise<BlogAuthor[]> => {
    try {
      const response = await api.raw.get("/Blog/authors");
      return response.data;
    } catch (error) {
      console.error("Error fetching blog authors:", error);
      throw error;
    }
  },

  // Get all blog categories
  getCategories: async (): Promise<BlogCategory[]> => {
    try {
      const response = await api.raw.get("/Blog/categories");
      return response.data;
    } catch (error) {
      console.error("Error fetching blog categories:", error);
      throw error;
    }
  },

  // Create a new blog post
  createBlogPost: async (formData: FormData): Promise<any> => {
    try {
      const response = await api.raw.post("/Blog/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error creating blog post:", error);
      throw error;
    }
  },

  // Delete a blog post
  deleteBlogPost: async (id: number): Promise<any> => {
    try {
      const response = await api.raw.delete(`/Blog/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting blog post:", error);
      throw error;
    }
  },
};
