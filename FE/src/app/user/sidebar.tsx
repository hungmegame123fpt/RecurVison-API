"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  Menu,
} from "lucide-react";
import { LineChartOutlined } from "@ant-design/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
  isOpen: boolean;
  onToggle: () => void;
}

const navigationItems = [
  { id: "home", title: "Home", icon: Home, href: "/user" },
  { id: "cvs", title: "CV Management", icon: FileText, href: "/user/cvs" },
  {
    id: "cv-analysis",
    title: "CV Analysis",
    icon: BarChart3,
    href: "/user/cv-analysis",
  },
  {
    id: "interview-practice",
    title: "Interview Practice",
    icon: MessageSquare,
    href: "/user/interview-practice",
  },
  {
    id: "matching",
    title: "Job Matching",
    icon: LineChartOutlined,
    href: "/user/matching",
  },
];

export function Sidebar({ className, isOpen, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "transition-all duration-300 overflow-hidden bg-white h-full flex flex-col",
        isOpen ? "w-64" : "w-16",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center h-14 px-2 ">
        {isOpen ? (
          <>
            <div className="flex items-center gap-2 flex-1">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">RV</span>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                RecruVision
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="h-8 w-8 p-0 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <div className="w-full flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="h-8 w-8 p-0 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 p-2 overflow-auto">
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/user" && pathname.startsWith(item.href));

            return (
              <Link key={item.id} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 h-10 px-3 text-sm font-medium rounded-md cursor-pointer transition-colors",
                    isActive
                      ? "text-blue-600"
                      : "text-gray-700 hover:text-blue-600"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {isOpen && <span>{item.title}</span>}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-gray-200">
        <Link href="/user/settings">
          <div
            className={cn(
              "flex items-center gap-3 h-10 px-3 text-sm font-medium rounded-md cursor-pointer transition-colors",
              pathname === "/user/settings"
                ? "text-blue-600"
                : "text-gray-700 hover:text-blue-600"
            )}
          >
            <Settings className="h-5 w-5 flex-shrink-0" />
            {isOpen && <span>Account Settings</span>}
          </div>
        </Link>
      </div>
    </div>
  );
}
