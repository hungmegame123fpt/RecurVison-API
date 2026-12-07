"use client";

import { LogOut, User, Settings } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useIsAuthenticated } from "@/store/authStore";
import { authApi } from "@/api/auth";
import { useRouter } from "next/navigation";
import { message } from "antd";
import { DashboardOutlined } from "@ant-design/icons";
import Image from "next/image";

export default function Header() {
  const user = useUser();
  const isAuthenticated = useIsAuthenticated();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      message.success("Logged out successfully");
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      message.error("Failed to logout");
    }
  };

  const initials = user?.firstName
    ? user.firstName
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
    : user?.email
    ? user.email[0].toUpperCase()
    : "U";

  return (
    <header className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white/95 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg border border-white/20">
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 cusor-pointer">
              <div className="w-12 h-12 rounded-full flex items-center justify-center">
                <Image
                  src="/images/logo.png"
                  alt="Logo"
                  width={40}
                  height={40}
                />
              </div>
              <span className="text-lg font-bold text-[#4F9CF9]">
                RecruVision
              </span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              Home
            </Link>
            <Link
              href="/pricing"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              Pricing
            </Link>
            <Link
              href="/blog"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              Blog
            </Link>
            <Link
              href="/support"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              Support
            </Link>

            {/* Show different content based on authentication status */}
            {isAuthenticated && user ? (
              // Authenticated user - show avatar with dropdown
              <div className="flex items-center space-x-4">
                <Link href={user.role === "Admin" ? "/admin" : "/user"}>
                  Dashboard
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="relative h-8 w-8 rounded-full cursor-pointer"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={user.avatar}
                          alt={`${user.firstName} ${user.lastName}`}
                        />
                        <AvatarFallback className="bg-blue-600 text-white text-sm">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {`${user.firstName} ${user.lastName}`}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() =>
                        router.push(user.role === "Admin" ? "/admin" : "/user")
                      }
                      className="cursor-pointer"
                    >
                      <User className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push("/user/settings")}
                      className="cursor-pointer"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    {user.role === "Admin" && (
                      <DropdownMenuItem
                        onClick={() => router.push("/admin")}
                        className="cursor-pointer"
                      >
                        <DashboardOutlined className="mr-2 h-4 w-4" />
                        <span>Admin</span>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              // Not authenticated - show login/signup buttons
              <>
                <Link
                  href="/auth?tab=login"
                  className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                  Login
                </Link>
                <Button
                  asChild
                  className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 text-sm rounded-full"
                >
                  <Link href="/auth?tab=signup">Sign Up</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
