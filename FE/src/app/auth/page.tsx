"use client";

import type React from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import GoogleLoginButton from "@/components/GoogleLoginButton";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/api/auth";
import { cn } from "@/lib/utils";
import { checkAndRedirectBasedOnRole } from "@/lib/auth-utils";
import toast from "react-hot-toast";

function AuthContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<"login" | "signup">(
    tabParam === "signup" ? "signup" : "login"
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSignupData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!loginData.email || !loginData.password) {
      toast.error("Please enter your email and password");
      return;
    }

    try {
      setIsLoading(true);

      const responsive = await authApi.login(
        loginData.email,
        loginData.password
      );

      if (responsive.isSentMail && responsive.isSentMail === true) {
        toast.success(
          "OTP has been sent to your email. Please check your inbox."
        );
        router.push(
          `/auth/otp-verification?email=${encodeURIComponent(loginData.email)}`
        );
        return;
      }

      const { user: currentUser } = useAuthStore.getState();

      if (currentUser) {
        toast.success("Đăng nhập thành công!");
        const redirect = searchParams.get("redirect");

        if (redirect) {
          router.push(redirect);
        } else {
          const targetDashboard = checkAndRedirectBasedOnRole(currentUser.role);
          router.push(targetDashboard || "/");
        }
      } else {
        console.error("❌ User not saved to store after login");
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setIsLoading(false);
    }
    // Note: Don't set isLoading to false in finally when navigation is successful
    // The loading state will be handled by the navigation or component unmount
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !signupData.firstName ||
      !signupData.lastName ||
      !signupData.email ||
      !signupData.password ||
      !signupData.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (
      signupData.password.length < 8 ||
      signupData.confirmPassword.length < 8
    ) {
      toast.error("Mật khẩu phải có ít nhất 8 ký tự");
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (!signupData.agreeToTerms) {
      toast.error("You must agree to the terms and conditions");
      return;
    }

    try {
      setIsLoading(true);

      // Call signup API - assuming you have a signup endpoint
      await authApi.signup({
        firstName: signupData.firstName,
        lastName: signupData.lastName,
        email: signupData.email,
        password: signupData.password,
      });

      toast.success("Account created successfully!");
      setActiveTab("login");
    } catch (error: any) {
      const message = error?.response?.data?.message || "An error occurred";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = (error: string) => {
    console.error("Google login error:", error);
  };

  return (
    <div className="min-h-screen bg-[#043873] relative overflow-hidden flex items-center justify-center">
      <div
        className="absolute inset-0 bg-no-repeat bg-cover bg-center"
        style={{
          backgroundImage: `url('/images/pricing.svg')`,
        }}
      ></div>
      {/* Auth Card */}
      <Card className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-0 overflow-hidden relative z-10">
        <CardContent className="p-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
                activeTab === "login"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("login")}
            >
              Login
            </button>
            <button
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
                activeTab === "signup"
                  ? "text-blue-600 border-b-2 border-blue-600 "
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("signup")}
            >
              Sign Up
            </button>
          </div>

          <div className="p-8">
            {activeTab === "login" ? (
              /* Login Form */
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div>
                  <Label
                    htmlFor="login-email"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Email
                  </Label>
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <Label
                    htmlFor="login-password"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Password
                  </Label>
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember-me"
                      name="rememberMe"
                      checked={loginData.rememberMe}
                      onCheckedChange={(checked) =>
                        setLoginData((prev) => ({
                          ...prev,
                          rememberMe: checked as boolean,
                        }))
                      }
                      className="mt-0 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 text-white"
                    />
                    <Label
                      htmlFor="remember-me"
                      className="text-sm text-gray-600"
                    >
                      Remember me
                    </Label>
                  </div>
                  <Link
                    href="#"
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className={cn(
                    "w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold text-xl transition-colors",
                    isLoading
                      ? "cursor-not-allowed opacity-80"
                      : "cursor-pointer"
                  )}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
                      <span className="text-base text-white">
                        Logging in...
                      </span>
                    </div>
                  ) : (
                    <span className="!text-white ">Login</span>
                  )}
                </button>

                <div className="relative mt-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">
                      Or continue with
                    </span>
                  </div>
                </div>

                <GoogleLoginButton
                  onError={handleGoogleError}
                  buttonText="Continue with Google"
                  showCustomButton={true}
                  className="mb-4"
                />
              </form>
            ) : (
              /* Sign Up Form */
              <form onSubmit={handleSignupSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="signup-firstname"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      First Name
                    </Label>
                    <Input
                      id="signup-firstname"
                      name="firstName"
                      type="text"
                      placeholder="Enter your first name"
                      value={signupData.firstName}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="signup-lastname"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Last Name
                    </Label>
                    <Input
                      id="signup-lastname"
                      name="lastName"
                      type="text"
                      placeholder="Enter your last name"
                      value={signupData.lastName}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="signup-email"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Email
                  </Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={signupData.email}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <Label
                    htmlFor="signup-password"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Password
                  </Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                  />
                </div>

                <div>
                  <Label
                    htmlFor="signup-confirm-password"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Confirm Password
                  </Label>
                  <Input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={signupData.confirmPassword}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    required
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="agree-terms"
                    name="agreeToTerms"
                    checked={signupData.agreeToTerms}
                    onCheckedChange={(checked) =>
                      setSignupData((prev) => ({
                        ...prev,
                        agreeToTerms: checked as boolean,
                      }))
                    }
                    className="mt-0 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 text-white"
                  />

                  <Label
                    htmlFor="agree-terms"
                    className="text-sm text-gray-600 leading-relaxed ml-2"
                  >
                    I agree to the{" "}
                    <Link
                      href="#"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="#"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Privacy Policy
                    </Link>
                  </Label>
                </div>

                <button
                  type="submit"
                  disabled={!signupData.agreeToTerms || isLoading}
                  className={`w-full py-3 rounded-lg font-bold text-xl text-white transition-colors ${
                    isLoading || !signupData.agreeToTerms
                      ? "bg-blue-300 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600"
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    <span className="!text-white">Sign Up</span>
                  )}
                </button>

                <div className="relative mt-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">
                      Or continue with
                    </span>
                  </div>
                </div>

                <GoogleLoginButton
                  onError={handleGoogleError}
                  buttonText="Sign up with Google"
                  showCustomButton={true}
                  className="mb-4"
                />
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading pricing...
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
