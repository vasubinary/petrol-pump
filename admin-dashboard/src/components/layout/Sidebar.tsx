"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const baseNavigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
    description: "Overview and analytics",
    color: "#3b82f6",
  },
  {
    name: "Pumps",
    href: "/dashboard/pumps",
    icon: "local_gas_station",
    description: "Manage fuel pumps",
    color: "#8b5cf6",
  },
  {
    name: "Transactions",
    href: "/dashboard/transactions",
    icon: "receipt_long",
    description: "Transaction history",
    color: "#f59e0b",
  },
  {
    name: "Rewards",
    href: "/dashboard/rewards",
    icon: "card_giftcard",
    description: "Loyalty program",
    color: "#ef4444",
  },
  {
    name: "Users",
    href: "/dashboard/users",
    icon: "group",
    description: "User management",
    color: "#8b5cf6",
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: "settings",
    description: "System configuration",
    color: "#6b7280",
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [pumpsCount, setPumpsCount] = useState<number>(0);
  const [loadingPumps, setLoadingPumps] = useState<boolean>(true);

  // Fetch pumps count from API
  const fetchPumpsCount = async () => {
    try {
      setLoadingPumps(true);
      const token = localStorage.getItem("authToken");
      console.log("🔧 Sidebar: Fetching pumps count");

      const response = await fetch("http://localhost:8000/pumps", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Request-Name": "Get-Pumps-Count",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("📊 Sidebar: Pumps API Response:", data);

        // Handle different response formats
        let pumps = [];
        if (data.pumps) {
          pumps = data.pumps;
        } else if (data.data) {
          pumps = data.data;
        } else if (Array.isArray(data)) {
          pumps = data;
        }

        console.log("🔧 Sidebar: Pumps count:", pumps.length);
        setPumpsCount(pumps.length);
      } else {
        console.error("❌ Sidebar: Failed to fetch pumps:", response.status);
        setPumpsCount(0);
      }
    } catch (error) {
      console.error("❌ Sidebar: Error fetching pumps count:", error);
      setPumpsCount(0);
    } finally {
      setLoadingPumps(false);
    }
  };

  // Fetch pumps count on component mount
  useEffect(() => {
    fetchPumpsCount();
  }, []);

  // Refresh pumps count when sidebar is opened
  useEffect(() => {
    if (isOpen) {
      fetchPumpsCount();
    }
  }, [isOpen]);

  // Create navigation items with dynamic pumps count
  const navigationItems = baseNavigationItems.map((item) => {
    if (item.name === "Pumps") {
      return {
        ...item,
        badge: loadingPumps ? null : pumpsCount,
      };
    }
    return item;
  });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: "0px",
            left: "0px",
            right: "0px",
            bottom: "0px",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 40,
          }}
          onClick={onClose}
        />
      )}

      {/* Compact Modern Sidebar */}
      <div
        className="sidebar-container"
        style={{
          position: "fixed",
          top: "0px",
          left: "0px",
          width: "220px",
          height: "100vh",
          backgroundColor: "white",
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
          zIndex: 50,
          overflow: "hidden",
          transform: isOpen ? "translateX(0px)" : "translateX(-100%)",
          transition: "transform 0.3s ease-in-out",
          display: "flex",
          flexDirection: "column",
          visibility: "visible",
          opacity: "1",
        }}
      >
        {/* Compact Sidebar Header */}
        <div
          style={{
            padding: "16px",
            borderBottom: "1px solid #e5e7eb",
            backgroundColor: "white",
            minHeight: "60px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 4px rgba(59, 130, 246, 0.3)",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "white", fontSize: "16px" }}
              >
                local_gas_station
              </span>
            </div>
            <div>
              <h2
                style={{
                  fontSize: "16px",
                  fontWeight: "bold",
                  color: "#111827",
                  margin: "0",
                  lineHeight: "1",
                }}
              >
                MyFuel
              </h2>
            </div>
          </div>
        </div>

        {/* Compact Navigation - Single Row Layout */}
        <div
          style={{
            flex: "1",
            overflowY: "auto",
            overflowX: "hidden",
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {navigationItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                  backgroundColor: isActive ? "#eff6ff" : "transparent",
                  border: isActive
                    ? `1px solid ${item.color}`
                    : "1px solid transparent",
                  boxShadow: isActive ? `0 2px 8px ${item.color}20` : "none",
                  position: "relative",
                  overflow: "hidden",
                  minHeight: "44px",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "#f9fafb";
                    e.currentTarget.style.transform = "translateX(2px)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.transform = "translateX(0px)";
                  }
                }}
              >
                {/* Active Indicator */}
                {isActive && (
                  <div
                    style={{
                      position: "absolute",
                      left: "0px",
                      top: "0px",
                      bottom: "0px",
                      width: "3px",
                      backgroundColor: item.color,
                      borderRadius: "0 2px 2px 0",
                    }}
                  />
                )}

                {/* Icon */}
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    backgroundColor: isActive ? item.color : "#f3f4f6",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: "10px",
                    transition: "all 0.2s ease",
                    boxShadow: isActive ? `0 2px 6px ${item.color}30` : "none",
                    flexShrink: "0",
                  }}
                >
                  <span
                    className="material-icons"
                    style={{
                      color: isActive ? "white" : "#6b7280",
                      fontSize: "18px",
                    }}
                  >
                    {item.icon}
                  </span>
                </div>

                {/* Content - Single Row */}
                <div
                  style={{
                    flex: "1",
                    minWidth: "0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ flex: "1", minWidth: "0" }}>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: isActive ? "600" : "500",
                        color: isActive ? item.color : "#111827",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.name}
                    </div>
                  </div>

                  {/* Badge */}
                  {item.badge !== null && item.badge !== undefined && (
                    <div
                      style={{
                        backgroundColor:
                          loadingPumps && item.name === "Pumps"
                            ? "#6b7280"
                            : "#ef4444",
                        color: "white",
                        fontSize: "9px",
                        fontWeight: "600",
                        padding: "2px 6px",
                        borderRadius: "10px",
                        minWidth: "16px",
                        textAlign: "center",
                        boxShadow:
                          loadingPumps && item.name === "Pumps"
                            ? "0 1px 3px rgba(107, 114, 128, 0.3)"
                            : "0 1px 3px rgba(239, 68, 68, 0.3)",
                        marginLeft: "8px",
                        flexShrink: "0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {loadingPumps && item.name === "Pumps" ? (
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            border: "1px solid white",
                            borderTop: "1px solid transparent",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite",
                          }}
                        />
                      ) : (
                        item.badge
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Compact Sidebar Footer */}
        <div
          style={{
            padding: "12px",
            borderTop: "1px solid #e5e7eb",
            backgroundColor: "#f9fafb",
            minHeight: "60px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 4px rgba(59, 130, 246, 0.3)",
                flexShrink: "0",
              }}
            >
              <span
                style={{ color: "white", fontSize: "14px", fontWeight: "600" }}
              >
                A
              </span>
            </div>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#111827",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                Admin User
              </div>
            </div>
            <div
              style={{
                width: "6px",
                height: "6px",
                backgroundColor: "#10b981",
                borderRadius: "50%",
                boxShadow: "0 0 0 1px #10b98120",
                flexShrink: "0",
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
