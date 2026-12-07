"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authApi } from "@/api/auth/index";
import { cvApi } from "@/api/CV/index";
import { authDebug } from "@/lib/axios";

export default function DebugPage() {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runAuthTest = async () => {
    setIsLoading(true);
    setDebugInfo(null);

    const results = {
      timestamp: new Date().toISOString(),
      environment: {
        apiUrl: process.env.NEXT_PUBLIC_API_URL,
        nodeEnv: process.env.NODE_ENV,
        cookies: typeof document !== "undefined" ? document.cookie : "SSR",
        hostname:
          typeof window !== "undefined" ? window.location.hostname : "SSR",
      },
      tests: {} as any,
    };

    // Test 1: Auth status check
    try {
      console.log("🧪 Testing /Auth/profile...");
      const authResult = await authApi.checkAuth();
      results.tests.authCheck = {
        success: !!authResult,
        data: authResult,
        error: null,
      };
    } catch (error: any) {
      results.tests.authCheck = {
        success: false,
        data: null,
        error: {
          status: error.response?.status,
          message: error.message,
          data: error.response?.data,
        },
      };
    }

    // Test 2: CV API test
    try {
      console.log("🧪 Testing /Cv/user...");
      const cvResult = await cvApi.getAllCVs();
      results.tests.cvApi = {
        success: true,
        data: cvResult,
        error: null,
      };
    } catch (error: any) {
      results.tests.cvApi = {
        success: false,
        data: null,
        error: {
          status: error.response?.status,
          message: error.message,
          data: error.response?.data,
        },
      };
    }

    // Test 3: Debug utilities
    try {
      authDebug.logAuthState();
      const authDebugResult = await authDebug.testAuth();
      const cvDebugResult = await authDebug.testCvApi();

      results.tests.debugUtils = {
        authTest: authDebugResult,
        cvTest: cvDebugResult,
      };
    } catch (error: any) {
      results.tests.debugUtils = {
        error: error.message,
      };
    }

    setDebugInfo(results);
    setIsLoading(false);
  };

  const clearCookies = () => {
    if (typeof document !== "undefined") {
      // Clear all cookies for current domain
      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = eqPos > -1 ? c.substr(0, eqPos) : c;
        document.cookie =
          name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
      });
    }
    setDebugInfo(null);
    console.log("🧹 Cookies cleared");
  };

  return (
    <div className="container mx-auto p-8">
      <Card>
        <CardHeader>
          <CardTitle>Authentication Debug Tool</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={runAuthTest} disabled={isLoading}>
              {isLoading ? "Running Tests..." : "Run Authentication Tests"}
            </Button>
            <Button variant="outline" onClick={clearCookies}>
              Clear Cookies
            </Button>
          </div>

          {debugInfo && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Debug Results</h3>
              <pre className="bg-gray-100 p-4 rounded-lg text-xs overflow-auto">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
