"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiService } from "../../../services/api";

export default function PumpsPage() {
  const router = useRouter();
  const [pumps, setPumps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPump, setSelectedPump] = useState<any>(null);
  const [showPumpDetails, setShowPumpDetails] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showAddPumpModal, setShowAddPumpModal] = useState(false);
  const [showEditSupervisorModal, setShowEditSupervisorModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [selectedPumpForEdit, setSelectedPumpForEdit] = useState<any>(null);
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [gifts, setGifts] = useState<any[]>([]);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Fetch pumps and supervisors from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch pumps directly from backend API
        const token = localStorage.getItem("authToken");
        const pumpsResponse = await fetch("http://localhost:8000/pumps", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "X-Request-Name": "Get-All-Pumps",
          },
        });

        if (pumpsResponse.ok) {
          const pumpsData = await pumpsResponse.json();
          console.log("📊 Pumps API Response:", pumpsData);

          // Handle different response formats
          if (pumpsData.pumps) {
            setPumps(pumpsData.pumps);
            console.log(
              "✅ Fetched pumps (NestJS format):",
              pumpsData.pumps.length
            );
            console.log(
              "🔍 Pump statuses:",
              pumpsData.pumps.map((p: any) => ({
                name: p.name,
                status: p.status,
              }))
            );
          } else if (Array.isArray(pumpsData)) {
            setPumps(pumpsData);
            console.log("✅ Fetched pumps (array format):", pumpsData.length);
            console.log(
              "🔍 Pump statuses:",
              pumpsData.map((p: any) => ({ name: p.name, status: p.status }))
            );
          } else {
            setPumps([]);
            console.log("⚠️ Unknown pumps response format");
          }
        } else {
          console.error("❌ Failed to fetch pumps:", pumpsResponse.status);
          setPumps([]);
        }

        // Fetch supervisors directly from backend API
        const supervisorsResponse = await fetch(
          "http://localhost:8000/users?role=SUPERVISOR",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
              "X-Request-Name": "Get-Supervisors",
            },
          }
        );

        if (supervisorsResponse.ok) {
          const supervisorsData = await supervisorsResponse.json();
          console.log("📊 Supervisors API Response:", supervisorsData);

          // Handle different response formats
          if (supervisorsData.users) {
            setSupervisors(supervisorsData.users);
            console.log(
              "✅ Fetched supervisors (NestJS format):",
              supervisorsData.users.length
            );
          } else if (Array.isArray(supervisorsData)) {
            setSupervisors(supervisorsData);
            console.log(
              "✅ Fetched supervisors (array format):",
              supervisorsData.length
            );
          } else {
            setSupervisors([]);
            console.log("⚠️ Unknown supervisors response format");
          }
        } else {
          console.error(
            "❌ Failed to fetch supervisors:",
            supervisorsResponse.status
          );
          setSupervisors([]);
        }

        // Fetch gifts from backend API
        const giftsResponse = await fetch("http://localhost:8000/gifts", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "X-Request-Name": "Get-All-Gifts",
          },
        });

        if (giftsResponse.ok) {
          const giftsData = await giftsResponse.json();
          console.log("📊 Gifts API Response:", giftsData);

          // Handle different response formats
          if (giftsData.gifts) {
            setGifts(giftsData.gifts);
            console.log(
              "✅ Fetched gifts (NestJS format):",
              giftsData.gifts.length
            );
          } else if (Array.isArray(giftsData)) {
            setGifts(giftsData);
            console.log("✅ Fetched gifts (array format):", giftsData.length);
          } else {
            setGifts([]);
            console.log("⚠️ Unknown gifts response format");
          }
        } else {
          console.error("❌ Failed to fetch gifts:", giftsResponse.status);
          setGifts([]);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "#10b981";
      case "MAINTENANCE":
        return "#f59e0b";
      case "INACTIVE":
        return "#6b7280";
      case "OUT_OF_ORDER":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "#dcfce7";
      case "MAINTENANCE":
        return "#fef3c7";
      case "INACTIVE":
        return "#f3f4f6";
      case "OUT_OF_ORDER":
        return "#fee2e2";
      default:
        return "#f3f4f6";
    }
  };

  const showNotification = (
    type: "success" | "error" | "info",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handlePumpClick = (pump: any) => {
    setSelectedPump(pump);
    setShowPumpDetails(true);
  };

  const handleMaintenanceClick = (pump: any) => {
    setSelectedPump(pump);
    setShowMaintenanceModal(true);
  };

  const handleStatusChange = async (pumpId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("authToken");
      console.log("🔧 Updating pump status:", pumpId, "to", newStatus);

      // Convert frontend status to backend status
      const backendStatus = newStatus === "Active" ? "ACTIVE" : "INACTIVE";
      console.log(
        "🔧 Frontend status:",
        newStatus,
        "-> Backend status:",
        backendStatus
      );

      const response = await fetch(
        `http://localhost:8000/pumps/${pumpId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "X-Request-Name": "Update-Pump-Status",
          },
          body: JSON.stringify({ status: backendStatus }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Pump status updated successfully:", data);

        // Update frontend state with backend response
        const updatedPumps = pumps.map((pump) =>
          extractPumpId(pump) === pumpId
            ? { ...pump, status: data.status }
            : pump
        );
        console.log(
          "🔧 Updated pumps state:",
          updatedPumps.map((p) => ({ name: p.name, status: p.status }))
        );
        setPumps(updatedPumps);
        showNotification("success", `Pump status updated to ${data.status}`);

        // Log active pumps count for debugging
        const activeCount = updatedPumps.filter(
          (p) => p.status === "ACTIVE"
        ).length;
        console.log("🔧 Active pumps count after update:", activeCount);
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to update pump status:", errorData);
        showNotification(
          "error",
          errorData.message || "Failed to update pump status"
        );
      }
    } catch (error) {
      console.error("Error updating pump status:", error);
      showNotification("error", "Failed to update pump status");
    }
  };

  const handleMaintenanceSubmit = (maintenanceData: any) => {
    // Simulate maintenance scheduling
    showNotification(
      "success",
      `Maintenance scheduled for ${selectedPump?.name}`
    );
    setShowMaintenanceModal(false);
  };

  const handleDeletePump = async (pump: any) => {
    try {
      const pumpId = extractPumpId(pump);
      if (!pumpId) {
        showNotification("error", "Invalid pump ID");
        return;
      }

      const token = localStorage.getItem("authToken");
      console.log("🔧 Deleting pump:", pumpId);

      const response = await fetch(`http://localhost:8000/pumps/${pumpId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Request-Name": "Delete-Pump",
        },
      });

      if (response.ok) {
        console.log("✅ Pump deleted successfully");

        // Remove pump from local state
        const updatedPumps = pumps.filter((p) => extractPumpId(p) !== pumpId);
        setPumps(updatedPumps);

        // Close pump details modal if it's open for this pump
        if (selectedPump && extractPumpId(selectedPump) === pumpId) {
          setSelectedPump(null);
          setShowPumpDetails(false);
        }

        showNotification(
          "success",
          `Pump "${pump.name}" deleted successfully!`
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to delete pump:", errorData);
        showNotification("error", errorData.message || "Failed to delete pump");
      }
    } catch (error) {
      console.error("Error deleting pump:", error);
      showNotification("error", "Failed to delete pump");
    }
  };

  const handleAddNewPump = async (pumpData: any) => {
    try {
      const token = localStorage.getItem("authToken");
      console.log("🔧 Adding new pump:", pumpData);

      // Find supervisor information
      const selectedSupervisor = supervisors.find(
        (s) => (s.id || s._id) === pumpData.supervisorId
      );
      const supervisorName = selectedSupervisor
        ? selectedSupervisor.firstName && selectedSupervisor.lastName
          ? `${selectedSupervisor.firstName} ${selectedSupervisor.lastName}`
          : selectedSupervisor.name || selectedSupervisor.email
        : "Unassigned";

      // Prepare pump data for backend
      const pumpPayload = {
        name: pumpData.name,
        location: pumpData.location,
        fuelType: pumpData.fuelTypes[0], // Primary fuel type
        fuelTypes: pumpData.fuelTypes, // All selected fuel types
        capacity: parseInt(pumpData.capacity),
        currentLevel: parseInt(pumpData.capacity), // Start with full tank
        pricePerLiter: 95.5, // Default price, can be made configurable
        supervisorId: pumpData.supervisorId || null,
        supervisorName: supervisorName,
        status: "ACTIVE", // Explicitly set status to ACTIVE
      };

      console.log("🔧 Frontend: Selected fuel types:", pumpData.fuelTypes);
      console.log("🔧 Frontend: Using fuel type:", pumpData.fuelTypes[0]);
      console.log("🔧 Frontend: Selected supervisor:", selectedSupervisor);
      console.log("🔧 Frontend: Supervisor name:", supervisorName);

      console.log("🔧 Pump payload:", pumpPayload);

      const response = await fetch("http://localhost:8000/pumps", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Request-Name": "Create-New-Pump",
        },
        body: JSON.stringify(pumpPayload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Pump created successfully:", data);

        // Add the new pump to the local state
        const newPump = {
          ...data,
          supervisorId: data.supervisorId || pumpData.supervisorId,
          supervisorName: data.supervisorName || supervisorName,
          customerCount: 0,
        };

        setPumps([...pumps, newPump]);
        setShowAddPumpModal(false);
        showNotification(
          "success",
          `Pump "${pumpData.name}" added successfully!`
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to create pump:", errorData);
        showNotification("error", errorData.message || "Failed to add pump");
      }
    } catch (error) {
      console.error("Error adding pump:", error);
      showNotification("error", "Failed to add pump");
    }
  };

  // Helper function to extract pump ID (handles both id and _id fields)
  const extractPumpId = (pump: any) => {
    if (!pump || typeof pump !== "object") {
      console.log("🔍 Pump object is undefined or invalid:", pump);
      return null;
    }

    console.log("🔍 Extracting ID from pump:", pump);
    let pumpId = pump.id || pump._id;
    console.log("🔍 Initial pumpId:", pumpId);
    if (pumpId && typeof pumpId === "object" && pumpId.$oid) {
      pumpId = pumpId.$oid;
      console.log("🔍 Extracted from ObjectId:", pumpId);
    }
    console.log("🔍 Final pumpId:", pumpId);
    return pumpId;
  };

  const handleUpdateSupervisor = async (supervisorData: any) => {
    try {
      const token = localStorage.getItem("authToken");
      const pumpId = extractPumpId(selectedPumpForEdit);

      if (!pumpId) {
        console.error("❌ No pump ID found for supervisor update");
        showNotification("error", "Pump ID not found");
        return;
      }

      console.log("🔧 Updating supervisor for pump:", pumpId);
      console.log("🔧 New supervisor ID:", supervisorData.supervisorId);

      // Find supervisor information
      const selectedSupervisor = supervisors.find(
        (s) => (s.id || s._id) === supervisorData.supervisorId
      );
      const supervisorName = selectedSupervisor
        ? selectedSupervisor.firstName && selectedSupervisor.lastName
          ? `${selectedSupervisor.firstName} ${selectedSupervisor.lastName}`
          : selectedSupervisor.name || selectedSupervisor.email
        : "Unassigned";

      // Prepare update payload
      const updatePayload = {
        supervisorId: supervisorData.supervisorId || null,
        supervisorName: supervisorName,
      };

      console.log("🔧 Supervisor update payload:", updatePayload);

      // Call backend API to update pump
      const response = await fetch(`http://localhost:8000/pumps/${pumpId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Request-Name": "Update-Pump-Supervisor",
        },
        body: JSON.stringify(updatePayload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Supervisor updated successfully:", data);

        // Update frontend state with backend response
        const updatedPumps = pumps.map((pump) =>
          extractPumpId(pump) === pumpId
            ? {
                ...pump,
                supervisorId: data.supervisorId || supervisorData.supervisorId,
                supervisorName: data.supervisorName || supervisorName,
              }
            : pump
        );

        setPumps(updatedPumps);
        setShowEditSupervisorModal(false);
        setSelectedPumpForEdit(null);
        showNotification(
          "success",
          `Supervisor updated successfully for pump "${selectedPumpForEdit.name}"!`
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to update supervisor:", errorData);
        showNotification(
          "error",
          errorData.message || "Failed to update supervisor"
        );
      }
    } catch (error) {
      console.error("Error updating supervisor:", error);
      showNotification("error", "Failed to update supervisor");
    }
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          backgroundColor: "#f9fafb",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #e5e7eb",
              borderTop: "4px solid #3b82f6",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ margin: "0", fontSize: "16px", color: "#6b7280" }}>
            Loading pumps...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          backgroundColor: "#f9fafb",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          <p style={{ margin: "0", fontSize: "16px", color: "#ef4444" }}>
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: "16px",
              padding: "8px 16px",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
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
              Pump Management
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
              Monitor and manage fuel pumps
            </p>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
              maxWidth: "100%",
            }}
          >
            <button
              onClick={() => setShowAddPumpModal(true)}
              style={{
                width: "100%",
                padding: "8px 16px",
                backgroundColor: "#2563eb",
                color: "white",
                borderRadius: "8px",
                border: "none",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                maxWidth: "100%",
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
              <span className="material-icons" style={{ fontSize: "16px" }}>
                add
              </span>
              <span>Add New Pump</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px",
          marginBottom: "24px",
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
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
                Active
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                pumps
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
              Total Pumps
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
              {pumps.length}
            </p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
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
                check_circle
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
                Running
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                now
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
              {pumps.filter((p) => p.status === "ACTIVE").length}
            </p>
            {/* Debug info - remove in production */}
            <p style={{ fontSize: "10px", color: "#999", margin: "4px 0 0 0" }}>
              Debug: Total pumps: {pumps.length}, Active:{" "}
              {pumps.filter((p) => p.status === "ACTIVE").length}
            </p>
            <p style={{ fontSize: "10px", color: "#999", margin: "2px 0 0 0" }}>
              All statuses: {pumps.map((p) => p.status).join(", ")}
            </p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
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
              justifyContent: "space-between",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#fef3c7",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: "0",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "#f59e0b", fontSize: "20px" }}
              >
                card_giftcard
              </span>
            </div>
            <div style={{ textAlign: "right", minWidth: "0" }}>
              <span
                style={{
                  color: "#f59e0b",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                Gifts
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                available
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
              Gift Items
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
              {gifts.length}
            </p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "16px",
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
              justifyContent: "space-between",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: "#e0e7ff",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: "0",
              }}
            >
              <span
                className="material-icons"
                style={{ color: "#4f46e5", fontSize: "20px" }}
              >
                people
              </span>
            </div>
            <div style={{ textAlign: "right", minWidth: "0" }}>
              <span
                style={{
                  color: "#4f46e5",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                Active
              </span>
              <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                customers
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
              Customers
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
              {pumps.reduce((acc, p) => acc + (p.customerCount || 0), 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Pumps Grid */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "16px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #e5e7eb",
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
            All Pumps
          </h3>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "12px",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden",
          }}
        >
          {pumps.map((pump) => (
            <div
              key={pump.id}
              onClick={() => handlePumpClick(pump)}
              style={{
                padding: "16px",
                backgroundColor: "#f9fafb",
                borderRadius: "8px",
                minWidth: "0",
                maxWidth: "100%",
                overflowX: "hidden",
                border: "1px solid #e5e7eb",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
                e.currentTarget.style.borderColor = "#3b82f6";
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "#e5e7eb";
                e.currentTarget.style.transform = "translateY(0px)";
                e.currentTarget.style.boxShadow = "none";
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
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    minWidth: "0",
                    flex: "1",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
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
                        fontSize: "16px",
                        fontWeight: "bold",
                        color: "#374151",
                      }}
                    >
                      {pump.id}
                    </span>
                  </div>
                  <div style={{ minWidth: "0", flex: "1" }}>
                    <p
                      style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#111827",
                        margin: "0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {pump.name}
                    </p>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#6b7280",
                        margin: "0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {pump.fuelTypes
                        ? pump.fuelTypes.join(", ")
                        : pump.fuelType || "Unknown"}
                    </p>
                  </div>
                </div>
                <span
                  style={{
                    padding: "4px 8px",
                    borderRadius: "12px",
                    fontSize: "10px",
                    fontWeight: "500",
                    flexShrink: "0",
                    backgroundColor: getStatusBg(pump.status),
                    color: getStatusColor(pump.status),
                  }}
                >
                  {pump.status}
                </span>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                    Customers
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {pump.customerCount || 0}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                    Supervisor
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {pump.supervisorName || "Unassigned"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "12px",
                  paddingTop: "12px",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowGiftModal(true);
                  }}
                  style={{
                    flex: "1",
                    padding: "6px 12px",
                    backgroundColor: "#f59e0b",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#d97706";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#f59e0b";
                  }}
                >
                  Add Gift
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPumpForEdit(pump);
                    setShowEditSupervisorModal(true);
                  }}
                  style={{
                    flex: "1",
                    padding: "6px 12px",
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#3b82f6";
                  }}
                >
                  Edit Supervisor
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const pumpId = extractPumpId(pump);
                    const newStatus =
                      pump.status === "ACTIVE" ? "Inactive" : "Active";
                    handleStatusChange(pumpId, newStatus);
                  }}
                  style={{
                    flex: "1",
                    padding: "6px 12px",
                    backgroundColor:
                      pump.status === "ACTIVE" ? "#ef4444" : "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      pump.status === "ACTIVE" ? "#dc2626" : "#059669";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      pump.status === "ACTIVE" ? "#ef4444" : "#10b981";
                  }}
                >
                  {pump.status === "ACTIVE" ? "Stop" : "Start"}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      window.confirm(
                        `Are you sure you want to delete pump "${pump.name}"? This action cannot be undone.`
                      )
                    ) {
                      handleDeletePump(pump);
                    }
                  }}
                  style={{
                    flex: "1",
                    padding: "6px 12px",
                    backgroundColor: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#b91c1c";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#dc2626";
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div
          style={{
            position: "fixed",
            top: "80px",
            right: "20px",
            backgroundColor:
              notification.type === "success"
                ? "#10b981"
                : notification.type === "error"
                ? "#ef4444"
                : "#3b82f6",
            color: "white",
            padding: "12px 20px",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            maxWidth: "400px",
          }}
        >
          <span className="material-icons" style={{ fontSize: "20px" }}>
            {notification.type === "success"
              ? "check_circle"
              : notification.type === "error"
              ? "error"
              : "info"}
          </span>
          <span>{notification.message}</span>
        </div>
      )}

      {/* Pump Details Modal */}
      {showPumpDetails && selectedPump && (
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
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "24px",
              width: "90%",
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#111827",
                  margin: "0",
                }}
              >
                Pump Details
              </h2>
              <button
                onClick={() => setShowPumpDetails(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  padding: "16px",
                  backgroundColor: "#f9fafb",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    backgroundColor: "#e5e7eb",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      color: "#374151",
                    }}
                  >
                    {selectedPump.id}
                  </span>
                </div>
                <div>
                  <h3
                    style={{
                      margin: "0 0 4px 0",
                      fontSize: "18px",
                      fontWeight: "600",
                    }}
                  >
                    {selectedPump.name}
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#6b7280" }}
                  >
                    {selectedPump.fuelTypes
                      ? selectedPump.fuelTypes.join(", ")
                      : selectedPump.fuelType || "Unknown"}{" "}
                    Pump
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    Status
                  </h4>
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "500",
                      backgroundColor: getStatusBg(selectedPump.status),
                      color: getStatusColor(selectedPump.status),
                    }}
                  >
                    {selectedPump.status}
                  </span>
                </div>
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    Fuel Level
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#111827",
                    }}
                  >
                    {Math.round(
                      (selectedPump.currentLevel / selectedPump.capacity) * 100
                    )}
                    %
                  </p>
                </div>
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    Customers
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#111827",
                    }}
                  >
                    {selectedPump.customerCount || 0}
                  </p>
                </div>
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    Fuel Types
                  </h4>
                  <div
                    style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}
                  >
                    <span
                      style={{
                        padding: "4px 8px",
                        backgroundColor: "#3b82f6",
                        color: "white",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      {selectedPump.fuelTypes
                        ? selectedPump.fuelTypes.join(", ")
                        : selectedPump.fuelType || "Unknown"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gift Modal */}
      {showGiftModal && (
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
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "24px",
              width: "90%",
              maxWidth: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                marginBottom: "20px",
                color: "#111827",
              }}
            >
              Create New Gift
            </h2>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const imageFile = formData.get("image") as File;

                // Handle image conversion to base64 if file is selected
                let imageBase64 = null;
                if (imageFile && imageFile.size > 0) {
                  try {
                    imageBase64 = await new Promise<string>(
                      (resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result as string);
                        reader.onerror = reject;
                        reader.readAsDataURL(imageFile);
                      }
                    );
                  } catch (error) {
                    console.error("Error converting image to base64:", error);
                    showNotification("error", "Failed to process image");
                    return;
                  }
                }

                const giftData = {
                  name: formData.get("name"),
                  description: formData.get("description"),
                  pointsRequired: parseInt(
                    formData.get("pointsRequired") as string
                  ),
                  value: 0, // Default value
                  category: "PRODUCT", // Default category
                  isActive: true,
                  stock: 100, // Default stock
                  imageBase64: imageBase64,
                };

                try {
                  const token = localStorage.getItem("authToken");
                  console.log("🔧 Creating gift:", giftData);

                  const response = await fetch("http://localhost:8000/gifts", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                      "X-Request-Name": "Create-New-Gift",
                    },
                    body: JSON.stringify(giftData),
                  });

                  if (response.ok) {
                    const data = await response.json();
                    console.log("✅ Gift created successfully:", data);

                    // Add the new gift to the local state
                    setGifts([...gifts, data]);
                    setShowGiftModal(false);
                    showNotification(
                      "success",
                      `Gift "${giftData.name}" created successfully!`
                    );
                  } else {
                    const errorData = await response.json();
                    console.error("❌ Failed to create gift:", errorData);
                    showNotification(
                      "error",
                      errorData.message || "Failed to create gift"
                    );
                  }
                } catch (error) {
                  console.error("Error creating gift:", error);
                  showNotification("error", "Failed to create gift");
                }
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Gift Name
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter gift name"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Description
                  </label>
                  <textarea
                    name="description"
                    required
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                      resize: "vertical",
                    }}
                    placeholder="Describe the gift"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Points Required
                  </label>
                  <input
                    name="pointsRequired"
                    type="number"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter points required"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Gift Image
                  </label>
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "24px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowGiftModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#f59e0b",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Create Gift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Pump Modal */}
      {showAddPumpModal && (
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
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "24px",
              width: "90%",
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                marginBottom: "20px",
                color: "#111827",
              }}
            >
              Add New Pump
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const fuelTypes = formData.getAll("fuelTypes");

                if (fuelTypes.length === 0) {
                  showNotification(
                    "error",
                    "Please select at least one fuel type"
                  );
                  return;
                }

                const pumpData = {
                  name: formData.get("name"),
                  fuelTypes: fuelTypes,
                  location: formData.get("location"),
                  capacity: formData.get("capacity"),
                  supervisorId: formData.get("supervisorId"),
                };
                handleAddNewPump(pumpData);
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Pump Name
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter pump name (e.g., Pump 1)"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Fuel Types (Select Multiple)
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    {["PETROL", "DIESEL", "CNG", "LPG"].map((fuelType) => (
                      <label
                        key={fuelType}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "8px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "6px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          backgroundColor: "white",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#3b82f6";
                          e.currentTarget.style.backgroundColor = "#f8fafc";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#d1d5db";
                          e.currentTarget.style.backgroundColor = "white";
                        }}
                      >
                        <input
                          type="checkbox"
                          name="fuelTypes"
                          value={fuelType}
                          style={{
                            width: "16px",
                            height: "16px",
                            accentColor: "#3b82f6",
                          }}
                        />
                        <span style={{ fontSize: "14px", fontWeight: "500" }}>
                          {fuelType}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#6b7280",
                      margin: "0",
                      fontStyle: "italic",
                    }}
                  >
                    Select one or more fuel types this pump can dispense
                  </p>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Location
                  </label>
                  <input
                    name="location"
                    type="text"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter pump location (e.g., Bay 1, Bay 2)"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Capacity (Liters)
                  </label>
                  <input
                    name="capacity"
                    type="number"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter capacity in liters"
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Assign Supervisor
                  </label>
                  <select
                    name="supervisorId"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="">Select Supervisor</option>
                    {supervisors.map((supervisor) => {
                      const supervisorId = supervisor.id || supervisor._id;
                      const supervisorName =
                        supervisor.firstName && supervisor.lastName
                          ? `${supervisor.firstName} ${supervisor.lastName}`
                          : supervisor.name || supervisor.email;
                      return (
                        <option key={supervisorId} value={supervisorId}>
                          {supervisorName} ({supervisor.email})
                        </option>
                      );
                    })}
                  </select>
                  {supervisors.length === 0 && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#6b7280",
                        margin: "4px 0 0 0",
                        fontStyle: "italic",
                      }}
                    >
                      No supervisors available. Create a supervisor first in
                      User Management.
                    </p>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "24px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAddPumpModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Add Pump
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Supervisor Modal */}
      {showEditSupervisorModal && selectedPumpForEdit && (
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
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "24px",
              width: "90%",
              maxWidth: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                marginBottom: "20px",
                color: "#111827",
              }}
            >
              Edit Supervisor - {selectedPumpForEdit.name}
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const supervisorData = {
                  supervisorId: formData.get("supervisorId"),
                };
                handleUpdateSupervisor(supervisorData);
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Current Supervisor
                  </label>
                  <div
                    style={{
                      padding: "8px 12px",
                      backgroundColor: "#f3f4f6",
                      borderRadius: "6px",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    {selectedPumpForEdit.supervisorName || "Unassigned"}
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    Select New Supervisor
                  </label>
                  <select
                    name="supervisorId"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="">Select Supervisor</option>
                    {supervisors.map((supervisor) => {
                      const supervisorId = supervisor.id || supervisor._id;
                      const supervisorName =
                        supervisor.firstName && supervisor.lastName
                          ? `${supervisor.firstName} ${supervisor.lastName}`
                          : supervisor.name || supervisor.email;
                      return (
                        <option key={supervisorId} value={supervisorId}>
                          {supervisorName} ({supervisor.email})
                        </option>
                      );
                    })}
                  </select>
                  {supervisors.length === 0 && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#6b7280",
                        margin: "4px 0 0 0",
                        fontStyle: "italic",
                      }}
                    >
                      No supervisors available. Create a supervisor first in
                      User Management.
                    </p>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "24px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowEditSupervisorModal(false);
                    setSelectedPumpForEdit(null);
                  }}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Update Supervisor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
