"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { Loader2, FileText, BarChart3 } from "lucide-react";
import { formatCVData } from "@/lib/formatCV";
import CVDetails from "@/components/CVDetails";
import CVAnalysis from "@/components/CVAnalysis";
import PDFPreview from "@/components/PDFPreview";
import { useParams } from "next/navigation";
import { AnalysisCV } from "@/api/analysic-cv";

export default function CVAnalysisPage() {
  const { id } = useParams();

  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"extraction" | "analysis">(
    "extraction"
  );

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await AnalysisCV.getAnalysisCVById(id as string);
        if (res) {
          setData(res);
        } else {
          console.error("No data found for the given CV ID");
        }
      } catch (error) {
        console.error("Failed to fetch CV analysis data:", error);
      }
    };

    fetchData();
  }, [id]);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const formatted = formatCVData(data);

  return (
    <div className="p-6">
      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab("extraction")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "extraction"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Details Extraction
              </div>
            </button>
            <button
              onClick={() => setActiveTab("analysis")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "analysis"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Analysis
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "extraction" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side - CV Details */}
          <div className="lg:col-span-1">
            <CVDetails formatted={formatted} />
          </div>

          {/* Right Side - PDF Preview */}
          <div className="lg:col-span-1">
            <PDFPreview pdfUrl={formatted.cvUrl} />
          </div>
        </div>
      )}

      {activeTab === "analysis" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side - CV Details (smaller version for reference) */}
          <div className="lg:col-span-1">
            <CVDetails formatted={formatted} />
          </div>

          {/* Right Side - Analysis */}
          <div className="lg:col-span-1">
            <CVAnalysis formatted={formatted} />
          </div>
        </div>
      )}
    </div>
  );
}
