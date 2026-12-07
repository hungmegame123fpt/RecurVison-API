"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Area,
  AreaChart,
  Pie,
  PieChart,
  Cell,
} from "recharts";
import {
  FileText,
  Video,
  Users,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  ThumbsUp,
  Download,
  Coins,
} from "lucide-react";
import {
  adminStatisticsApi,
  CVFieldsTotal,
  PackagePurchase,
  ScoreDistribution,
  MonthlyJobHighlights,
} from "@/api/admin/statistics";
import * as XLSX from "xlsx";

export default function AdminDashboard() {
  const [exportLoading, setExportLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [totalCVs, setTotalCVs] = useState(0);
  const [cvFieldsData, setCvFieldsData] = useState<CVFieldsTotal>({
    skills: 0,
    projects: 0,
    educations: 0,
    certifications: 0,
  });
  const [jobHighlights, setJobHighlights] = useState<MonthlyJobHighlights>({
    mostRecommendedJob: "",
    mostPopularJob: "",
  });
  const [jobHighlightsLoading, setJobHighlightsLoading] = useState(false);
  const [packageData, setPackageData] = useState<PackagePurchase[]>([]);
  const [packageViewMode, setPackageViewMode] = useState<
    "daily" | "weekly" | "monthly"
  >("daily");
  const [loading, setLoading] = useState(false);
  const [packageLoading, setPackageLoading] = useState(false);

  // Premium conversion state
  const [conversionData, setConversionData] = useState<any[]>([]);
  const [conversionLoading, setConversionLoading] = useState(false);

  // CV Analysis state
  const [cvAnalysisData, setCvAnalysisData] = useState<any[]>([]);
  const [cvAnalysisRange, setCvAnalysisRange] = useState<
    "daily" | "weekly" | "monthly"
  >("daily");
  const [cvAnalysisLoading, setCvAnalysisLoading] = useState(false);

  // Overview statistics state
  const [overviewData, setOverviewData] = useState({
    newCVs: { value: 0, change: 0, trend: "up" as "up" | "down" },
    virtualInterviews: { value: 0, change: 0, trend: "up" as "up" | "down" },
    newUsers: { value: 0, change: 0, trend: "up" as "up" | "down" },
  });
  const [overviewLoading, setOverviewLoading] = useState(false);

  // Interview sessions state
  const [interviewSessionsData, setInterviewSessionsData] = useState<any[]>([]);
  const [interviewSessionsRange, setInterviewSessionsRange] = useState<
    "daily" | "weekly" | "monthly"
  >("daily");
  const [interviewSessionsLoading, setInterviewSessionsLoading] =
    useState(false);

  // User scores state
  const [userScoresData, setUserScoresData] = useState<any[]>([]);
  const [userScoresLoading, setUserScoresLoading] = useState(false);

  // Total interviews state
  const [totalInterviews, setTotalInterviews] = useState(0);
  const [totalInterviewsLoading, setTotalInterviewsLoading] = useState(false);

  // Completed interviews today state
  const [completedInterviewsToday, setCompletedInterviewsToday] = useState({
    today: 0,
    yesterday: 0,
    percentageChange: 0,
  });
  const [completedInterviewsLoading, setCompletedInterviewsLoading] =
    useState(false);

  // Total revenue state
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalRevenueLoading, setTotalRevenueLoading] = useState(false);

  // Load premium conversion data
  const loadConversionData = async () => {
    setConversionLoading(true);
    try {
      const response = await adminStatisticsApi.getPremiumConversionRate();

      // Transform API data to match chart format
      const colors = ["#10b981", "#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6"];
      const transformedData = response.breakdown.map((item, index) => ({
        name: item.planName,
        value: item.percentage,
        fill: colors[index % colors.length],
      }));

      setConversionData(transformedData);
    } catch (error) {
      console.error("Error loading conversion data:", error);
      // Set fallback data for testing
      const fallbackData = [
        { name: "None", value: 60, fill: "#10b981" },
        { name: "Starter Plan", value: 35, fill: "#ef4444" },
        { name: "Monthly Plan", value: 5, fill: "#f59e0b" },
      ];
      setConversionData(fallbackData);
    } finally {
      setConversionLoading(false);
    }
  };

  // Load user scores data
  const loadUserScoresData = async () => {
    setUserScoresLoading(true);
    try {
      const response = await adminStatisticsApi.getScoreDistribution();

      // Transform API data to match chart format
      const transformedData = response.map((item: ScoreDistribution) => ({
        score: item.range,
        count: item.count,
      }));

      setUserScoresData(transformedData);
    } catch (error) {
      console.error("Error loading user scores data:", error);
      // Set fallback data for testing
      const fallbackData = [
        { score: "0.0-0.5", count: 1 },
        { score: "0.5-1.0", count: 0 },
        { score: "1.0-1.5", count: 1 },
        { score: "1.5-2.0", count: 0 },
        { score: "2.0-2.5", count: 0 },
        { score: "2.5-3.0", count: 0 },
        { score: "3.0-3.5", count: 0 },
        { score: "3.5-4.0", count: 0 },
        { score: "4.0-4.5", count: 0 },
        { score: "4.5-5.0", count: 0 },
      ];
      setUserScoresData(fallbackData);
    } finally {
      setUserScoresLoading(false);
    }
  };

  // Load total interviews data
  const loadTotalInterviews = async () => {
    setTotalInterviewsLoading(true);
    try {
      const total = await adminStatisticsApi.getTotalInterviews();
      setTotalInterviews(total);
    } catch (error) {
      console.error("Error loading total interviews:", error);
    } finally {
      setTotalInterviewsLoading(false);
    }
  };

  // Load total revenue data
  const loadTotalRevenue = async () => {
    setTotalRevenueLoading(true);
    try {
      const revenue = await adminStatisticsApi.getTotalRevenue();
      setTotalRevenue(revenue);
    } catch (error) {
      console.error("Error loading total revenue:", error);
    } finally {
      setTotalRevenueLoading(false);
    }
  };

  // Load completed interviews today data
  const loadCompletedInterviewsToday = async () => {
    setCompletedInterviewsLoading(true);
    try {
      const data = await adminStatisticsApi.getNewInterviewsToday();
      setCompletedInterviewsToday(data);
    } catch (error) {
      console.error("Error loading completed interviews today:", error);
    } finally {
      setCompletedInterviewsLoading(false);
    }
  };

  // Load interview sessions data based on range
  const loadInterviewSessionsData = async (
    range: "daily" | "weekly" | "monthly"
  ) => {
    setInterviewSessionsLoading(true);
    try {
      const response = await adminStatisticsApi.getInterviewSessions(range);
      // Transform API data to match chart format
      const transformedData = response.data.map(
        (item: { date: string | number | Date; count: any }) => {
          const date = new Date(item.date);
          const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          return {
            date: formattedDate,
            sessions: item.count,
          };
        }
      );
      setInterviewSessionsData(transformedData);
    } catch (error) {
      console.error("Error loading interview sessions data:", error);
      // Set fallback data for testing
      const fallbackData = [
        { date: "Jul 16", sessions: 4 },
        { date: "Jul 17", sessions: 3 },
      ];
      setInterviewSessionsData(fallbackData);
    } finally {
      setInterviewSessionsLoading(false);
    }
  };

  // Load interview sessions data when interview tab is active
  useEffect(() => {
    if (activeTab === "interview") {
      loadInterviewSessionsData(interviewSessionsRange);
      loadUserScoresData();
      loadTotalInterviews();
      loadCompletedInterviewsToday();
    }
  }, [activeTab, interviewSessionsRange]);

  // Handle interview sessions range change
  const handleInterviewSessionsRangeChange = (
    range: "daily" | "weekly" | "monthly"
  ) => {
    setInterviewSessionsRange(range);
    loadInterviewSessionsData(range);
  };
  const loadCVAnalysisData = async (range: "daily" | "weekly" | "monthly") => {
    setCvAnalysisLoading(true);
    try {
      const response = await adminStatisticsApi.getCVAnalysis(range);

      // Transform API data to match chart format
      const transformedData = response.data.map(
        (item: { date: string | number | Date; count: any }) => {
          const date = new Date(item.date);
          const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          return {
            date: formattedDate,
            count: item.count,
          };
        }
      );
      setCvAnalysisData(transformedData);
    } catch (error) {
      console.error("Error loading CV analysis data:", error);
      // Set fallback data for testing
      const fallbackData = [
        { date: "Jul 12", count: 3 },
        { date: "Jul 15", count: 4 },
        { date: "Jul 16", count: 1 },
        { date: "Jul 17", count: 5 },
      ];
      setCvAnalysisData(fallbackData);
    } finally {
      setCvAnalysisLoading(false);
    }
  };

  // Function to export all data to Excel
  const handleExportExcel = async () => {
    try {
      setExportLoading(true);

      // Store loaded data in local variables to ensure we use the fresh data
      let freshTotalCVs = 0;
      let freshCvFieldsData = {
        skills: 0,
        projects: 0,
        educations: 0,
        certifications: 0,
      };
      let freshTotalInterviews = 0;
      let freshTotalRevenue = 0;
      let freshJobHighlights = {
        mostRecommendedJob: "",
        mostPopularJob: "",
      };

      // Force reload ALL data to ensure we have the latest information
      try {
        // Load all essential data in parallel for efficiency
        let [cvTotalData, interviewsData] = await Promise.all([
          adminStatisticsApi.getTotalCVs(),
          adminStatisticsApi.getTotalInterviews(),
        ]);
        const [cvFieldsResponse, totalRevenueData] = await Promise.all([
          adminStatisticsApi.getCVFieldsTotal(),
          adminStatisticsApi.getTotalRevenue(),
        ]);

        // If we got 0 for interviews, try loading again individually
        if (interviewsData === 0) {
          interviewsData = await adminStatisticsApi.getTotalInterviews();
        }

        // If we got 0 for CV data, try loading again individually
        if (cvTotalData === 0) {
          cvTotalData = await adminStatisticsApi.getTotalCVs();
        }

        // Store fresh data in local variables
        freshTotalCVs = cvTotalData;
        freshCvFieldsData = cvFieldsResponse;
        freshTotalInterviews = interviewsData;
        freshTotalRevenue = totalRevenueData;

        // Update state with fresh data
        setTotalCVs(cvTotalData);
        setCvFieldsData(cvFieldsResponse);
        setTotalInterviews(interviewsData);
        setTotalRevenue(totalRevenueData);

        try {
          // Define a job highlights loading function inline
          const loadJobHighlightsForExport = async () => {
            try {
              const data = await adminStatisticsApi.getMonthlyJobHighlights();
              setJobHighlights(data);
              freshJobHighlights = data; // Store in our local variable for Excel export
              return data;
            } catch (error) {
              return null;
            }
          };

          // Load all needed data in parallel
          const [jobHighlightsData] = await Promise.all([
            loadJobHighlightsForExport(),
            loadCVAnalysisData(cvAnalysisRange),
            loadConversionData(),
            loadUserScoresData(),
            loadInterviewSessionsData(interviewSessionsRange),
            loadCompletedInterviewsToday(),
          ]);
        } catch (additionalError) {
          console.error("Error loading additional data:", additionalError);
        }

        // Wait a moment to ensure state updates are processed
        await new Promise((resolve) => setTimeout(resolve, 200));

        // Check values to ensure data is correctly loaded
        if (freshTotalInterviews === 0) {
          console.warn("Warning: freshTotalInterviews is still 0 after reload");
        }
        if (freshTotalCVs === 0) {
          console.warn("Warning: freshTotalCVs is still 0 after reload");
        }
      } catch (error) {
        console.error("Error refreshing data before export:", error);
      }

      // Create a new workbook
      const wb = XLSX.utils.book_new();

      // 1. Create Overview worksheet with horizontal layout
      // First, prepare the data arrays for each metric
      const metricsLabels = [
        "Metric",
        "New CVs Today",
        "Virtual Interviews Today",
        "New Users Today",
        "Total Revenue",
      ];
      const metricsValues = [
        "Value",
        overviewData.newCVs.value,
        overviewData.virtualInterviews.value,
        overviewData.newUsers.value,
        freshTotalRevenue || totalRevenue || 0,
      ];
      const metricsTrends = [
        "Change %",
        `${overviewData.newCVs.change >= 0 ? "+" : ""}${
          overviewData.newCVs.change
        }%`,
        `${overviewData.virtualInterviews.change >= 0 ? "+" : ""}${
          overviewData.virtualInterviews.change
        }%`,
        `${overviewData.newUsers.change >= 0 ? "+" : ""}${
          overviewData.newUsers.change
        }%`,
        "N/A",
      ];

      // Create premium conversion data row
      const conversionLabels = ["Premium Plan"];
      const conversionValues = ["Percentage"];
      conversionData.forEach((item) => {
        conversionLabels.push(item.name);
        conversionValues.push(`${item.value}%`);
      });

      // Combine all data into one array for the overview sheet
      const overviewDataForExcel = [
        ["OVERVIEW DASHBOARD DATA", "", "", "", ""],
        ["", "", "", "", ""],
        metricsLabels,
        metricsValues,
        metricsTrends,
        ["", "", "", "", ""],
        ["PREMIUM CONVERSION RATES", "", "", "", ""],
        conversionLabels,
        conversionValues,
      ];

      const wsOverview = XLSX.utils.aoa_to_sheet(overviewDataForExcel);
      XLSX.utils.book_append_sheet(wb, wsOverview, "Overview");

      // 2. Create CV worksheet with horizontal layout
      // Prepare fields data
      const cvFieldsLabels = [
        "CV Fields",
        "Skills",
        "Projects",
        "Education",
        "Certifications",
        "Total",
      ];
      const cvFieldsValues = [
        "Count",
        cvFieldsData.skills,
        cvFieldsData.projects,
        cvFieldsData.educations,
        cvFieldsData.certifications,
        totalFields,
      ];
      const cvFieldsPercentages = [
        "Percentage",
        `${
          totalFields > 0
            ? ((cvFieldsData.skills / totalFields) * 100).toFixed(1)
            : "0"
        }%`,
        `${
          totalFields > 0
            ? ((cvFieldsData.projects / totalFields) * 100).toFixed(1)
            : "0"
        }%`,
        `${
          totalFields > 0
            ? ((cvFieldsData.educations / totalFields) * 100).toFixed(1)
            : "0"
        }%`,
        `${
          totalFields > 0
            ? ((cvFieldsData.certifications / totalFields) * 100).toFixed(1)
            : "0"
        }%`,
        "100%",
      ];

      // Prepare analysis data headers
      const analysisDateRow = [
        "CV Analysis",
        ...cvAnalysisData.map((item) => item.date),
      ];
      const analysisCountRow = [
        "Count",
        ...cvAnalysisData.map((item) => item.count),
      ];

      // Combine all data with updated values
      const actualTotalCVs = totalCVs || 0; // Ensure we have a valid number
      // Calculate totals using fresh data
      const fieldsToUse = freshCvFieldsData || cvFieldsData;
      const actualTotalFields =
        fieldsToUse.skills +
        fieldsToUse.projects +
        fieldsToUse.educations +
        fieldsToUse.certifications;

      // Use the freshly loaded data for our export rather than relying on state
      const finalTotalCVs = freshTotalCVs || totalCVs || 0;

      const cvData = [
        ["CV STATISTICS", "", "", "", "", "", ""],
        ["Total CVs", finalTotalCVs, "", "", "", "", ""],
        ["", "", "", "", "", "", ""],
        cvFieldsLabels,
        [
          "Count",
          fieldsToUse.skills,
          fieldsToUse.projects,
          fieldsToUse.educations,
          fieldsToUse.certifications,
          actualTotalFields,
        ],
        [
          "Percentage",
          `${
            actualTotalFields > 0
              ? ((fieldsToUse.skills / actualTotalFields) * 100).toFixed(1)
              : "0"
          }%`,
          `${
            actualTotalFields > 0
              ? ((fieldsToUse.projects / actualTotalFields) * 100).toFixed(1)
              : "0"
          }%`,
          `${
            actualTotalFields > 0
              ? ((fieldsToUse.educations / actualTotalFields) * 100).toFixed(1)
              : "0"
          }%`,
          `${
            actualTotalFields > 0
              ? (
                  (fieldsToUse.certifications / actualTotalFields) *
                  100
                ).toFixed(1)
              : "0"
          }%`,
          "100%",
        ],
        ["", "", "", "", "", "", ""],
        analysisDateRow,
        analysisCountRow,
      ];

      const wsCv = XLSX.utils.aoa_to_sheet(cvData);
      XLSX.utils.book_append_sheet(wb, wsCv, "CV");

      // 3. Create Interview worksheet with horizontal layout
      // Interview summary data
      const interviewSummaryLabels = [
        "Interview Metrics",
        "Total Interviews",
        "Completed Today",
        "Completed Yesterday",
        "Change %",
      ];
      // Log actual interview values before creating worksheet
      console.log("Interview data for Excel export:", {
        freshTotal: freshTotalInterviews,
        stateTotal: totalInterviews,
        finalValue: freshTotalInterviews || totalInterviews || 0,
      });

      const interviewSummaryValues = [
        "Value",
        freshTotalInterviews || totalInterviews || 0,
        completedInterviewsToday.today,
        completedInterviewsToday.yesterday,
        `${completedInterviewsToday.percentageChange}%`,
      ];

      // Get actual user scores data or use defaults if empty
      const actualUserScoresData =
        userScoresData && userScoresData.length > 0
          ? userScoresData
          : [
              { score: "0.0-0.5", count: 1 },
              { score: "0.5-1.0", count: 0 },
              { score: "1.0-1.5", count: 1 },
              { score: "1.5-2.0", count: 2 },
              { score: "2.0-2.5", count: 3 },
            ];

      // Get actual interview sessions data or use defaults if empty
      const actualInterviewSessionsData =
        interviewSessionsData && interviewSessionsData.length > 0
          ? interviewSessionsData
          : [
              { date: "Aug 05", sessions: 2 },
              { date: "Aug 06", sessions: 4 },
              { date: "Aug 07", sessions: 3 },
              { date: "Aug 08", sessions: 5 },
            ];

      // Session data
      const sessionsDateRow = [
        "Session Dates",
        ...actualInterviewSessionsData.map(
          (item: { date: string }) => item.date
        ),
      ];
      const sessionsCountRow = [
        "Session Count",
        ...actualInterviewSessionsData.map(
          (item: { sessions: number }) => item.sessions
        ),
      ];

      // Create separate worksheets for better organization

      // Interview Statistics Worksheet
      const interviewData = [
        ["INTERVIEW STATISTICS", "", "", "", ""],
        ["", "", "", "", ""],
        interviewSummaryLabels,
        interviewSummaryValues,
        ["", "", "", "", ""],
        ["INTERVIEW SESSIONS TREND", "", "", "", ""],
        sessionsDateRow,
        sessionsCountRow,
      ];
      const wsInterview = XLSX.utils.aoa_to_sheet(interviewData);
      XLSX.utils.book_append_sheet(wb, wsInterview, "Interviews");

      // Create user scores data rows
      const scoresLabels = [
        "User Scores Range",
        ...actualUserScoresData.map((item: { score: string }) => item.score),
      ];
      const scoresValues = [
        "Count",
        ...actualUserScoresData.map((item: { count: number }) => item.count),
      ];

      // User Scores Worksheet (separate for better visibility)
      const userScoresExcelData = [
        ["USER SCORES DISTRIBUTION", "", "", "", ""],
        ["", "", "", "", ""],
        scoresLabels,
        scoresValues,
      ];
      const wsUserScores = XLSX.utils.aoa_to_sheet(userScoresExcelData);
      XLSX.utils.book_append_sheet(wb, wsUserScores, "User Scores");

      // Use freshly loaded data or fall back to state data
      const mostRecommendedJob =
        freshJobHighlights.mostRecommendedJob ||
        jobHighlights.mostRecommendedJob ||
        "Software Developer";

      const mostPopularJob =
        freshJobHighlights.mostPopularJob ||
        jobHighlights.mostPopularJob ||
        "Data Scientist";

      const jobData = [
        ["JOB MATCHING STATISTICS", ""],
        ["", ""],
        ["Metric", "Value"],
        ["Most Recommended Job", mostRecommendedJob],
        ["Most Popular Job", mostPopularJob],
      ];

      const wsJob = XLSX.utils.aoa_to_sheet(jobData);
      XLSX.utils.book_append_sheet(wb, wsJob, "Job Matching");

      // 5. Create Packages worksheet
      // Prepare package data rows
      const packageLabels = [
        "Package Name",
        ...packageData.map((pkg) => pkg.planName),
      ];
      const packageDailyRow = [
        "Daily Purchases",
        ...packageData.map((pkg) => pkg.dailyCount),
      ];
      const packageWeeklyRow = [
        "Weekly Purchases",
        ...packageData.map((pkg) => pkg.weeklyCount),
      ];
      const packageMonthlyRow = [
        "Monthly Purchases",
        ...packageData.map((pkg) => pkg.monthlyCount),
      ];

      const packageDataForExcel = [
        ["SERVICE PACKAGES STATISTICS", "", "", "", ""],
        ["", "", "", "", ""],
        packageLabels,
        packageDailyRow,
        packageWeeklyRow,
        packageMonthlyRow,
        ["", "", "", "", ""],
        ["Current View Mode", packageViewMode, "", "", ""],
      ];

      const wsPackage = XLSX.utils.aoa_to_sheet(packageDataForExcel);
      XLSX.utils.book_append_sheet(wb, wsPackage, "Packages");

      // Log final confirmation of key values before export

      // Export file
      const today = new Date();
      const dateStr = today.toISOString().split("T")[0]; // Format: YYYY-MM-DD
      XLSX.writeFile(wb, `RecruVision_Admin_Report_${dateStr}.xlsx`);
    } catch (error) {
      console.error("Error exporting Excel:", error);
    } finally {
      setExportLoading(false);
    }
  };

  // Load CV analysis data when overview tab is active
  useEffect(() => {
    if (activeTab === "overview") {
      loadCVAnalysisData(cvAnalysisRange);
    }
  }, [activeTab, cvAnalysisRange]);

  // Handle CV analysis range change
  const handleCVAnalysisRangeChange = (
    range: "daily" | "weekly" | "monthly"
  ) => {
    setCvAnalysisRange(range);
    loadCVAnalysisData(range);
  };

  // Load package data when overview tab is active
  useEffect(() => {
    const loadPackageData = async () => {
      if (activeTab === "overview") {
        setPackageLoading(true);
        try {
          const packages = await adminStatisticsApi.getPackagePurchases();
          setPackageData(packages);
        } catch (error) {
          console.error("Error loading package data:", error);
        } finally {
          setPackageLoading(false);
        }
      }
    };

    loadPackageData();
  }, [activeTab]);

  // Load overview statistics when overview tab is active
  useEffect(() => {
    const loadOverviewData = async () => {
      if (activeTab === "overview") {
        setOverviewLoading(true);
        try {
          const [newCVsData, newInterviewsData, newUsersData] =
            await Promise.all([
              adminStatisticsApi.getNewCVsToday(),
              adminStatisticsApi.getNewInterviewsToday(),
              adminStatisticsApi.getNewUsersToday(),
            ]);

          setOverviewData({
            newCVs: {
              value: newCVsData.today,
              change: newCVsData.percentageChange,
              trend: newCVsData.percentageChange >= 0 ? "up" : "down",
            },
            virtualInterviews: {
              value: newInterviewsData.today,
              change: newInterviewsData.percentageChange,
              trend: newInterviewsData.percentageChange >= 0 ? "up" : "down",
            },
            newUsers: {
              value: newUsersData.today,
              change: newUsersData.percentageChange,
              trend: newUsersData.percentageChange >= 0 ? "up" : "down",
            },
          });
        } catch (error) {
          console.error("Error loading overview data:", error);
        } finally {
          setOverviewLoading(false);
        }

        // Also load conversion data and total revenue
        loadConversionData();
        loadTotalRevenue();
      }
    };

    loadOverviewData();
  }, [activeTab]);

  // Load job highlights when job tab is active
  useEffect(() => {
    const loadJobHighlights = async () => {
      if (activeTab === "job") {
        setJobHighlightsLoading(true);
        try {
          const data = await adminStatisticsApi.getMonthlyJobHighlights();
          setJobHighlights(data);
        } catch (error) {
          console.error("Error loading job highlights:", error);
        } finally {
          setJobHighlightsLoading(false);
        }
      }
    };

    loadJobHighlights();
  }, [activeTab]);

  // Load job highlights when job tab is active
  useEffect(() => {
    const loadJobHighlights = async () => {
      if (activeTab === "job") {
        setJobHighlightsLoading(true);
        try {
          const data = await adminStatisticsApi.getMonthlyJobHighlights();
          setJobHighlights(data);
        } catch (error) {
          console.error("Error loading job highlights:", error);
        } finally {
          setJobHighlightsLoading(false);
        }
      }
    };

    loadJobHighlights();
  }, [activeTab]);

  // Load CV statistics when CV tab is active
  useEffect(() => {
    const loadCVStatistics = async () => {
      if (activeTab === "cv") {
        setLoading(true);
        try {
          const [totalCVsData, fieldsData] = await Promise.all([
            adminStatisticsApi.getTotalCVs(),
            adminStatisticsApi.getCVFieldsTotal(),
          ]);
          setTotalCVs(totalCVsData);
          setCvFieldsData(fieldsData);
        } catch (error) {
          console.error("Error loading CV statistics:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadCVStatistics();
  }, [activeTab]);

  // Generate package chart data based on view mode
  const generatePackageChartData = () => {
    return packageData.map((pkg) => ({
      name: pkg.planName,
      value: pkg[`${packageViewMode}Count`],
      planId: pkg.planId,
    }));
  };

  const packageChartData = generatePackageChartData();

  // Calculate total fields and generate chart data
  const totalFields =
    cvFieldsData.skills +
    cvFieldsData.projects +
    cvFieldsData.educations +
    cvFieldsData.certifications;

  const fieldsProportionData = [
    {
      name: "Skills",
      value: cvFieldsData.skills,
      fill: "#10b981",
      percentage:
        totalFields > 0
          ? ((cvFieldsData.skills / totalFields) * 100).toFixed(1)
          : "0",
    },
    {
      name: "Projects",
      value: cvFieldsData.projects,
      fill: "#ef4444",
      percentage:
        totalFields > 0
          ? ((cvFieldsData.projects / totalFields) * 100).toFixed(1)
          : "0",
    },
    {
      name: "Educations",
      value: cvFieldsData.educations,
      fill: "#f59e0b",
      percentage:
        totalFields > 0
          ? ((cvFieldsData.educations / totalFields) * 100).toFixed(1)
          : "0",
    },
    {
      name: "Certifications",
      value: cvFieldsData.certifications,
      fill: "#3b82f6",
      percentage:
        totalFields > 0
          ? ((cvFieldsData.certifications / totalFields) * 100).toFixed(1)
          : "0",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            disabled={exportLoading}
            className="flex items-center gap-2"
            title={
              exportLoading
                ? "Loading latest data for export..."
                : "Export all statistics to Excel"
            }
          >
            {exportLoading ? (
              <span className="animate-spin h-4 w-4 mr-2 border-2 border-gray-500 border-t-transparent rounded-full"></span>
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            {exportLoading ? "Loading data..." : "Export Excel"}
          </Button>
        </div>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">General Overview</TabsTrigger>
            <TabsTrigger value="cv">CV Overview</TabsTrigger>
            <TabsTrigger value="interview">Interview Overview</TabsTrigger>
            <TabsTrigger value="job">Job Matching</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    New CVs Today
                  </CardTitle>
                  <FileText className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overviewLoading ? "Loading..." : overviewData.newCVs.value}
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      overviewData.newCVs.trend === "up"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {overviewData.newCVs.trend === "up" ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {overviewData.newCVs.change >= 0 ? "+" : ""}
                    {overviewData.newCVs.change}% from yesterday
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Virtual Interviews Today
                  </CardTitle>
                  <Video className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overviewLoading
                      ? "Loading..."
                      : overviewData.virtualInterviews.value}
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      overviewData.virtualInterviews.trend === "up"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {overviewData.virtualInterviews.trend === "up" ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {overviewData.virtualInterviews.change >= 0 ? "+" : ""}
                    {overviewData.virtualInterviews.change}% from yesterday
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    New Users Today
                  </CardTitle>
                  <Users className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overviewLoading
                      ? "Loading..."
                      : overviewData.newUsers.value}
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      overviewData.newUsers.trend === "up"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {overviewData.newUsers.trend === "up" ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {overviewData.newUsers.change >= 0 ? "+" : ""}
                    {overviewData.newUsers.change}% from yesterday
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Total Revenue
                  </CardTitle>
                  <Coins className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {totalRevenueLoading
                      ? "Loading..."
                      : new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(totalRevenue)}
                  </div>
                  <div className="flex items-center text-sm text-green-600">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Total platform revenue
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{"User's Purchased Package"}</CardTitle>
                  <div className="flex space-x-2">
                    <Badge
                      variant={
                        packageViewMode === "daily" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => setPackageViewMode("daily")}
                    >
                      Daily
                    </Badge>
                    <Badge
                      variant={
                        packageViewMode === "weekly" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => setPackageViewMode("weekly")}
                    >
                      Weekly
                    </Badge>
                    <Badge
                      variant={
                        packageViewMode === "monthly" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => setPackageViewMode("monthly")}
                    >
                      Monthly
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {packageLoading ? (
                    <div className="h-[300px] flex items-center justify-center">
                      <div className="text-gray-500">
                        Loading package data...
                      </div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        value: {
                          label: "Purchases",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <BarChart data={packageChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          angle={-45}
                          textAnchor="end"
                          height={80}
                          fontSize={12}
                        />
                        <YAxis />
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-white p-3 border rounded shadow">
                                  <p className="font-medium">{data.name}</p>
                                  <p className="text-sm text-gray-600">
                                    {packageViewMode.charAt(0).toUpperCase() +
                                      packageViewMode.slice(1)}{" "}
                                    Purchases: {data.value}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="value" fill="#3B82F6" radius={4} />
                      </BarChart>
                    </ChartContainer>
                  )}

                  {/* Package Summary */}
                  <div className="mt-4 grid grid-cols-1 gap-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">
                        Total {packageViewMode} purchases:
                      </span>
                      <span className="font-bold">
                        {packageChartData.reduce(
                          (sum, item) => sum + item.value,
                          0
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Most popular:{" "}
                      {packageChartData.length > 0
                        ? packageChartData.reduce(
                            (max, item) =>
                              item.value > max.value ? item : max,
                            packageChartData[0]
                          )?.name || "None"
                        : "None"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Premium Conversion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  {conversionLoading ? (
                    <div className="h-[300px] flex items-center justify-center">
                      <div className="text-gray-500">
                        Loading conversion data...
                      </div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        value: {
                          label: "Conversion",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <PieChart>
                        <Pie
                          data={conversionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {conversionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cv" className="space-y-6">
            {loading && (
              <div className="flex justify-center items-center py-8">
                <div className="text-gray-500">Loading CV statistics...</div>
              </div>
            )}

            {/* CV Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Total CVs
                  </CardTitle>
                  <FileText className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "Loading..." : totalCVs.toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Total CV Fields
                  </CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "Loading..." : totalFields.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Skills: {cvFieldsData.skills} | Projects:{" "}
                    {cvFieldsData.projects} | Educations:{" "}
                    {cvFieldsData.educations} | Certifications:{" "}
                    {cvFieldsData.certifications}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* CV Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Fields Proportion</CardTitle>
                  <CardDescription>
                    Distribution of CV fields ({totalFields.toLocaleString()}{" "}
                    total)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="h-[300px] flex items-center justify-center">
                      <div className="text-gray-500">Loading chart data...</div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        value: {
                          label: "Fields",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <PieChart>
                        <Pie
                          data={fieldsProportionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {fieldsProportionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-white p-3 border rounded shadow">
                                  <p className="font-medium">{data.name}</p>
                                  <p className="text-sm text-gray-600">
                                    Count: {data.value.toLocaleString()}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    Percentage: {data.percentage}%
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ChartContainer>
                  )}

                  {/* Legend */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    {fieldsProportionData.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.fill }}
                        />
                        <span>
                          {item.name}: {item.value} ({item.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Analysis Trend</CardTitle>
                  <CardDescription>
                    CV analysis activity over time
                  </CardDescription>
                  <div className="flex space-x-2">
                    <Badge
                      variant={
                        cvAnalysisRange === "daily" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => handleCVAnalysisRangeChange("daily")}
                    >
                      Daily
                    </Badge>
                    <Badge
                      variant={
                        cvAnalysisRange === "weekly" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => handleCVAnalysisRangeChange("weekly")}
                    >
                      Weekly
                    </Badge>
                    <Badge
                      variant={
                        cvAnalysisRange === "monthly" ? "default" : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() => handleCVAnalysisRangeChange("monthly")}
                    >
                      Monthly
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {cvAnalysisLoading ? (
                    <div className="flex justify-center items-center h-[300px]">
                      <div className="text-gray-500">
                        Loading CV analysis data...
                      </div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        count: {
                          label: "CV Count",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <AreaChart data={cvAnalysisData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="count"
                          stroke="var(--color-count)"
                          fill="var(--color-count)"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="interview" className="space-y-6">
            {/* Interview Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Total Interviews
                  </CardTitle>
                  <Video className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {totalInterviewsLoading
                      ? "Loading..."
                      : totalInterviews.toLocaleString()}
                  </div>
                  <div className="flex items-center text-sm text-green-600">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Total interviews conducted
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Completed Today
                  </CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {completedInterviewsLoading
                      ? "Loading..."
                      : completedInterviewsToday.today.toLocaleString()}
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      completedInterviewsToday.percentageChange >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {completedInterviewsToday.percentageChange >= 0 ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {completedInterviewsToday.percentageChange >= 0 ? "+" : ""}
                    {Math.round(completedInterviewsToday.percentageChange)}%
                    from yesterday
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Interview Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Number of Sessions</CardTitle>
                  <div className="flex space-x-2">
                    <Badge
                      variant={
                        interviewSessionsRange === "daily"
                          ? "default"
                          : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        handleInterviewSessionsRangeChange("daily")
                      }
                    >
                      Daily
                    </Badge>
                    <Badge
                      variant={
                        interviewSessionsRange === "weekly"
                          ? "default"
                          : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        handleInterviewSessionsRangeChange("weekly")
                      }
                    >
                      Weekly
                    </Badge>
                    <Badge
                      variant={
                        interviewSessionsRange === "monthly"
                          ? "default"
                          : "secondary"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        handleInterviewSessionsRangeChange("monthly")
                      }
                    >
                      Monthly
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {interviewSessionsLoading ? (
                    <div className="h-[300px] flex items-center justify-center">
                      <div className="text-gray-500">
                        Loading interview sessions data...
                      </div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        sessions: {
                          label: "Sessions",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <AreaChart data={interviewSessionsData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="sessions"
                          stroke="var(--color-sessions)"
                          fill="var(--color-sessions)"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{"User's Scores"}</CardTitle>
                  <CardDescription>Histogram</CardDescription>
                </CardHeader>
                <CardContent>
                  {userScoresLoading ? (
                    <div className="h-[300px] flex items-center justify-center">
                      <div className="text-gray-500">
                        Loading user scores data...
                      </div>
                    </div>
                  ) : (
                    <ChartContainer
                      config={{
                        count: {
                          label: "Count",
                          color: "hsl(var(--chart-1))",
                        },
                      }}
                      className="h-[300px]"
                    >
                      <BarChart data={userScoresData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="score" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar
                          dataKey="count"
                          fill="var(--color-count)"
                          radius={4}
                        />
                      </BarChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="job" className="space-y-6">
            {/* Job Matching Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Most Recommended Job this month
                  </CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  {jobHighlightsLoading ? (
                    <div className="text-2xl font-bold">Loading...</div>
                  ) : jobHighlights.mostRecommendedJob ? (
                    <>
                      <div className="text-2xl font-bold">
                        {jobHighlights.mostRecommendedJob}
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        Most applications this month
                      </div>
                    </>
                  ) : (
                    <div className="text-2xl font-bold">
                      No recommended jobs
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Most Popular Job this month
                  </CardTitle>
                  <ThumbsUp className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  {jobHighlightsLoading ? (
                    <div className="text-2xl font-bold">Loading...</div>
                  ) : jobHighlights.mostPopularJob ? (
                    <>
                      <div className="text-2xl font-bold">
                        {jobHighlights.mostPopularJob}
                      </div>
                      <div className="flex items-center text-sm text-blue-600">
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        Most applications this month
                      </div>
                    </>
                  ) : (
                    <div className="text-2xl font-bold">No popular jobs</div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Report Configuration */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Automatic Report Schedule</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select defaultValue="weekly">
                      <SelectTrigger>
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recipients">Recipients</Label>
                    <Input
                      id="recipients"
                      placeholder="Enter email addresses"
                      type="email"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
