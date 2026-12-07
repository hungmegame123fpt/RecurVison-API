"use client";

import React, { useEffect, useState } from "react";
import { SidebarAdmin } from "./sidebar";
import { HeaderAdmin } from "./header";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

interface UserLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: UserLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    const store = localStorage.getItem("auth-storage");
    const storedState = JSON.parse(store || "{}").state; // Truy cập trường state
    const storedUser = storedState?.user; // Truy cập user từ state
    if (!storedUser || storedUser.role !== "Admin") {
      router.push("/");
    }
  }, []);

  if (!user || user.role !== "Admin") {
    return null;
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <SidebarAdmin
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <HeaderAdmin />
        <main className="flex-1 overflow-auto bg-gray-50 rounded-t-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
