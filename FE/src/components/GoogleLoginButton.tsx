"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGoogleAuth, GoogleCredentialResponse } from "@/lib/google-auth";
import { api } from "@/lib/axios";
import { Button, message } from "antd";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface GoogleLoginButtonProps {
  onError?: (error: string) => void;
  buttonText?: string;
  disabled?: boolean;
  size?: "large" | "medium" | "small";
  theme?: "outline" | "filled_blue" | "filled_black";
  type?: "standard" | "icon";
  showCustomButton?: boolean;
  className?: string;
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  onError,
  buttonText = "Continue with Google",
  disabled = false,
  size = "large",
  theme = "outline",
  type = "standard",
  showCustomButton = false,
  className = "",
}) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const { initializeGoogleAuth, renderGoogleButton } = useGoogleAuth();

  const { login: loginToStore } = useAuthStore.getState();

  const router = useRouter();

  useEffect(() => {
    const setupGoogleAuth = async () => {
      if (disabled) return;

      try {
        const success = await initializeGoogleAuth(handleCredentialResponse);
        if (success) {
          setIsInitialized(true);

          // Render Google button if not using custom button
          if (!showCustomButton && buttonRef.current) {
            setTimeout(() => {
              renderGoogleButton("google-signin-button", {
                type,
                theme,
                size,
                text: "signin_with",
                shape: "rectangular",
                logo_alignment: "left",
                width: 250,
              });
            }, 100);
          }
        }
      } catch (error) {
        console.error("Failed to setup Google Auth:", error);
        onError?.("Failed to initialize Google authentication");
      }
    };

    setupGoogleAuth();
  }, [disabled, showCustomButton, type, theme, size]);

  const handleCredentialResponse = async (
    response: GoogleCredentialResponse
  ) => {
    setIsLoading(true);

    try {
      const authResponse = await api.post("/Auth/google", {
        idToken: response.credential,
      });

      // Extract user from response (no token needed - using HTTP-only cookies)
      const user = authResponse.data.data;

      loginToStore({
        id: user.userId || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email,
        avatar: user.profilePhotoPath,
        role: user.role || "user",
        emailVerified: user.emailVerified || true,
        createdAt: user.createdAt,
      });

      toast.success("Đăng nhập thành công!", {
        duration: 2000,
      });

      // Navigate immediately
      router.push("/user");
    } catch (error: any) {
      console.error("Google authentication failed:", error);
      const errorMessage =
        error.response?.data?.message || "Google authentication failed";
      message.error(errorMessage);
      onError?.(errorMessage);
      setIsLoading(false); // Only set to false on error
    }
    // Note: Don't set isLoading to false on success as we're navigating
  };

  const handleCustomButtonClick = () => {
    if (window.google && isInitialized) {
      window.google.accounts.id.prompt();
    }
  };

  if (showCustomButton) {
    return (
      <Button
        onClick={handleCustomButtonClick}
        disabled={disabled || isLoading || !isInitialized}
        className={`w-full flex items-center justify-center gap-2 ${className}`}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        ) : (
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 533.5 544.3"
          >
            <path
              fill="#4285F4"
              d="M533.5 278.4c0-17.4-1.6-34-4.6-50.2H272v95h146.9c-6.3 34-25.2 62.8-53.7 82v67h86.9c50.8-46.8 81.4-115.6 81.4-193.8z"
            />
            <path
              fill="#34A853"
              d="M272 544.3c72.6 0 133.6-24 178.1-65.2l-86.9-67c-24.1 16.2-55 25.7-91.2 25.7-70 0-129.3-47.2-150.5-110.5H31.1v69.5C75.4 486.7 167.5 544.3 272 544.3z"
            />
            <path
              fill="#FBBC05"
              d="M121.5 326.2c-10.4-30.6-10.4-63.6 0-94.2V162.5H31.1c-35.1 70.1-35.1 151.8 0 221.9l90.4-58.2z"
            />
            <path
              fill="#EA4335"
              d="M272 107.7c39.5-.6 77.5 13.9 106.3 40.7l79.2-79.2C417.2 24.3 345.6-1.3 272 0 167.5 0 75.4 57.6 31.1 162.5l90.4 69.5C142.7 154.9 202 107.7 272 107.7z"
            />
          </svg>
        )}
        {buttonText}
      </Button>
    );
  }

  return (
    <div className={className}>
      {!isInitialized ? (
        <div className="w-full h-12 bg-gray-100 animate-pulse rounded flex items-center justify-center">
          <span className="text-gray-500">Loading Google Sign-in...</span>
        </div>
      ) : (
        <div>
          <div
            id="google-signin-button"
            ref={buttonRef}
            className="w-full flex justify-center"
          />
          {isLoading && (
            <div className="mt-2 text-center">
              <span className="text-sm text-gray-500">Authenticating...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GoogleLoginButton;
