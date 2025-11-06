"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "../../hooks/useDashboard";
import { useSimpleAuth } from "../../context/SimpleAuthContext";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useSimpleAuth();
  const [dateRange, setDateRange] = useState<{
    startDate?: string;
    endDate?: string;
    timeRange?: "7d" | "30d" | "90d";
  }>({ timeRange: "7d" });
  
  const { stats, loading, error, refreshStats, lastRefresh } =
    useDashboard(dateRange);
  const [selectedTimeRange, setSelectedTimeRange] = useState<
    "7d" | "30d" | "90d"
  >("7d");
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedStat, setSelectedStat] = useState<string>("");
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0], // 7 days ago
    endDate: new Date().toISOString().split("T")[0], // today
  });
  const [isCustomRange, setIsCustomRange] = useState(false);
  const [businessInsights, setBusinessInsights] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  // Authentication check
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push("/");
    }
  }, [isInitialized, isAuthenticated, router]);

  // Show loading while checking authentication
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Force viewport containment
  useEffect(() => {
    const forceContainment = () => {
      // Force body to never overflow
      document.body.style.overflowX = "hidden";
      document.body.style.maxWidth = "100vw";
      document.body.style.width = "100vw";
      
      // Force all elements to respect viewport
      const allElements = document.querySelectorAll("*");
      allElements.forEach((el) => {
        const element = el as HTMLElement;
        element.style.maxWidth = "100%";
        element.style.overflowX = "hidden";
        element.style.boxSizing = "border-box";
      });
    };

    forceContainment();
    window.addEventListener("resize", forceContainment);
    
    return () => {
      window.removeEventListener("resize", forceContainment);
    };
  }, []);

  // Generate business insights and alerts
  useEffect(() => {
    if (stats && typeof stats === "object") {
      const insights = [];
      const alerts = [];

      // Revenue insights
      if (
        stats.todayRevenue &&
        stats.totalRevenue &&
        stats.todayRevenue > stats.totalRevenue * 0.2
      ) {
        insights.push({
          type: "success",
          title: "High Daily Revenue",
          message: `Today's revenue (₹${stats.todayRevenue.toLocaleString()}) is 20%+ of total revenue`,
          icon: "trending_up",
          action: "View Revenue Report",
        });
      }

      // Low fuel level alerts
      const lowFuelPumps = (stats.fuelLevels || []).filter(
        (pump) => pump.level < 30
      );
      if (lowFuelPumps.length > 0) {
        alerts.push({
          type: "warning",
          title: "Low Fuel Levels",
          message: `${lowFuelPumps.length} pump(s) have fuel levels below 30%`,
          icon: "warning",
          pumps: lowFuelPumps.map((p) => p.pump),
        });
      }

      // Transaction efficiency
      const avgTransactionValue =
        stats.todayRevenue && stats.todayTransactions
          ? stats.todayRevenue / stats.todayTransactions
          : 0;
      if (avgTransactionValue > 200) {
        insights.push({
          type: "success",
          title: "High Transaction Value",
          message: `Average transaction value is ₹${avgTransactionValue.toFixed(
            2
          )} - above target!`,
          icon: "attach_money",
          action: "View Transaction Report",
        });
      }

      setBusinessInsights(insights);
      setAlerts(alerts);
    }
  }, [stats]);

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showDatePicker && !target.closest("[data-date-picker]")) {
        setShowDatePicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDatePicker]);

  const handleStatClick = (statType: string) => {
    setSelectedStat(statType);
    setShowStatsModal(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const showNotification = (
    type: "success" | "error" | "info",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleTimeRangeChange = (range: "7d" | "30d" | "90d" | "custom") => {
    if (range === "custom") {
      setIsCustomRange(true);
      setShowDatePicker(true);
    } else {
      setSelectedTimeRange(range as "7d" | "30d" | "90d");
      setIsCustomRange(false);
      setShowDatePicker(false);
      setDateRange({ timeRange: range as "7d" | "30d" | "90d" });
      showNotification(
        "info",
        `Viewing data for ${
          range === "7d" ? "7 days" : range === "30d" ? "30 days" : "90 days"
        }`
      );
    }
  };

  const handleCustomDateRangeChange = () => {
    if (customDateRange.startDate && customDateRange.endDate) {
      const startDate = new Date(customDateRange.startDate);
      const endDate = new Date(customDateRange.endDate);
      
      if (startDate > endDate) {
        showNotification("error", "Start date cannot be after end date");
        return;
      }
      
      const daysDiff = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      setShowDatePicker(false);
      setDateRange({
        startDate: customDateRange.startDate,
        endDate: customDateRange.endDate,
      });
      showNotification(
        "info",
        `Viewing data for custom range: ${customDateRange.startDate} to ${customDateRange.endDate} (${daysDiff} days)`
      );
    }
  };

  const getDateRangeDisplay = () => {
    if (isCustomRange) {
      return `${customDateRange.startDate} to ${customDateRange.endDate}`;
    }
    return selectedTimeRange === "7d"
      ? "Last 7 days"
      : selectedTimeRange === "30d"
      ? "Last 30 days"
      : "Last 90 days";
  };

  const handlePumpClick = (pumpId: string) => {
    if (!stats) return;
    const pump = (stats.fuelLevels || []).find(
      (p) => p.pump.toString() === pumpId
    );
    if (pump) {
      showNotification("info", `Opening ${pump.name || `Pump ${pump.pump}`} details...`);
    } else {
      showNotification("info", `Opening pump ${pumpId} details...`);
    }
    // Navigate to pumps page with specific pump selected
    router.push(`/dashboard/pumps?selected=${pumpId}`);
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "Pump Status":
        router.push("/dashboard/pumps");
        break;
      case "Generate Report":
        showNotification("info", "Reports feature is temporarily unavailable");
        break;
      case "View Analytics":
        showNotification(
          "info",
          "Analytics feature is temporarily unavailable"
        );
        break;
      case "Settings":
        router.push("/dashboard/settings");
        break;
      default:
        showNotification("info", `Opening ${action}...`);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-icons text-red-600 text-2xl">error</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Data
          </h3>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-icons text-gray-600 text-2xl">inbox</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Data Available
          </h3>
          <p className="text-gray-600">
            Please check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      style={{
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
        boxSizing: "border-box",
        padding: "0",
        margin: "0",
      }}
    >
             {/* Header - Strict Viewport Containment */}
      <div style={{ marginBottom: "24px", width: "100%", maxWidth: "100%" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            width: "100%",
            maxWidth: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              width: "100%",
              maxWidth: "100%",
            }}
          >
            <div style={{ minWidth: "0", flex: "1", width: "100%" }}>
              <h1
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#111827",
                  margin: "0",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "100%",
                }}
              >
                Dashboard
              </h1>
              <p
                style={{
                  fontSize: "14px",
                  color: "#6b7280",
                  margin: "4px 0 0 0",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "100%",
                }}
              >
                Fuel station overview and key metrics
              </p>
        </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "12px",
                  color: "#6b7280",
                  backgroundColor: "#f9fafb",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <span className="material-icons" style={{ fontSize: "14px" }}>
                  schedule
                </span>
                <span>
                  Last updated:{" "}
                  {lastRefresh?.toLocaleTimeString() ||
                    lastUpdated.toLocaleTimeString()}
                </span>
                     </div>
            <button
                       onClick={() => refreshStats(dateRange)}
                       style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 12px",
                  backgroundColor: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "12px",
                  transition: "all 0.2s ease",
                       }}
                       onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#1d4ed8";
                  e.currentTarget.style.transform = "translateY(-1px)";
                       }}
                       onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#2563eb";
                  e.currentTarget.style.transform = "translateY(0px)";
                       }}
                     >
                <span className="material-icons" style={{ fontSize: "14px" }}>
                  refresh
                </span>
                       <span>Refresh</span>
                     </button>
                   </div>
                 </div>

                 {/* Business Insights & Alerts Section */}
                 {(businessInsights.length > 0 || alerts.length > 0) && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                width: "100%",
                maxWidth: "100%",
                marginBottom: "16px",
              }}
            >
                     {/* Alerts */}
                     {alerts.length > 0 && (
                <div
                  style={{
                    backgroundColor: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    padding: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    className="material-icons"
                    style={{ color: "#dc2626", fontSize: "20px" }}
                  >
                    warning
                  </span>
                  <div style={{ flex: "1" }}>
                    <h4
                      style={{
                        margin: "0 0 4px 0",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#dc2626",
                      }}
                    >
                             {alerts[0].title}
                           </h4>
                    <p
                      style={{
                        margin: "0",
                        fontSize: "12px",
                        color: "#7f1d1d",
                      }}
                    >
                             {alerts[0].message}
                           </p>
                         </div>
            <button
                    onClick={() => router.push("/dashboard/pumps")}
                           style={{
                      padding: "6px 12px",
                      backgroundColor: "#dc2626",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "12px",
                      cursor: "pointer",
                           }}
                         >
                           View Pumps
                         </button>
                       </div>
                     )}

                     {/* Business Insights */}
                     {businessInsights.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "12px",
                  }}
                >
                         {businessInsights.map((insight, index) => (
                           <div
                             key={index}
                             style={{
                        backgroundColor:
                          insight.type === "success"
                            ? "#f0fdf4"
                            : insight.type === "warning"
                            ? "#fef3c7"
                            : "#eff6ff",
                        border: `1px solid ${
                          insight.type === "success"
                            ? "#bbf7d0"
                            : insight.type === "warning"
                            ? "#fde68a"
                            : "#bfdbfe"
                        }`,
                        borderRadius: "8px",
                        padding: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                             }}
                             onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(0, 0, 0, 0.1)";
                             }}
                             onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0px)";
                        e.currentTarget.style.boxShadow = "none";
                             }}
                             onClick={() => {
                        if (insight.action.includes("Revenue"))
                          showNotification(
                            "info",
                            "Revenue reports are temporarily unavailable"
                          );
                        else if (insight.action.includes("Transaction"))
                          router.push("/dashboard/transactions");
                             }}
                           >
                             <span 
                               className="material-icons" 
                               style={{ 
                          color:
                            insight.type === "success"
                              ? "#16a34a"
                              : insight.type === "warning"
                              ? "#d97706"
                              : "#2563eb",
                          fontSize: "20px",
                               }}
                             >
                               {insight.icon}
                             </span>
                      <div style={{ flex: "1" }}>
                        <h4
                          style={{
                            margin: "0 0 4px 0",
                            fontSize: "14px",
                            fontWeight: "600",
                            color:
                              insight.type === "success"
                                ? "#166534"
                                : insight.type === "warning"
                                ? "#92400e"
                                : "#1e40af",
                          }}
                        >
                                 {insight.title}
                               </h4>
                        <p
                          style={{
                            margin: "0",
                            fontSize: "12px",
                            color:
                              insight.type === "success"
                                ? "#15803d"
                                : insight.type === "warning"
                                ? "#a16207"
                                : "#1d4ed8",
                          }}
                        >
                                 {insight.message}
                               </p>
                             </div>
                      <span
                        className="material-icons"
                        style={{
                          color:
                            insight.type === "success"
                              ? "#16a34a"
                              : insight.type === "warning"
                              ? "#d97706"
                              : "#2563eb",
                          fontSize: "16px",
                        }}
                      >
                               arrow_forward
                             </span>
                           </div>
                         ))}
                       </div>
                     )}

                     {/* Quick Actions for Business Value */}
                       <div
                         style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "12px",
                  marginTop: "16px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "center",
                         }}
                         onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#10b981";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(16, 185, 129, 0.1)";
                         }}
                         onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e5e7eb";
                    e.currentTarget.style.boxShadow = "none";
                         }}
                  onClick={() => router.push("/dashboard/users?action=add")}
                       >
                  <span
                    className="material-icons"
                    style={{
                      fontSize: "24px",
                      color: "#10b981",
                      marginBottom: "8px",
                    }}
                  >
                    person_add
                  </span>
                  <h4
                    style={{
                      margin: "0 0 4px 0",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    Add User
                  </h4>
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#6b7280" }}
                  >
                    Register new user
                  </p>
                       </div>

                       <div
                         style={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "center",
                         }}
                         onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#f59e0b";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(245, 158, 11, 0.1)";
                         }}
                         onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e5e7eb";
                    e.currentTarget.style.boxShadow = "none";
                         }}
                  onClick={() =>
                    router.push("/dashboard/pumps?action=maintenance")
                  }
                       >
                  <span
                    className="material-icons"
                    style={{
                      fontSize: "24px",
                      color: "#f59e0b",
                      marginBottom: "8px",
                    }}
                  >
                    build
                  </span>
                  <h4
                    style={{
                      margin: "0 0 4px 0",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    Pump Maintenance
                  </h4>
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#6b7280" }}
                  >
                    Schedule maintenance
                  </p>
                       </div>

                       <div
                         style={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "center",
                         }}
                         onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#8b5cf6";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(139, 92, 246, 0.1)";
                         }}
                         onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e5e7eb";
                    e.currentTarget.style.boxShadow = "none";
                         }}
                  onClick={() =>
                    showNotification(
                      "info",
                      "Analytics feature is temporarily unavailable"
                    )
                  }
                       >
                  <span
                    className="material-icons"
                    style={{
                      fontSize: "24px",
                      color: "#8b5cf6",
                      marginBottom: "8px",
                    }}
                  >
                    analytics
                  </span>
                  <h4
                    style={{
                      margin: "0 0 4px 0",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    View Analytics
                  </h4>
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#6b7280" }}
                  >
                    Business insights
                  </p>
                       </div>
                     </div>
                   </div>
                 )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
              maxWidth: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                width: "100%",
                maxWidth: "100%",
              }}
            >
                   {/* Date Range Selector */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  width: "100%",
                  maxWidth: "100%",
                }}
              >
                <div
                  style={{
                    flex: "1",
                    minWidth: "0",
                    position: "relative",
                  }}
                >
            <button
                         onClick={() => setShowDatePicker(!showDatePicker)}
                         style={{
                      width: "100%",
                      padding: "10px 12px",
                      backgroundColor: "white",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "14px",
                      color: "#111827",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition: "all 0.2s ease",
                      boxSizing: "border-box",
                         }}
                         onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#3b82f6";
                      e.currentTarget.style.boxShadow =
                        "0 0 0 3px rgba(59, 130, 246, 0.1)";
                         }}
                         onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#d1d5db";
                      e.currentTarget.style.boxShadow = "none";
                         }}
                       >
                    <span style={{ fontSize: "14px", fontWeight: "500" }}>
                           {getDateRangeDisplay()}
                         </span>
                    <span
                      className="material-icons"
                      style={{
                        fontSize: "18px",
                        color: "#6b7280",
                        transform: showDatePicker
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    >
                           keyboard_arrow_down
                         </span>
                       </button>

                       {/* Date Range Dropdown */}
                       {showDatePicker && (
                         <div 
                           data-date-picker
                           style={{
                        position: "absolute",
                        top: "48px",
                        left: "0",
                        right: "0",
                        backgroundColor: "white",
                        borderRadius: "12px",
                        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
                        border: "1px solid #e5e7eb",
                             zIndex: 1000,
                        padding: "16px",
                        minWidth: "300px",
                      }}
                    >
                           {/* Quick Select Buttons */}
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          marginBottom: "16px",
                        }}
                      >
                             <button
                          onClick={() => handleTimeRangeChange("7d")}
                               style={{
                            flex: "1",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "500",
                            border: "1px solid #e5e7eb",
                            backgroundColor:
                              selectedTimeRange === "7d" && !isCustomRange
                                ? "#eff6ff"
                                : "white",
                            color:
                              selectedTimeRange === "7d" && !isCustomRange
                                ? "#2563eb"
                                : "#6b7280",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                               }}
            >
              7D
            </button>
            <button
                          onClick={() => handleTimeRangeChange("30d")}
                               style={{
                            flex: "1",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "500",
                            border: "1px solid #e5e7eb",
                            backgroundColor:
                              selectedTimeRange === "30d" && !isCustomRange
                                ? "#eff6ff"
                                : "white",
                            color:
                              selectedTimeRange === "30d" && !isCustomRange
                                ? "#2563eb"
                                : "#6b7280",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                               }}
            >
              30D
            </button>
            <button
                          onClick={() => handleTimeRangeChange("90d")}
                               style={{
                            flex: "1",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "500",
                            border: "1px solid #e5e7eb",
                            backgroundColor:
                              selectedTimeRange === "90d" && !isCustomRange
                                ? "#eff6ff"
                                : "white",
                            color:
                              selectedTimeRange === "90d" && !isCustomRange
                                ? "#2563eb"
                                : "#6b7280",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                               }}
            >
              90D
            </button>
          </div>

                           {/* Custom Date Range */}
                      <div
                        style={{
                          borderTop: "1px solid #e5e7eb",
                          paddingTop: "16px",
                        }}
                      >
                        <h4
                          style={{
                            fontSize: "14px",
                            fontWeight: "600",
                            color: "#111827",
                            margin: "0 0 12px 0",
                          }}
                        >
                               Custom Range
                             </h4>
                        <div
                          style={{
                            display: "flex",
                            gap: "12px",
                            marginBottom: "16px",
                          }}
                        >
                          <div style={{ flex: "1" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: "500",
                                color: "#374151",
                                marginBottom: "6px",
                              }}
                            >
                                   Start Date
                                 </label>
                                 <input
                                   type="date"
                                   value={customDateRange.startDate}
                              onChange={(e) =>
                                setCustomDateRange((prev) => ({
                                     ...prev,
                                  startDate: e.target.value,
                                }))
                              }
                                   style={{
                                width: "100%",
                                padding: "8px 10px",
                                border: "1px solid #d1d5db",
                                borderRadius: "6px",
                                fontSize: "14px",
                                backgroundColor: "white",
                                boxSizing: "border-box",
                                   }}
                                 />
                               </div>
                          <div style={{ flex: "1" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: "500",
                                color: "#374151",
                                marginBottom: "6px",
                              }}
                            >
                                   End Date
                                 </label>
                                 <input
                                   type="date"
                                   value={customDateRange.endDate}
                              onChange={(e) =>
                                setCustomDateRange((prev) => ({
                                     ...prev,
                                  endDate: e.target.value,
                                }))
                              }
                                   style={{
                                width: "100%",
                                padding: "8px 10px",
                                border: "1px solid #d1d5db",
                                borderRadius: "6px",
                                fontSize: "14px",
                                backgroundColor: "white",
                                boxSizing: "border-box",
                                   }}
                                 />
                               </div>
                             </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            justifyContent: "flex-end",
                          }}
                        >
                               <button
                                 onClick={() => setShowDatePicker(false)}
                                 style={{
                              padding: "8px 16px",
                              backgroundColor: "#f3f4f6",
                              color: "#374151",
                              borderRadius: "6px",
                              border: "1px solid #d1d5db",
                              fontSize: "12px",
                              fontWeight: "500",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                                 }}
                               >
                                 Cancel
                               </button>
                               <button
                                 onClick={handleCustomDateRangeChange}
                                 style={{
                              padding: "8px 16px",
                              backgroundColor: "#2563eb",
                              color: "white",
                              borderRadius: "6px",
                              border: "none",
                              fontSize: "12px",
                              fontWeight: "500",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                                 }}
                               >
                                 Apply
          </button>
        </div>
      </div>
              </div>
                       )}
            </div>
                   </div>
                 </div>
            </div>
          </div>
        </div>

      {/* Key Stats Grid - Strict Viewport Containment */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
          marginBottom: "24px",
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
          boxSizing: "border-box",
        }}
      >
               {/* Revenue Card */}
               <div 
          onClick={() => handleStatClick("revenue")}
                 style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            minWidth: "0",
            maxWidth: "100%",
            overflowX: "hidden",
            cursor: "pointer",
            transition: "all 0.2s ease",
                 }}
                 onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
            e.currentTarget.style.borderColor = "#3b82f6";
                 }}
                 onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0px)";
            e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
            e.currentTarget.style.borderColor = "#e5e7eb";
                 }}
               >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#dcfce7",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: "0",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "#16a34a", fontSize: "20px" }}
              >
                attach_money
              </span>
              </div>
            <div style={{ textAlign: "right", minWidth: "0" }}>
              <span
                style={{
                  color: "#16a34a",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                +12.5%
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                vs last period
              </p>
            </div>
            </div>
          <div style={{ minWidth: "0" }}>
            <p
              style={{
                color: "#6b7280",
                fontSize: "12px",
                fontWeight: "500",
                margin: "0 0 4px 0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Today's Revenue
            </p>
            <p
              style={{
                color: "#111827",
                fontSize: "20px",
                fontWeight: "bold",
                margin: "0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {formatCurrency(stats.todayRevenue || 0)}
            </p>
          </div>
        </div>

               {/* Transactions Card */}
               <div 
          onClick={() => handleStatClick("transactions")}
                 style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            minWidth: "0",
            maxWidth: "100%",
            overflowX: "hidden",
            cursor: "pointer",
            transition: "all 0.2s ease",
                 }}
                 onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
            e.currentTarget.style.borderColor = "#2563eb";
                 }}
                 onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0px)";
            e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
            e.currentTarget.style.borderColor = "#e5e7eb";
                 }}
               >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#dbeafe",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: "0",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "#2563eb", fontSize: "20px" }}
              >
                receipt_long
              </span>
              </div>
            <div style={{ textAlign: "right", minWidth: "0" }}>
              <span
                style={{
                  color: "#2563eb",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                +8.2%
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                vs last period
              </p>
            </div>
            </div>
          <div style={{ minWidth: "0" }}>
            <p
              style={{
                color: "#6b7280",
                fontSize: "12px",
                fontWeight: "500",
                margin: "0 0 4px 0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Transactions
            </p>
            <p
              style={{
                color: "#111827",
                fontSize: "20px",
                fontWeight: "bold",
                margin: "0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {stats.todayTransactions || 0}
            </p>
          </div>
        </div>

               {/* Pumps Card */}
               <div 
          onClick={() => handleStatClick("pumps")}
                 style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            minWidth: "0",
            maxWidth: "100%",
            overflowX: "hidden",
            cursor: "pointer",
            transition: "all 0.2s ease",
                 }}
                 onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
            e.currentTarget.style.borderColor = "#8b5cf6";
                 }}
                 onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0px)";
            e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
            e.currentTarget.style.borderColor = "#e5e7eb";
                 }}
               >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#f3e8ff",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: "0",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "#9333ea", fontSize: "20px" }}
              >
                local_gas_station
              </span>
              </div>
            <div style={{ textAlign: "right", minWidth: "0" }}>
              <span
                style={{
                  color: "#16a34a",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                100%
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                operational
              </p>
            </div>
            </div>
          <div style={{ minWidth: "0" }}>
            <p
              style={{
                color: "#6b7280",
                fontSize: "12px",
                fontWeight: "500",
                margin: "0 0 4px 0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Active Pumps
            </p>
            <p
              style={{
                color: "#111827",
                fontSize: "20px",
                fontWeight: "bold",
                margin: "0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {stats.activePumps || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Pump Status Overview - Strict Viewport Containment */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "16px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
          marginBottom: "24px",
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: "16px",
            gap: "8px",
            width: "100%",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#111827",
              margin: "0",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "100%",
            }}
          >
            Pump Status Overview
          </h3>
          <div style={{ textAlign: "right", width: "100%" }}>
            <span
              style={{ fontSize: "20px", fontWeight: "bold", color: "#374151" }}
            >
              {stats.activePumps || 0}/{(stats.fuelLevels || []).length}
            </span>
            <p style={{ fontSize: "12px", color: "#6b7280", margin: "0" }}>
              Pumps Active
            </p>
                </div>
              </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "10px",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden",
            boxSizing: "border-box",
          }}
        >
          {(stats.fuelLevels || []).slice(0, 8).map((pump) => (
            <div 
              key={pump.pump} 
              onClick={() => handlePumpClick(pump.pump.toString())}
              style={{
                padding: "12px",
                backgroundColor: "#f9fafb",
                borderRadius: "8px",
                minWidth: "0",
                maxWidth: "100%",
                overflowX: "hidden",
                cursor: "pointer",
                transition: "all 0.2s ease",
                border: "1px solid transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
                e.currentTarget.style.borderColor = "#d1d5db";
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "transparent";
                e.currentTarget.style.transform = "translateY(0px)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    minWidth: "0",
                    flex: "1",
                  }}
                >
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      backgroundColor: "#e5e7eb",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: "0",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: "#374151",
                      }}
                    >
                      {pump.pump}
                    </span>
            </div>
                  <div style={{ minWidth: "0", flex: "1" }}>
                    <p
                      style={{
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#111827",
                        margin: "0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {pump.name || `Pump ${pump.pump}`}
                    </p>
                    <p
                      style={{
                        fontSize: "10px",
                        color: "#6b7280",
                        margin: "0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {pump.fuelTypes
                        ? pump.fuelTypes.join(", ")
                        : pump.fuelType || "PETROL"}
                    </p>
                    {pump.supervisor && pump.supervisor !== "Unassigned" && (
                      <p
                        style={{
                          fontSize: "9px",
                          color: "#8b5cf6",
                          margin: "2px 0 0 0",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        👤 {pump.supervisor}
                      </p>
                    )}
        </div>
          </div>
                <span
                  style={{
                    padding: "4px 8px",
                    borderRadius: "12px",
                    fontSize: "10px",
                    fontWeight: "500",
                    flexShrink: "0",
                    backgroundColor:
                      pump.status === "Good"
                        ? "#dcfce7"
                        : pump.status === "Low"
                        ? "#fef3c7"
                        : "#fecaca",
                    color:
                      pump.status === "Good"
                        ? "#166534"
                        : pump.status === "Low"
                        ? "#92400e"
                        : "#991b1b",
                  }}
                >
                  {pump.status}
                </span>
      </div>
              <div
                style={{
                  width: "100%",
                  backgroundColor: "#e5e7eb",
                  borderRadius: "4px",
                  height: "8px",
                }}
              >
                <div
                  style={{
                    height: "8px",
                    borderRadius: "4px",
                    backgroundColor:
                      pump.level > 70
                        ? "#22c55e"
                        : pump.level > 30
                        ? "#f59e0b"
                        : "#ef4444",
                  width: `${pump.level}%`,
                    transition: "width 0.3s ease",
                  }}
                ></div>
            </div>
          </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
        }}
      >
        <h3
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#111827",
            margin: "0 0 20px 0",
            paddingBottom: "16px",
            borderBottom: "1px solid #f3f4f6",
          }}
        >
          Quick Actions
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "14px",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden",
            boxSizing: "border-box",
          }}
        >
          {[
            {
              name: "Add Customer",
              icon: "person_add",
              bgColor: "#dbeafe",
              iconColor: "#2563eb",
              hoverBg: "#bfdbfe",
              borderColor: "#2563eb",
            },
            {
              name: "Pump Status",
              icon: "local_gas_station",
              bgColor: "#f3e8ff",
              iconColor: "#9333ea",
              hoverBg: "#e9d5ff",
              borderColor: "#9333ea",
            },
            {
              name: "Generate Report",
              icon: "assessment",
              bgColor: "#fef3c7",
              iconColor: "#d97706",
              hoverBg: "#fde68a",
              borderColor: "#d97706",
            },
            {
              name: "View Analytics",
              icon: "trending_up",
              bgColor: "#e0e7ff",
              iconColor: "#4f46e5",
              hoverBg: "#c7d2fe",
              borderColor: "#4f46e5",
            },
            {
              name: "Settings",
              icon: "settings",
              bgColor: "#f3f4f6",
              iconColor: "#4b5563",
              hoverBg: "#e5e7eb",
              borderColor: "#4b5563",
            },
          ].map((action, index) => (
            <button
              key={index}
              onClick={() => handleQuickAction(action.name)}
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                padding: "14px 16px",
                backgroundColor: "white",
                borderRadius: "10px",
                border: "1px solid #e5e7eb",
                cursor: "pointer",
                minWidth: "0",
                maxWidth: "100%",
                transition: "all 0.2s ease",
                textAlign: "left",
                gap: "14px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = action.borderColor;
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                e.currentTarget.style.transform = "translateX(2px)";
                const iconDiv = e.currentTarget.querySelector(
                  ".action-icon"
                ) as HTMLElement;
                if (iconDiv) {
                  iconDiv.style.backgroundColor = action.hoverBg;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "white";
                e.currentTarget.style.borderColor = "#e5e7eb";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateX(0px)";
                const iconDiv = e.currentTarget.querySelector(
                  ".action-icon"
                ) as HTMLElement;
                if (iconDiv) {
                  iconDiv.style.backgroundColor = action.bgColor;
                }
              }}
            >
              <div
                className="action-icon"
                style={{
                  width: "44px",
                  height: "44px",
                  backgroundColor: action.bgColor,
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "background-color 0.2s ease",
                }}
              >
                <span
                  className="material-icons"
                  style={{
                    color: action.iconColor,
                    fontSize: "20px",
                  }}
                >
                  {action.icon}
                </span>
            </div>
              <div
                style={{
                  flex: "1",
                  minWidth: "0",
                  display: "flex",
                  flexDirection: "column",
                  gap: "2px",
                }}
              >
                <span
                  style={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "#111827",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    display: "block",
                    lineHeight: "1.3",
                  }}
                >
                  {action.name}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    display: "block",
                    lineHeight: "1.3",
                  }}
                >
                  {action.name === "Add Customer" && "Create new user"}
                  {action.name === "Pump Status" && "View all pumps"}
                  {action.name === "Generate Report" && "Download data"}
                  {action.name === "View Analytics" && "See insights"}
                  {action.name === "Settings" && "Configure system"}
                </span>
              </div>
            </button>
          ))}
          </div>
      </div>

      {/* Notification System */}
      {notification && (
        <div
          style={{
            position: "fixed",
            top: "80px",
            right: "20px",
            padding: "12px 16px",
            borderRadius: "8px",
            backgroundColor:
              notification.type === "success"
                ? "#dcfce7"
                : notification.type === "error"
                ? "#fecaca"
                : "#dbeafe",
            color:
              notification.type === "success"
                ? "#166534"
                : notification.type === "error"
                ? "#991b1b"
                : "#1e40af",
            border: `1px solid ${
              notification.type === "success"
                ? "#bbf7d0"
                : notification.type === "error"
                ? "#fecaca"
                : "#bfdbfe"
            }`,
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            maxWidth: "300px",
            animation: "slideIn 0.3s ease-out",
          }}
        >
          <span className="material-icons" style={{ fontSize: "18px" }}>
            {notification.type === "success"
              ? "check_circle"
              : notification.type === "error"
              ? "error"
              : "info"}
          </span>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>
            {notification.message}
          </span>
            </div>
      )}

      {/* Stats Details Modal */}
      {showStatsModal && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            right: "0",
            bottom: "0",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          zIndex: 1000,
            padding: "20px",
        }}
        onClick={() => setShowStatsModal(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "24px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 25px rgba(0, 0, 0, 0.15)",
              position: "relative",
          }}
          onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "20px",
                paddingBottom: "16px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "#111827",
                    margin: "0 0 4px 0",
                  }}
                >
                  {selectedStat === "revenue" && "Revenue Details"}
                  {selectedStat === "transactions" && "Transaction Details"}
                  {selectedStat === "pumps" && "Pump Details"}
                </h3>
                <p
                  style={{
                    fontSize: "14px",
                    color: "#6b7280",
                    margin: "0",
                  }}
                >
                  {selectedStat === "revenue" &&
                    "Today's revenue breakdown and trends"}
                  {selectedStat === "transactions" &&
                    "Transaction statistics and patterns"}
                  {selectedStat === "pumps" &&
                    "Pump status and performance metrics"}
                </p>
                </div>
              <button
                onClick={() => setShowStatsModal(false)}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "6px",
                  border: "none",
                  backgroundColor: "#f3f4f6",
                  color: "#6b7280",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span className="material-icons" style={{ fontSize: "18px" }}>
                  close
                </span>
              </button>
              </div>
              
            {/* Modal Content */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              {/* Key Metrics */}
              <div
                style={{
                  backgroundColor: "#f9fafb",
                  padding: "20px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <h4
                  style={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#111827",
                    margin: "0 0 16px 0",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    className="material-icons"
                    style={{ fontSize: "18px", color: "#3b82f6" }}
                  >
                    analytics
                  </span>
                  Key Metrics
                </h4>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                  }}
                >
                  {selectedStat === "revenue" && (
                    <>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Today's Revenue
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          {formatCurrency(stats.todayRevenue)}
                        </p>
                </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Growth Rate
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#10b981",
                            margin: "4px 0 0 0",
                          }}
                        >
                          +12.5%
                        </p>
                </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Average per Transaction
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          {formatCurrency(
                            stats.todayRevenue / stats.todayTransactions
                          )}
                        </p>
              </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Peak Hour
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          2:00 PM
                        </p>
                </div>
                    </>
                  )}
                  {selectedStat === "transactions" && (
                    <>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Total Transactions
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          {stats.todayTransactions}
                        </p>
                </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Growth Rate
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#2563eb",
                            margin: "4px 0 0 0",
                          }}
                        >
                          +8.2%
                        </p>
              </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Success Rate
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#10b981",
                            margin: "4px 0 0 0",
                          }}
                        >
                          98.5%
                        </p>
            </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Avg. Processing Time
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          2.3 min
                        </p>
          </div>
                    </>
                  )}
                  {selectedStat === "pumps" && (
                    <>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Active Pumps
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          {stats.activePumps}
                        </p>
                      </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Operational Rate
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#10b981",
                            margin: "4px 0 0 0",
                          }}
                        >
                          100%
                        </p>
                      </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Total Capacity
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#111827",
                            margin: "4px 0 0 0",
                          }}
                        >
                          {stats.fuelLevels.length * 1000}L
                        </p>
                      </div>
                      <div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>
                          Maintenance Due
                        </span>
                        <p
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#f59e0b",
                            margin: "4px 0 0 0",
                          }}
                        >
                          2 pumps
                        </p>
                      </div>
                    </>
                  )}
                </div>
      </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  justifyContent: "flex-end",
                  paddingTop: "16px",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
              <button
                  onClick={() => setShowStatsModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#f3f4f6",
                    color: "#374151",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#e5e7eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                  }}
                >
                  Close
              </button>
                <button
                  onClick={() => {
                    if (selectedStat === "revenue")
                      showNotification(
                        "info",
                        "Revenue reports are temporarily unavailable"
                      );
                    else if (selectedStat === "transactions")
                      router.push("/dashboard/transactions");
                    else if (selectedStat === "pumps")
                      router.push("/dashboard/pumps");
                  }}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#2563eb",
                    color: "white",
                    borderRadius: "8px",
                    border: "none",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d4ed8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                >
                  View Details
                </button>
          </div>
        </div>
          </div>
        </div>
      )}
    </div>
  );
}
