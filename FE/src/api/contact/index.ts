import axiosInstance from "@/lib/axios";

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SendContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  message: string;
}

export const contactApi = {
  // Get all contact messages
  getMessages: async (): Promise<ContactMessage[]> => {
    try {
      const response = await axiosInstance.get<ContactMessage[]>("/Contact/all");
      return response.data;
    } catch (error) {
      console.error("Error fetching contact messages:", error);
      throw error;
    }
  },

  // Send a new contact message
  sendMessage: async (data: SendContactRequest): Promise<ContactResponse> => {
    try {
      const response = await axiosInstance.post<ContactResponse>("/Contact/send", data);
      return response.data;
    } catch (error) {
      console.error("Error sending contact message:", error);
      throw error;
    }
  }
};
