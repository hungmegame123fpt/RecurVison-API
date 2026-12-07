"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function HeroTextContent() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="text-white">
      <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
        Boost Your CV Today
      </h1>
      <p className="text-xl text-blue-100 mb-8 leading-relaxed">
        Empowering Careers with AI – Smarter Applications, Stronger Interviews.
      </p>
      <Button
        size="lg"
        className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-lg cursor-pointer"
        onClick={() => {
          if (!isAuthenticated) {
            router.push("/auth");
          } else {
            router.push("/user");
          }
        }}
      >
        Get Started
      </Button>
    </div>
  );
}
