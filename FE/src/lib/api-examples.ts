// Example usage of the axios instance with pnpm and TypeScript
import { api } from "./axios";

// Type definitions for your API responses
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface CVData {
  id: string;
  filename: string;
  uploadDate: string;
  status: "pending" | "processed" | "failed";
  analysis?: any;
}

// Example API calls with proper TypeScript support
export const userApi = {
  // Get user profile
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>("/user/profile");
    return response.data.data;
  },

  // Update user profile
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    const response = await api.put<User>("/user/profile", userData);
    return response.data.data;
  },
};

export const cvApi = {
  // Get all CVs
  getAllCVs: async (): Promise<CVData[]> => {
    const response = await api.get<CVData[]>("/cvs");
    return response.data.data;
  },

  // Upload CV
  uploadCV: async (file: File): Promise<CVData> => {
    const formData = new FormData();
    formData.append("cv", file);

    const response = await api.upload<CVData>("/cvs/upload", formData);
    return response.data.data;
  },

  // Get CV analysis
  getAnalysis: async (cvId: string): Promise<any> => {
    const response = await api.get(`/cvs/${cvId}/analysis`);
    return response.data.data;
  },

  // Delete CV
  deleteCV: async (cvId: string): Promise<void> => {
    await api.delete(`/cvs/${cvId}`);
  },
};

// Error handling example
export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return "An unexpected error occurred";
};

// Usage in React components:
/*
import { cvApi, handleApiError } from '@/lib/api-examples';

const MyComponent = () => {
  const [cvs, setCvs] = useState<CVData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loadCVs = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await cvApi.getAllCVs();
      setCvs(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const uploadCV = async (file: File) => {
    try {
      setLoading(true);
      const newCV = await cvApi.uploadCV(file);
      setCvs(prev => [...prev, newCV]);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    // Your component JSX
  );
};
*/
