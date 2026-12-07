"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { feedbackApi, Feedback } from "@/api/feedback";
import { getColorClass, getInitials } from "@/lib/profile-utils";
import { toast } from "sonner";
import { useIsAuthenticated } from "@/store/authStore";

interface FeedbackDisplayProps {
  testimonials?: Feedback[];
  isTestimonialSection?: boolean;
}

export const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({
  testimonials,
  isTestimonialSection = false,
}) => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(testimonials || []);
  const [loading, setLoading] = useState(!testimonials);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (!testimonials) {
      loadTopFeedbacks();
    }
  }, [testimonials]);

  const loadTopFeedbacks = async () => {
    try {
      setLoading(true);
      const topFeedbacks = await feedbackApi.getTopRatedFeedbacks(3);
      setFeedbacks(topFeedbacks);
    } catch (error) {
      console.error("Failed to load feedbacks:", error);
      // If we fail to load, show some default testimonials
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Please enter your feedback");
      return;
    }

    try {
      setSubmitting(true);
      await feedbackApi.submitFeedback({ content, rating });
      toast.success("Thank you for your feedback!");
      setContent("");
      setRating(5);
      setOpen(false);

      // Reload top feedbacks to show the latest
      loadTopFeedbacks();
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      toast.error("Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Note: We now use the imported utility functions getInitials and getColorClass

  if (loading) {
    return (
      <div className="grid md:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="p-8 border-0 shadow-lg animate-pulse">
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full mr-4"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-32"></div>
                </div>
              </div>
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-4 mr-1 bg-gray-200 rounded"
                  ></div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={isTestimonialSection ? "" : "container mx-auto px-4"}>
      {isTestimonialSection && isAuthenticated && (
        <div className="flex justify-center mb-8">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-500 hover:bg-blue-600 !text-white cursor-pointer">
                Give Feedback
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Your Feedback</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                <div className="space-y-2">
                  <Label>Rating</Label>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            rating >= star
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feedback">Feedback</Label>
                  <Textarea
                    id="feedback"
                    placeholder="Tell us what you think..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    className="bg-blue-500 hover:bg-blue-600 !text-white cursor-pointer"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Submit Feedback"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        {feedbacks.length > 0 ? (
          feedbacks.map((feedback, index) => (
            <Card key={index} className="p-8 border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div
                    className={`w-12 h-12 ${getColorClass(
                      feedback.userEmail
                    )} rounded-full flex items-center justify-center mr-4`}
                  >
                    <span className="text-white font-bold">
                      {getInitials(feedback.userEmail)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">
                      {feedback.userEmail.split("@")[0]}
                    </h4>
                    <span className="text-gray-600 text-sm">
                      {new Date(feedback.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < feedback.rating
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600">{`"${feedback.content}"`}</p>
              </CardContent>
            </Card>
          ))
        ) : isTestimonialSection ? (
          // Fallback to static testimonials if no feedbacks are available
          <>
            <Card className="p-8 border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-bold">SJ</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Sarah Johnson</h4>
                    <p className="text-gray-600 text-sm">Software Engineer</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-gray-600">
                  {`"RecruVision helped me land my dream job at a top-tech
                  company. The feedback was incredibly detailed and actionable."`}
                </p>
              </CardContent>
            </Card>

            <Card className="p-8 border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-bold">MT</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Mark Thompson</h4>
                    <p className="text-gray-600 text-sm">Marketing Manager</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-gray-600">
                  {`"The interview practice feature is amazing. I felt so much
                  more confident in my interviews. I'd definitely recommend it
                  to anyone looking to improve their interview skills."`}
                </p>
              </CardContent>
            </Card>

            <Card className="p-8 border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-bold">LC</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Lisa Chen</h4>
                    <p className="text-gray-600 text-sm">Recent Graduate</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-gray-600">
                  {`"As a recent graduate, I was struggling to understand exactly
                  what recruiters were looking for. I received multiple
                  interview invitations within just a few weeks of using
                  RecruVision."`}
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="col-span-3 flex items-center justify-center py-12">
            <p className="text-gray-500">No feedback available yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
