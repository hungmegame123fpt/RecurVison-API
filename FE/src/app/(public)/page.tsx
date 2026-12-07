import { Features } from "@/components/Features";
import { FeedbackDisplay } from "@/components/FeedbackDisplay";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Users, GraduationCap } from "lucide-react";
import Image from "next/image";
import HeroTextContent from "@/components/HeroTextContent";

export default function RecruVisionLanding() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-[#043873] overflow-hidden">
        <div
          className="absolute inset-0 bg-no-repeat bg-cover bg-center"
          style={{
            backgroundImage: `url('/images/gird.svg')`,
          }}
        ></div>

        <div className="container mx-auto px-4 pt-32 pb-20 relative min-h-screen flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
            {/* Text Content */}
            <HeroTextContent />

            {/* Replace with static image */}
            <div className="relative z-10">
              <Image
                src="/images/hero.svg"
                alt="CV Illustration"
                className="w-fulhl max-w-xl mx-auto drop-shadow-xl rounded-xl"
                width={600}
                height={400}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose RecruVision */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose RecruVision
            </h2>
            <p className="text-xl text-gray-600">
              Boost your career prospects with our AI-powered platform for
              students and new graduates
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Brain className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Smart CV Optimizer
                </h3>
                <p className="text-gray-600">
                  Get AI-powered suggestions to improve your CV instantly.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Interview Practice
                </h3>
                <p className="text-gray-600">
                  Practice with AI interviewers and get real-time feedback.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <GraduationCap className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Student Friendly
                </h3>
                <p className="text-gray-600">
                  Affordable plans designed for students and new graduates.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Powerful Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need for modern applications
            </p>
          </div>

          <Features showCareerGoal={false} maxWidth="max-w-7xl" />
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What Our Clients Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied candidates
            </p>
          </div>

          <FeedbackDisplay isTestimonialSection={true} />
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-[#043873] py-20 overflow-hidden">
        <div className="absolute inset-0">
          {/* Overlay màu nền */}
          <div className="absolute inset-0 z-0" />

          {/* Hình ảnh trang trí chiếm 1/2 chiều ngang bên trái */}
          <div className="absolute inset-y-0 left-0 w-1/2 z-0 opacity-30 pointer-events-none">
            <Image
              src="/images/cta.svg"
              alt="Decoration"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>

        <div className="container mx-auto px-4 text-center relative">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Application?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of students already applying smarter with RecruVision
          </p>
          <Button
            size="lg"
            className="bg-white text-blue-900 hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
          >
            Sign Up Now
          </Button>
        </div>
      </section>
    </div>
  );
}
