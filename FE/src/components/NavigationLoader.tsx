"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PageLoading } from "@/components/ui/loading";

export function NavigationLoader() {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleComplete = () => {
      setIsLoading(false);
    };

    return () => {
      handleComplete();
    };
  }, [pathname]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-sm">
      <PageLoading text="Đang chuyển trang..." />
    </div>
  );
}
