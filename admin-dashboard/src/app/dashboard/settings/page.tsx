"use client";

import React, { useState, useEffect } from "react";

// Map frontend setting keys to backend keys
const settingKeyMap: Record<string, string> = {
  stationName: "station_name",
  address: "station_address",
  phone: "station_phone",
  email: "station_email",
  currency: "system_currency",
  timezone: "system_timezone",
  notifications: "email_notifications",
  autoBackup: "auto_backup",
  maintenanceMode: "maintenance_mode",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    stationName: "MyFuel Station",
    address: "123 Main Street, City, State 12345",
    phone: "+91 98765 43210",
    email: "admin@myfuel.com",
    currency: "INR",
    timezone: "Asia/Kolkata",
    notifications: true,
    autoBackup: true,
    maintenanceMode: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Helper function to show notifications
  const showNotification = (
    type: "success" | "error" | "info",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Fetch settings from backend
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        const response = await fetch("http://localhost:8000/settings", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "X-Request-Name": "Get-Settings",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log("✅ Settings fetched:", data);

          // Extract settings from backend response
          const backendSettings = data.settings || {};

          // Map backend settings to frontend format
          const mappedSettings: any = {};
          Object.keys(settingKeyMap).forEach((frontendKey) => {
            const backendKey = settingKeyMap[frontendKey];
            if (backendSettings[backendKey] !== undefined) {
              mappedSettings[frontendKey] = backendSettings[backendKey];
            }
          });

          // Update state if we have any settings, otherwise keep defaults
          if (Object.keys(mappedSettings).length > 0) {
            setSettings((prev) => ({
              ...prev,
              ...mappedSettings,
            }));
          }
        } else {
          console.warn("⚠️ Failed to fetch settings, using defaults");
          // Keep default values if fetch fails
        }
      } catch (error) {
        console.error("❌ Error fetching settings:", error);
        // Keep default values on error
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Force viewport containment
  useEffect(() => {
    const forceContainment = () => {
      document.body.style.overflowX = "hidden";
      document.body.style.maxWidth = "100vw";
      document.body.style.width = "100vw";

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

  const handleInputChange = (field: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDirectChange = (field: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Save settings to backend
  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("authToken");

      // Determine the type for each setting
      const getSettingType = (
        key: string,
        value: any
      ): "string" | "number" | "boolean" | "json" => {
        if (typeof value === "boolean") return "boolean";
        if (typeof value === "number") return "number";
        if (typeof value === "object") return "json";
        return "string";
      };

      // Update all settings
      const updatePromises = Object.entries(settingKeyMap).map(
        async ([frontendKey, backendKey]) => {
          const value = settings[frontendKey as keyof typeof settings];
          const type = getSettingType(frontendKey, value);

          // Convert value to string (backend expects string)
          let stringValue: string;
          if (type === "boolean") {
            stringValue = value.toString();
          } else if (type === "number") {
            stringValue = value.toString();
          } else if (type === "json") {
            stringValue = JSON.stringify(value);
          } else {
            stringValue = value as string;
          }

          const response = await fetch(
            `http://localhost:8000/settings/${backendKey}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                "X-Request-Name": "Update-Setting",
              },
              body: JSON.stringify({
                value: stringValue,
                type: type,
              }),
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
              errorData.message || `Failed to update ${frontendKey}`
            );
          }

          return response.json();
        }
      );

      await Promise.all(updatePromises);
      console.log("✅ All settings saved successfully");
      showNotification("success", "Settings saved successfully!");
    } catch (error: any) {
      console.error("❌ Error saving settings:", error);
      showNotification("error", error.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
        boxSizing: "border-box",
        padding: "0",
        margin: "0",
        position: "relative",
      }}
    >
      {/* Loading Overlay */}
      {loading && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(255, 255, 255, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
            borderRadius: "12px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                border: "4px solid #e5e7eb",
                borderTop: "4px solid #2563eb",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 12px",
              }}
            />
            <p style={{ color: "#6b7280", fontSize: "14px", margin: 0 }}>
              Loading settings...
            </p>
          </div>
        </div>
      )}

      {/* Header */}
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
              Settings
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
              Configure system settings and preferences
            </p>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
        }}
      >
        {/* Station Information */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            minWidth: "0",
            maxWidth: "100%",
            overflowX: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#dbeafe",
                borderRadius: "10px",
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
                business
              </span>
            </div>
            <h3
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#111827",
                margin: "0",
              }}
            >
              Station Information
            </h3>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "6px",
                }}
              >
                Station Name
              </label>
              <input
                type="text"
                value={settings.stationName}
                onChange={(e) =>
                  handleDirectChange("stationName", e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  backgroundColor: "white",
                  boxSizing: "border-box",
                  maxWidth: "100%",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "6px",
                }}
              >
                Address
              </label>
              <textarea
                value={settings.address}
                onChange={(e) => handleDirectChange("address", e.target.value)}
                rows={3}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  backgroundColor: "white",
                  boxSizing: "border-box",
                  maxWidth: "100%",
                  resize: "vertical",
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "6px",
                  }}
                >
                  Phone
                </label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => handleDirectChange("phone", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    backgroundColor: "white",
                    boxSizing: "border-box",
                    maxWidth: "100%",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "6px",
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleDirectChange("email", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    backgroundColor: "white",
                    boxSizing: "border-box",
                    maxWidth: "100%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            minWidth: "0",
            maxWidth: "100%",
            overflowX: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#dcfce7",
                borderRadius: "10px",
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
                settings
              </span>
            </div>
            <h3
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#111827",
                margin: "0",
              }}
            >
              System Settings
            </h3>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "6px",
                  }}
                >
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) =>
                    handleDirectChange("currency", e.target.value)
                  }
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    backgroundColor: "white",
                    boxSizing: "border-box",
                    maxWidth: "100%",
                  }}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "6px",
                  }}
                >
                  Timezone
                </label>
                <select
                  value={settings.timezone}
                  onChange={(e) =>
                    handleDirectChange("timezone", e.target.value)
                  }
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    backgroundColor: "white",
                    boxSizing: "border-box",
                    maxWidth: "100%",
                  }}
                >
                  <option value="Asia/Kolkata">Asia/Kolkata</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  backgroundColor: "#f9fafb",
                  borderRadius: "8px",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#111827",
                      margin: "0",
                    }}
                  >
                    Email Notifications
                  </p>
                  <p
                    style={{ fontSize: "12px", color: "#6b7280", margin: "0" }}
                  >
                    Receive system alerts
                  </p>
                </div>
                <label
                  style={{
                    position: "relative",
                    display: "inline-block",
                    width: "44px",
                    height: "24px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.notifications}
                    onChange={(e) =>
                      handleDirectChange("notifications", e.target.checked)
                    }
                    style={{ opacity: "0", width: "0", height: "0" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      cursor: "pointer",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      backgroundColor: settings.notifications
                        ? "#2563eb"
                        : "#d1d5db",
                      borderRadius: "24px",
                      transition: "0.3s",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        content: '""',
                        height: "18px",
                        width: "18px",
                        left: settings.notifications ? "22px" : "3px",
                        bottom: "3px",
                        backgroundColor: "white",
                        borderRadius: "50%",
                        transition: "0.3s",
                      }}
                    ></span>
                  </span>
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  backgroundColor: "#f9fafb",
                  borderRadius: "8px",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#111827",
                      margin: "0",
                    }}
                  >
                    Auto Backup
                  </p>
                  <p
                    style={{ fontSize: "12px", color: "#6b7280", margin: "0" }}
                  >
                    Automatic data backup
                  </p>
                </div>
                <label
                  style={{
                    position: "relative",
                    display: "inline-block",
                    width: "44px",
                    height: "24px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.autoBackup}
                    onChange={(e) =>
                      handleDirectChange("autoBackup", e.target.checked)
                    }
                    style={{ opacity: "0", width: "0", height: "0" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      cursor: "pointer",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      backgroundColor: settings.autoBackup
                        ? "#2563eb"
                        : "#d1d5db",
                      borderRadius: "24px",
                      transition: "0.3s",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        content: '""',
                        height: "18px",
                        width: "18px",
                        left: settings.autoBackup ? "22px" : "3px",
                        bottom: "3px",
                        backgroundColor: "white",
                        borderRadius: "50%",
                        transition: "0.3s",
                      }}
                    ></span>
                  </span>
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  backgroundColor: "#f9fafb",
                  borderRadius: "8px",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#111827",
                      margin: "0",
                    }}
                  >
                    Maintenance Mode
                  </p>
                  <p
                    style={{ fontSize: "12px", color: "#6b7280", margin: "0" }}
                  >
                    Temporarily disable system
                  </p>
                </div>
                <label
                  style={{
                    position: "relative",
                    display: "inline-block",
                    width: "44px",
                    height: "24px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) =>
                      handleDirectChange("maintenanceMode", e.target.checked)
                    }
                    style={{ opacity: "0", width: "0", height: "0" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      cursor: "pointer",
                      top: "0",
                      left: "0",
                      right: "0",
                      bottom: "0",
                      backgroundColor: settings.maintenanceMode
                        ? "#ef4444"
                        : "#d1d5db",
                      borderRadius: "24px",
                      transition: "0.3s",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        content: '""',
                        height: "18px",
                        width: "18px",
                        left: settings.maintenanceMode ? "22px" : "3px",
                        bottom: "3px",
                        backgroundColor: "white",
                        borderRadius: "50%",
                        transition: "0.3s",
                      }}
                    ></span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div
        style={{
          marginTop: "24px",
          display: "flex",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <button
          onClick={handleSaveSettings}
          disabled={saving || loading}
          style={{
            padding: "12px 32px",
            backgroundColor: saving || loading ? "#9ca3af" : "#2563eb",
            color: "white",
            borderRadius: "8px",
            border: "none",
            fontSize: "16px",
            fontWeight: "600",
            cursor: saving || loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow:
              saving || loading ? "none" : "0 4px 6px rgba(37, 99, 235, 0.3)",
            transition: "all 0.2s ease",
            opacity: saving || loading ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (!saving && !loading) {
              e.currentTarget.style.backgroundColor = "#1d4ed8";
              e.currentTarget.style.transform = "translateY(-1px)";
            }
          }}
          onMouseLeave={(e) => {
            if (!saving && !loading) {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.transform = "translateY(0px)";
            }
          }}
        >
          {saving && (
            <div
              style={{
                width: "16px",
                height: "16px",
                border: "2px solid white",
                borderTop: "2px solid transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            />
          )}
          {!saving && (
            <span className="material-icons" style={{ fontSize: "20px" }}>
              save
            </span>
          )}
          <span>
            {saving ? "Saving..." : loading ? "Loading..." : "Save Settings"}
          </span>
        </button>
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
            zIndex: 1001,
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
    </div>
  );
}
