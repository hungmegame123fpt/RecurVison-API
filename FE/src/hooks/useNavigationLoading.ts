"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export function useNavigationLoading() {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Đang tải...");
  const router = useRouter();
  const pathname = usePathname();

  const navigateWithLoading = (url: string, text?: string) => {
    setLoadingText(text || "Đang chuyển trang...");
    setIsLoading(true);

    // Add a small delay to show loading state
    setTimeout(() => {
      router.push(url);
    }, 300);
  };

  useEffect(() => {
    // Hide loading when route changes
    setIsLoading(false);
  }, [pathname]);

  return {
    isLoading,
    loadingText,
    navigateWithLoading,
    setIsLoading,
    setLoadingText,
  };
}

export function usePageLoading(delay: number = 800) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return isLoading;
}
