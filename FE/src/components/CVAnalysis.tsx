"use client";

import type React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { formatMatch } from "@/lib/utils";

function CircularProgress({
  value,
  size = 120,
}: {
  value: number;
  size?: number;
}) {
  const radius = (size - 8) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className="text-blue-600 transition-all duration-300 ease-in-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{value}%</div>
          <div className="text-xs text-gray-500">Overall Score</div>
        </div>
      </div>
    </div>
  );
}

interface CVAnalysisProps {
  formatted: any;
}

export default function CVAnalysis({ formatted }: CVAnalysisProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl lg:text-2xl font-bold">
          <AlertCircle className="h-6 w-6 " />
          Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Score Circle */}
        <div className="flex justify-center mb-8">
          <CircularProgress value={formatted.alignmentScore} />
        </div>

        {/* Analysis Sections */}
        <div className="space-y-6">
          {/* Key Matches */}
          <div className="border border-[#FED7AA] rounded-lg p-4">
            <h3 className="text-lg font-semibold text-green-700 mb-3 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Key Matches
            </h3>
            <div className="space-y-2">
              {formatted.jdAlignment.matches.map(
                (match: any, index: number) => {
                  const { label, content } = formatMatch(match);
                  return (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm p-3 bg-green-50 rounded-lg"
                    >
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>
                        {label && <strong>{label}</strong>} {content}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Missing Elements */}
          <div className="border border-[#FED7AA] rounded-lg p-4">
            <h3 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
              <XCircle className="h-5 w-5" />
              Missing Elements
            </h3>
            <div className="space-y-2">
              {formatted.jdAlignment.missingElements.map(
                (missing: any, index: number) => {
                  const { label, content } = formatMatch(missing);
                  return (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm p-3 bg-red-50 rounded-lg"
                    >
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span>
                        {label && <strong>{label}</strong>} {content}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Suggestions for Improvement */}
          <div className="border border-[#FED7AA] rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-700 mb-3 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Suggestions for Improvement
            </h3>
            <div className="space-y-2">
              {formatted.jdAlignment.suggestions.map(
                (suggestion: any, index: number) => {
                  const { label, content } = formatMatch(suggestion);
                  return (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm p-3 bg-blue-50 rounded-lg"
                    >
                      <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>
                        {label && <strong>{label}</strong>} {content}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
