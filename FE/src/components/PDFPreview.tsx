"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

interface PDFPreviewProps {
  pdfUrl?: string;
}

export default function PDFPreview({ pdfUrl }: PDFPreviewProps) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          CV Preview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border-2 border-dashed border-gray-300 rounded-lg text-center">
          {!pdfUrl && (
            <>
              <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                PDF Preview
              </h3>
              <p className="text-gray-500 mb-4">No PDF file available</p>
            </>
          )}
          {pdfUrl && (
            <div className="w-full flex flex-col items-center">
              <div
                style={{
                  width: "100%",
                  height: "842px",
                }}
                className="rounded-lg border shadow overflow-hidden"
              >
                <iframe
                  src={pdfUrl}
                  title="CV Preview"
                  width="100%"
                  height="100%"
                  className="w-full h-full"
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
