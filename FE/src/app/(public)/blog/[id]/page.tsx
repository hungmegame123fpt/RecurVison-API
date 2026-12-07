"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { blogApi, BlogPost } from "@/api/blog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Calendar, User } from "lucide-react";

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogPost = async () => {
      setLoading(true);
      try {
        const blogId = Number(params.id);
        if (isNaN(blogId)) {
          throw new Error("Invalid blog ID");
        }

        const data = await blogApi.getPost(blogId);
        setPost(data);
        setError(null);
      } catch (error) {
        console.error("Error fetching blog post:", error);
        setError("Không thể tải bài viết. Vui lòng thử lại sau.");
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPost();
  }, [params.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <section className="relative min-h-screen bg-[#043873] overflow-hidden">
      {/* Curved Background Pattern */}
      <div
        className="absolute inset-0 bg-no-repeat bg-cover bg-center"
        style={{
          backgroundImage: `url('/images/pricing.svg')`,
        }}
      ></div>

      <div className="container mx-auto px-4 pt-32 pb-20 relative">
        {/* Back Button */}
        <Button
          onClick={() => router.back()}
          variant="outline"
          className="mb-8 !text-white border-white/30 bg-white/10 hover:bg-white/20"
        >
          <ArrowLeft className="mr-2 h-4 w-4 " />
        </Button>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">Đang tải bài viết...</div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">{error}</div>
          </div>
        ) : post ? (
          <div className="max-w-4xl mx-auto">
            {/* Featured Image */}
            <div className="relative h-80 w-full rounded-2xl overflow-hidden mb-8">
              <Image
                src={post.thumbnailImageUrl || "/placeholder.svg"}
                alt={post.title}
                fill
                className="object-cover"
              />
            </div>

            <Card className="bg-white rounded-2xl shadow-2xl border-0 overflow-hidden p-8">
              {/* Post Header */}
              <div className="mb-8">
                {/* Categories */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.categories?.map((category, index) => (
                    <span
                      key={index}
                      className="px-4 py-1.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {category}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {post.title}
                </h1>

                {/* Meta Info */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-gray-600">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span className="text-sm">{post.authorName}</span>
                    <span className="text-xs ml-2 text-gray-500">
                      {post.position}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span className="text-sm">
                      {formatDate(post.publishedDate)}
                    </span>
                  </div>
                </div>
              </div>

              <CardContent className="p-0">
                {/* Author */}
                <div className="flex items-center mb-8 p-4 bg-gray-50 rounded-xl">
                  <Image
                    src={post.avatar || "/placeholder.svg"}
                    alt={post.authorName}
                    width={60}
                    height={60}
                    className="rounded-full mr-4"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {post.authorName}
                    </p>
                    <p className="text-sm text-gray-600">{post.position}</p>
                  </div>
                </div>

                {/* Summary */}
                <div className="mb-8 font-medium text-gray-700 italic border-l-4 border-blue-500 pl-4 py-2">
                  {post.summary}
                </div>

                {/* Content */}
                <div className="prose prose-blue max-w-none">
                  <p>{post.content}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex justify-center items-center py-20">
            <div className="text-white text-lg">Không tìm thấy bài viết</div>
          </div>
        )}
      </div>
    </section>
  );
}
