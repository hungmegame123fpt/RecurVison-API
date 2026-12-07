/**
 * Mock Google Authentication for Frontend Testing
 * Sử dụng file này để test Google Login khi chưa có Backend API
 */

export interface MockUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  created_at: string;
}

export interface MockAuthResponse {
  success: boolean;
  data: {
    token: string;
    user: MockUser;
  };
  message?: string;
}

/**
 * Mock Google authentication response
 * Simulate việc Backend verify Google token và trả về JWT
 */
export const mockGoogleAuth = async (): Promise<MockAuthResponse> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Mock successful response
  return {
    success: true,
    data: {
      token: "mock_jwt_token_" + Date.now(),
      user: {
        id: "user_" + Math.random().toString(36).substr(2, 9),
        name: "John Doe",
        email: "john.doe@gmail.com",
        picture: "https://lh3.googleusercontent.com/a/default-user",
        created_at: new Date().toISOString(),
      },
    },
    message: "Authentication successful",
  };
};

/**
 * Mock regular login (email/password)
 */
export const mockEmailLogin = async (
  email: string,
  password: string
): Promise<MockAuthResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Simple validation
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  if (password === "wrongpassword") {
    throw new Error("Invalid credentials");
  }

  return {
    success: true,
    data: {
      token: "mock_jwt_token_" + Date.now(),
      user: {
        id: "user_email_" + Math.random().toString(36).substr(2, 9),
        name: email.split("@")[0],
        email: email,
        created_at: new Date().toISOString(),
      },
    },
    message: "Login successful",
  };
};

/**
 * Mock user profile fetch
 */
export const mockGetProfile = async (): Promise<MockUser> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    id: "current_user_123",
    name: "Current User",
    email: "current@gmail.com",
    picture: "https://lh3.googleusercontent.com/a/default-user",
    created_at: "2025-01-01T00:00:00Z",
  };
};

/**
 * Usage trong GoogleLoginButton:
 *
 * // Thay thế API call trong handleCredentialResponse:
 * const authResponse = await mockGoogleAuth(response.credential);
 *
 * // Hoặc trong login form:
 * const authResponse = await mockEmailLogin(email, password);
 */

/**
 * Backend API format expected:
 *
 * POST /auth/google
 * Request: {
 *   credential: string,  // Google JWT token
 *   userInfo?: GoogleUser // Optional parsed user info
 * }
 *
 * Response: {
 *   success: boolean,
 *   data: {
 *     token: string,     // Your JWT token
 *     user: {
 *       id: string,
 *       name: string,
 *       email: string,
 *       picture?: string,
 *       created_at: string
 *     }
 *   },
 *   message?: string
 * }
 *
 * POST /auth/login
 * Request: { email: string, password: string }
 * Response: Same as above
 *
 * GET /user/profile (with Authorization: Bearer <token>)
 * Response: { success: boolean, data: User }
 */
