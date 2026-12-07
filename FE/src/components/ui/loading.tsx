import React from "react";
import { cn } from "@/lib/utils";

interface LoadingProps {
  className?: string;
  text?: string;
  size?: "sm" | "md" | "lg";
}

export function Loading({
  className,
  text = "Loading...",
  size = "md",
}: LoadingProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center space-y-3 page-loading-animation",
        className
      )}
    >
      <div
        className={cn(
          "loading-spinner rounded-full border-2 border-gray-200 border-t-blue-600",
          sizeClasses[size]
        )}
      ></div>
      {text && <p className="text-gray-600 text-sm font-medium">{text}</p>}
    </div>
  );
}

export function PageLoading({ text = "Loading page..." }: { text?: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <Loading size="lg" text={text} />
      </div>
    </div>
  );
}
