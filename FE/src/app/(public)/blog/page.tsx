"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { blogApi, BlogPost } from "@/api/blog";

export default function BlogPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const postsPerPage = 6;
  const router = useRouter();

  // Fetch blog posts from API
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const data = await blogApi.getPosts();
        setPosts(data);
      } catch (error) {
        console.error("Error fetching blog posts:", error);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Extract all unique categories from posts
  const allCategories = Array.from(
    new Set(posts.flatMap((post) => post.categories || []))
  );

  const filters = ["All", ...allCategories];
  const filteredPosts = posts.filter((post) => {
    const matchesFilter =
      activeFilter === "All" ||
      (post.categories && post.categories.includes(activeFilter));
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ??
        false);
    return matchesFilter && matchesSearch;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const endIndex = startIndex + postsPerPage;
  const currentPosts = filteredPosts.slice(startIndex, endIndex);

  // Reset to page 1 when filter or search changes
  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Hard Skills":
        return "bg-blue-100 text-blue-800";
      case "Tech Jobs":
        return "bg-green-100 text-green-800";
      case "Recruitment":
        return "bg-purple-100 text-purple-800";
      case "Industry News":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 3;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 2) {
        pages.push(1, 2, 3);
      } else if (currentPage >= totalPages - 1) {
        pages.push(totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(currentPage - 1, currentPage, currentPage + 1);
      }
    }

    return pages;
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
        {/* Header Text */}
        <div className="mb-16">
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
            Blog & Resources
          </h1>
          <p className="text-xl text-blue-100">
            Latest insights, tips, and trends in recruitment technology
          </p>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex flex-wrap gap-3">
            {filters.map((filter) => (
              <Button
                key={filter}
                variant={activeFilter === filter ? "default" : "secondary"}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  activeFilter === filter
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => handleFilterChange(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 pr-4 py-2 w-80 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Blog Posts Grid - Only show current page posts */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12 min-h-[400px]">
          {loading ? (
            <div className="lg:col-span-3 flex justify-center items-center py-20">
              <div className="text-white text-lg">Loading blog posts...</div>
            </div>
          ) : (
            currentPosts.map((post) => (
              <Card
                key={post.blogPostId}
                className="bg-white rounded-2xl shadow-2xl border-0 overflow-hidden hover:shadow-3xl transition-shadow cursor-pointer"
                onClick={() => router.push(`/blog/${post.blogPostId}`)}
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={post.thumbnailImageUrl || "/placeholder.svg"}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(
                        post.categories?.[0] || ""
                      )}`}
                    >
                      {post.categories?.[0] || "Other"}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {new Date(post.publishedDate).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 line-clamp-3">
                    {post.summary}
                  </p>

                  <div className="flex items-center">
                    <Image
                      src={post.avatar || "/placeholder.svg"}
                      alt={post.authorName}
                      width={60}
                      height={60}
                      className="rounded-full mr-3 w-10 h-10"
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {post.authorName}
                      </p>
                      <p className="text-xs text-gray-500">{post.position}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Show message if no posts found */}
        {currentPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white text-lg">
              No articles found matching your criteria.
            </p>
          </div>
        )}

        {/* Pagination - Only show if there are posts and more than 1 page */}
        {filteredPosts.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2">
            <Button
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 disabled:opacity-50"
              onClick={handlePrevious}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>

            {getPageNumbers().map((pageNum) => (
              <Button
                key={pageNum}
                className={`w-10 h-10 rounded-lg ${
                  currentPage === pageNum
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                }`}
                onClick={() => handlePageChange(pageNum)}
              >
                {pageNum}
              </Button>
            ))}

            <Button
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 disabled:opacity-50"
              onClick={handleNext}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {/* Show current page info */}
        {filteredPosts.length > 0 && (
          <div className="text-center mt-6">
            <p className="text-blue-100 text-sm">
              Showing {startIndex + 1}-
              {Math.min(endIndex, filteredPosts.length)} of{" "}
              {filteredPosts.length} articles
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
