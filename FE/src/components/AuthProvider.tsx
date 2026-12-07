"use client";

import { useAuthCheck } from "@/lib/auth-check";
import { useAuthStore } from "@/store/authStore";
import { usePathname } from "next/navigation";
import { Spin } from "antd";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isLoading } = useAuthStore();
  const pathname = usePathname();

  // Check auth status on mount
  useAuthCheck();

  // Don't show global loading on auth pages
  const isAuthPage = pathname?.startsWith("/auth");

  // Show loading spinner while checking auth (but not on auth pages)
  if (isLoading && !isAuthPage) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f5f5f5",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return <>{children}</>;
}
