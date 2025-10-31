"use client";

import React, { useState, useEffect } from "react";
import { apiService } from "../../../services/api";

export default function RewardsPage() {
  const [rewards, setRewards] = useState<any[]>([]);
  const [gifts, setGifts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingReward, setSavingReward] = useState(false);
  const [deletingReward, setDeletingReward] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Modal states
  const [showAddRewardModal, setShowAddRewardModal] = useState(false);
  const [showEditRewardModal, setShowEditRewardModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState<any>(null);
  const [showCustomerDetailsModal, setShowCustomerDetailsModal] =
    useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Form states
  const [newReward, setNewReward] = useState({
    name: "",
    description: "",
    points: 0,
    value: 0,
    type: "Discount",
    status: "Active",
    total: 0,
    image: null as File | null,
  });

  const [editReward, setEditReward] = useState({
    name: "",
    description: "",
    points: 0,
    value: 0,
    type: "Discount",
    status: "Active",
    total: 0,
    image: null as File | null,
  });

  // Table states
  const [currentPage, setCurrentPage] = useState(1);
  const [customersPerPage, setCustomersPerPage] = useState(10);
  const [sortField, setSortField] = useState("points");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [dateFilter, setDateFilter] = useState({
    startDate: "",
    endDate: "",
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Helper function to map backend Gift to frontend Reward format
  const mapGiftToReward = (gift: any): any => {
    // Map category to type
    const categoryToType: { [key: string]: string } = {
      BEVERAGE: "Service",
      SERVICE: "Service",
      PRODUCT: "Discount",
      VOUCHER: "Voucher",
    };

    return {
      id: gift._id || gift.id,
      name: gift.name,
      description: gift.description,
      points: gift.pointsRequired,
      type: categoryToType[gift.category] || "Discount",
      status: gift.isActive ? "Active" : "Inactive",
      total: gift.stock || 0,
      redeemed: 0, // This would come from transactions if available
      category: gift.category,
      value: gift.value,
      isActive: gift.isActive,
      stock: gift.stock,
    };
  };

  // Helper function to map frontend Reward to backend Gift format
  const mapRewardToGift = (reward: any): any => {
    // Map type to category
    const typeToCategory: { [key: string]: string } = {
      Discount: "PRODUCT",
      Service: "SERVICE",
      Voucher: "VOUCHER",
      Points: "PRODUCT",
    };

    return {
      name: reward.name,
      description: reward.description,
      pointsRequired: reward.points,
      category: typeToCategory[reward.type] || "PRODUCT",
      value: reward.value || 0,
      isActive: reward.status === "Active",
      stock: reward.total || 0,
    };
  };

  // Fetch rewards (gifts) and customers from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        // Fetch gifts from backend API
        const response = await fetch("http://localhost:8000/gifts", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Request-Name": "Get-All-Gifts",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log("🔧 Gifts API Response:", data);

          // Handle different response formats
          let giftsArray = [];
          if (data.gifts) {
            giftsArray = data.gifts;
          } else if (data.data) {
            giftsArray = data.data;
          } else if (Array.isArray(data)) {
            giftsArray = data;
          }

          // Map gifts to rewards format
          const mappedRewards = giftsArray.map(mapGiftToReward);
          setRewards(mappedRewards);
          setGifts(giftsArray);
          console.log("✅ Fetched gifts:", giftsArray.length);
        } else {
          console.error("❌ Failed to fetch gifts:", response.status);
          setError("Failed to fetch gifts");
        }

        // Fetch customers using API service
        const customersData = await apiService.getCustomers();
        setCustomers(customersData);
        console.log("✅ Fetched customers:", customersData.length);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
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

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Platinum":
        return "#8b5cf6";
      case "Gold":
        return "#f59e0b";
      case "Silver":
        return "#6b7280";
      case "Bronze":
        return "#cd7f32";
      default:
        return "#6b7280";
    }
  };

  const getTierBg = (tier: string) => {
    switch (tier) {
      case "Platinum":
        return "#f3e8ff";
      case "Gold":
        return "#fef3c7";
      case "Silver":
        return "#f3f4f6";
      case "Bronze":
        return "#fef7ed";
      default:
        return "#f3f4f6";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Discount":
        return "#10b981";
      case "Service":
        return "#3b82f6";
      case "Voucher":
        return "#8b5cf6";
      case "Points":
        return "#f59e0b";
      default:
        return "#6b7280";
    }
  };

  const getTypeBg = (type: string) => {
    switch (type) {
      case "Discount":
        return "#dcfce7";
      case "Service":
        return "#dbeafe";
      case "Voucher":
        return "#f3e8ff";
      case "Points":
        return "#fef3c7";
      default:
        return "#f3f4f6";
    }
  };

  // Helper function to show notifications
  const showNotification = (
    type: "success" | "error" | "info",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Helper functions
  const handleAddReward = () => {
    setShowAddRewardModal(true);
    setNewReward({
      name: "",
      description: "",
      points: 0,
      value: 0,
      type: "Discount",
      status: "Active",
      total: 0,
      image: null,
    });
  };

  const handleEditReward = (reward: any) => {
    setSelectedReward(reward);
    setEditReward({
      name: reward.name,
      description: reward.description,
      points: reward.points,
      value: reward.value || 0,
      type: reward.type,
      status: reward.status,
      total: reward.total,
      image: null,
    });
    setShowEditRewardModal(true);
  };

  const handleSaveReward = async () => {
    try {
      setSavingReward(true);
      setError(null);
      const token = localStorage.getItem("authToken");

      if (showAddRewardModal) {
        // Create new reward/gift
        const giftData = mapRewardToGift(newReward);
        console.log("🔧 Creating new gift:", giftData);

        const response = await fetch("http://localhost:8000/gifts", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Request-Name": "Create-New-Gift",
          },
          body: JSON.stringify(giftData),
        });

        if (response.ok) {
          const data = await response.json();
          console.log("✅ Gift created successfully:", data);

          // Map the created gift to reward format and add to state
          const mappedReward = mapGiftToReward(data);
          setRewards([...rewards, mappedReward]);
          setGifts([...gifts, data]);

          // Reset form
          setNewReward({
            name: "",
            description: "",
            points: 0,
            value: 0,
            type: "Discount",
            status: "Active",
            total: 0,
            image: null,
          });

          // Close modal and show success notification
          setShowAddRewardModal(false);
          showNotification(
            "success",
            `Reward "${newReward.name}" created successfully!`
          );
        } else {
          const errorData = await response.json();
          console.error("❌ Failed to create gift:", errorData);
          showNotification(
            "error",
            errorData.message || "Failed to create reward"
          );
          setError(errorData.message || "Failed to create reward");
        }
      } else if (showEditRewardModal && selectedReward) {
        // Update existing reward/gift
        const giftId = selectedReward.id || selectedReward._id;
        const giftData = mapRewardToGift(editReward);
        console.log("🔧 Updating gift:", giftId, giftData);

        const response = await fetch(`http://localhost:8000/gifts/${giftId}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Request-Name": "Update-Gift",
          },
          body: JSON.stringify(giftData),
        });

        if (response.ok) {
          const data = await response.json();
          console.log("✅ Gift updated successfully:", data);

          // Map the updated gift to reward format and update state
          const mappedReward = mapGiftToReward(data);
          setRewards(rewards.map((r) => (r.id === giftId ? mappedReward : r)));
          setGifts(gifts.map((g) => ((g._id || g.id) === giftId ? data : g)));

          // Close modal and show success notification
          setShowEditRewardModal(false);
          setSelectedReward(null);
          showNotification(
            "success",
            `Reward "${editReward.name}" updated successfully!`
          );
        } else {
          const errorData = await response.json();
          console.error("❌ Failed to update gift:", errorData);
          showNotification(
            "error",
            errorData.message || "Failed to update reward"
          );
          setError(errorData.message || "Failed to update reward");
        }
      }
    } catch (error) {
      console.error("❌ Error saving reward:", error);
      showNotification("error", "Failed to save reward");
      setError("Failed to save reward");
    } finally {
      setSavingReward(false);
    }
  };

  const handleDeleteReward = async (reward: any) => {
    try {
      const giftId = reward.id || reward._id;
      if (!giftId) {
        showNotification("error", "Invalid reward ID");
        return;
      }

      // Confirmation dialog (keep alert as requested)
      if (
        !window.confirm(
          `Are you sure you want to delete reward "${reward.name}"? This action cannot be undone.`
        )
      ) {
        return;
      }

      setDeletingReward(giftId);
      const token = localStorage.getItem("authToken");
      console.log("🔧 Deleting gift:", giftId);

      const response = await fetch(`http://localhost:8000/gifts/${giftId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Request-Name": "Delete-Gift",
        },
      });

      if (response.ok) {
        console.log("✅ Gift deleted successfully");

        // Remove reward from local state
        const updatedRewards = rewards.filter((r) => r.id !== giftId);
        setRewards(updatedRewards);
        const updatedGifts = gifts.filter((g) => (g._id || g.id) !== giftId);
        setGifts(updatedGifts);

        showNotification(
          "success",
          `Reward "${reward.name}" deleted successfully!`
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to delete gift:", errorData);
        showNotification(
          "error",
          errorData.message || "Failed to delete reward"
        );
      }
    } catch (error) {
      console.error("❌ Error deleting reward:", error);
      showNotification("error", "Failed to delete reward");
    } finally {
      setDeletingReward(null);
    }
  };

  const handleCustomerClick = (customer: any) => {
    setSelectedCustomer(customer);
    setShowCustomerDetailsModal(true);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    if (dateFilter.startDate && dateFilter.endDate) {
      const customerDate = new Date(customer.lastActivity);
      const startDate = new Date(dateFilter.startDate);
      const endDate = new Date(dateFilter.endDate);
      return customerDate >= startDate && customerDate <= endDate;
    }
    return true;
  });

  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    const aValue = a[sortField as keyof typeof a];
    const bValue = b[sortField as keyof typeof b];

    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortOrder === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedCustomers.length / customersPerPage);
  const startIndex = (currentPage - 1) * customersPerPage;
  const endIndex = startIndex + customersPerPage;
  const currentCustomers = sortedCustomers.slice(startIndex, endIndex);

  const totalPoints = customers.reduce((acc, c) => acc + c.points, 0);
  const activeRewards = rewards.filter((r) => r.status === "Active").length;
  const totalRedemptions = rewards.reduce((acc, r) => acc + r.redeemed, 0);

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
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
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
              Rewards Program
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
              Manage loyalty program and rewards
            </p>
          </div>

          <button
            onClick={handleAddReward}
            style={{
              padding: "10px 20px",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
              height: "fit-content",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(59, 130, 246, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#3b82f6";
              e.currentTarget.style.transform = "translateY(0px)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <span className="material-icons" style={{ fontSize: "18px" }}>
              add
            </span>
            Add New Reward
          </button>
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
                  card_giftcard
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
                  Active
                </span>
                <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                  rewards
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
                Active Rewards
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
                {activeRewards}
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
                  star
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
                  Total
                </span>
                <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                  points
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
                Total Points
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
                {totalPoints?.toLocaleString() || "0"}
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
                  redeem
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
                  Redeemed
                </span>
                <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                  rewards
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
                Redemptions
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
                {totalRedemptions}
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
                  Members
                </span>
                <p style={{ color: "#6b7280", fontSize: "10px", margin: "0" }}>
                  enrolled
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
                Program Members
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
                {customers.length}
              </p>
            </div>
          </div>
        </div>

        {/* Rewards Grid */}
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
              Available Rewards
            </h3>
          </div>
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              overflow: "hidden",
              border: "1px solid #e5e7eb",
              width: "100%",
              maxWidth: "100%",
              overflowX: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f9fafb" }}>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Reward
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Type
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Points
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Status
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Total Available
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "12px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rewards.map((reward, index) => (
                  <tr
                    key={reward.id}
                    style={{
                      borderBottom:
                        index < rewards.length - 1
                          ? "1px solid #f3f4f6"
                          : "none",
                      cursor: "pointer",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f9fafb";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "white";
                    }}
                    onClick={() => handleEditReward(reward)}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <div>
                        <div
                          style={{
                            fontWeight: "500",
                            color: "#111827",
                            marginBottom: "4px",
                          }}
                        >
                          {reward.name}
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                          }}
                        >
                          {reward.description}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "500",
                          backgroundColor: getTypeBg(reward.type),
                          color: getTypeColor(reward.type),
                        }}
                      >
                        {reward.type}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontWeight: "500", color: "#111827" }}>
                        {reward.points}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "500",
                          backgroundColor:
                            reward.status === "Active" ? "#dcfce7" : "#f3f4f6",
                          color:
                            reward.status === "Active" ? "#16a34a" : "#6b7280",
                        }}
                      >
                        {reward.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontWeight: "500", color: "#111827" }}>
                        {reward.total}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditReward(reward);
                          }}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            fontSize: "12px",
                            fontWeight: "500",
                            cursor: "pointer",
                            transition: "background-color 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#2563eb";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#3b82f6";
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteReward(reward);
                          }}
                          disabled={
                            deletingReward === (reward.id || reward._id)
                          }
                          style={{
                            padding: "6px 12px",
                            backgroundColor:
                              deletingReward === (reward.id || reward._id)
                                ? "#9ca3af"
                                : "#dc2626",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            fontSize: "12px",
                            fontWeight: "500",
                            cursor:
                              deletingReward === (reward.id || reward._id)
                                ? "not-allowed"
                                : "pointer",
                            transition: "background-color 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            opacity:
                              deletingReward === (reward.id || reward._id)
                                ? 0.7
                                : 1,
                          }}
                          onMouseEnter={(e) => {
                            if (deletingReward !== (reward.id || reward._id)) {
                              e.currentTarget.style.backgroundColor = "#b91c1c";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (deletingReward !== (reward.id || reward._id)) {
                              e.currentTarget.style.backgroundColor = "#dc2626";
                            }
                          }}
                        >
                          {deletingReward === (reward.id || reward._id) && (
                            <div
                              style={{
                                width: "12px",
                                height: "12px",
                                border: "2px solid white",
                                borderTop: "2px solid transparent",
                                borderRadius: "50%",
                                animation: "spin 1s linear infinite",
                              }}
                            />
                          )}
                          {deletingReward === (reward.id || reward._id)
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Tiers - Modern Table */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
            border: "1px solid #e5e7eb",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden",
          }}
        >
          {/* Table Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <h3
                style={{
                  fontSize: "20px",
                  fontWeight: "600",
                  color: "#111827",
                  margin: "0 0 4px 0",
                }}
              >
                Customer Tiers
              </h3>
              <p
                style={{
                  fontSize: "14px",
                  color: "#6b7280",
                  margin: "0",
                }}
              >
                Manage customer loyalty tiers and points
              </p>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              {/* Date Filter */}
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "12px",
                    color: "#6b7280",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span className="material-icons" style={{ fontSize: "16px" }}>
                    date_range
                  </span>
                  Filter by Date
                </button>

                {showDatePicker && (
                  <div
                    style={{
                      position: "absolute",
                      top: "40px",
                      right: "0",
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "16px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                      zIndex: 1000,
                      minWidth: "300px",
                    }}
                  >
                    <div style={{ marginBottom: "12px" }}>
                      <label
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "4px",
                          display: "block",
                        }}
                      >
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={dateFilter.startDate}
                        onChange={(e) =>
                          setDateFilter({
                            ...dateFilter,
                            startDate: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                      <label
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "4px",
                          display: "block",
                        }}
                      >
                        End Date
                      </label>
                      <input
                        type="date"
                        value={dateFilter.endDate}
                        onChange={(e) =>
                          setDateFilter({
                            ...dateFilter,
                            endDate: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "12px",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => {
                          setDateFilter({ startDate: "", endDate: "" });
                          setShowDatePicker(false);
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#f3f4f6",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Clear
                      </button>
                      <button
                        onClick={() => setShowDatePicker(false)}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#3b82f6",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>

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
                  people
                </span>
                <span>
                  {currentCustomers.length} of {customers.length} customers
                </span>
              </div>
            </div>
          </div>

          {/* Modern Table */}
          <div
            style={{
              width: "100%",
              maxWidth: "100%",
              overflowX: "auto",
              overflowY: "hidden",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "800px",
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: "#f9fafb",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() => handleSort("name")}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      Customer
                      <span
                        className="material-icons"
                        style={{ fontSize: "16px" }}
                      >
                        {sortField === "name"
                          ? sortOrder === "asc"
                            ? "keyboard_arrow_up"
                            : "keyboard_arrow_down"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() => handleSort("tier")}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      Tier
                      <span
                        className="material-icons"
                        style={{ fontSize: "16px" }}
                      >
                        {sortField === "tier"
                          ? sortOrder === "asc"
                            ? "keyboard_arrow_up"
                            : "keyboard_arrow_down"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "right",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() => handleSort("points")}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: "6px",
                      }}
                    >
                      Points
                      <span
                        className="material-icons"
                        style={{ fontSize: "16px" }}
                      >
                        {sortField === "points"
                          ? sortOrder === "asc"
                            ? "keyboard_arrow_up"
                            : "keyboard_arrow_down"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "right",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() => handleSort("transactions")}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: "6px",
                      }}
                    >
                      Transactions
                      <span
                        className="material-icons"
                        style={{ fontSize: "16px" }}
                      >
                        {sortField === "transactions"
                          ? sortOrder === "asc"
                            ? "keyboard_arrow_up"
                            : "keyboard_arrow_down"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "left",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() => handleSort("lastActivity")}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      Last Activity
                      <span
                        className="material-icons"
                        style={{ fontSize: "16px" }}
                      >
                        {sortField === "lastActivity"
                          ? sortOrder === "asc"
                            ? "keyboard_arrow_up"
                            : "keyboard_arrow_down"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    style={{
                      padding: "12px 16px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#374151",
                      borderBottom: "2px solid #e5e7eb",
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {currentCustomers.map((customer, index) => (
                  <tr
                    key={customer.id}
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      transition: "background-color 0.2s ease",
                      backgroundColor: "white",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f9fafb";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "white";
                    }}
                  >
                    {/* Customer */}
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: "14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            backgroundColor: "#e0e7ff",
                            borderRadius: "8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: "0",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "14px",
                              fontWeight: "bold",
                              color: "#4f46e5",
                            }}
                          >
                            {customer.name
                              ? customer.name
                                  .split(" ")
                                  .map((n: string) => n[0])
                                  .join("")
                              : "N/A"}
                          </span>
                        </div>
                        <div style={{ minWidth: "0" }}>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "500",
                              color: "#111827",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {customer.name}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#6b7280",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {customer.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Tier */}
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                      }}
                    >
                      <span
                        style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "500",
                          backgroundColor: getTierBg(customer.tier),
                          color: getTierColor(customer.tier),
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <span
                          className="material-icons"
                          style={{ fontSize: "14px" }}
                        >
                          {customer.tier === "Platinum"
                            ? "diamond"
                            : customer.tier === "Gold"
                            ? "star"
                            : customer.tier === "Silver"
                            ? "star_half"
                            : "star_border"}
                        </span>
                        {customer.tier}
                      </span>
                    </td>

                    {/* Points */}
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: "14px",
                        textAlign: "right",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "2px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "#111827",
                          }}
                        >
                          {customer.points?.toLocaleString() || "0"}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                          }}
                        >
                          points
                        </span>
                      </div>
                    </td>

                    {/* Transactions */}
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: "14px",
                        textAlign: "right",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "2px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "#111827",
                          }}
                        >
                          {customer.transactions}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                          }}
                        >
                          transactions
                        </span>
                      </div>
                    </td>

                    {/* Last Activity */}
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: "14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "2px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "14px",
                            color: "#111827",
                            fontWeight: "500",
                          }}
                        >
                          {new Date(customer.lastActivity).toLocaleDateString()}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                          }}
                        >
                          {new Date(customer.lastActivity).toLocaleTimeString()}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          justifyContent: "center",
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCustomerClick(customer);
                          }}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "12px",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#2563eb";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#3b82f6";
                          }}
                        >
                          <span
                            className="material-icons"
                            style={{ fontSize: "14px" }}
                          >
                            visibility
                          </span>
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "20px",
                paddingTop: "16px",
                borderTop: "1px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "14px",
                    color: "#6b7280",
                  }}
                >
                  Items per page:
                </span>
                <select
                  value={customersPerPage}
                  onChange={(e) => setCustomersPerPage(Number(e.target.value))}
                  style={{
                    padding: "4px 8px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "14px",
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: currentPage === 1 ? "#f3f4f6" : "#3b82f6",
                    color: currentPage === 1 ? "#9ca3af" : "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <span className="material-icons" style={{ fontSize: "16px" }}>
                    chevron_left
                  </span>
                  Previous
                </button>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum =
                      Math.max(1, Math.min(totalPages - 4, currentPage - 2)) +
                      i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        style={{
                          padding: "8px 12px",
                          backgroundColor:
                            currentPage === pageNum ? "#1d4ed8" : "#f3f4f6",
                          color: currentPage === pageNum ? "white" : "#374151",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: currentPage === pageNum ? "600" : "500",
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  style={{
                    padding: "8px 12px",
                    backgroundColor:
                      currentPage === totalPages ? "#f3f4f6" : "#3b82f6",
                    color: currentPage === totalPages ? "#9ca3af" : "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  Next
                  <span className="material-icons" style={{ fontSize: "16px" }}>
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Gifts Section */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb",
            marginBottom: "24px",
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
            <div>
              <h2
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#111827",
                  margin: "0 0 4px 0",
                }}
              >
                Gifts Management
              </h2>
              <p
                style={{
                  fontSize: "14px",
                  color: "#6b7280",
                  margin: "0",
                }}
              >
                Manage gifts and rewards from supervisor dashboard
              </p>
            </div>
          </div>

          {gifts.length > 0 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "16px",
              }}
            >
              {gifts.map((gift, index) => (
                <div
                  key={gift.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "12px",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#111827",
                        margin: "0",
                      }}
                    >
                      {gift.name}
                    </h3>
                    <span
                      style={{
                        padding: "4px 8px",
                        backgroundColor: "#dbeafe",
                        color: "#1d4ed8",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      {gift.pointsRequired} pts
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      margin: "0 0 12px 0",
                      lineHeight: "1.4",
                    }}
                  >
                    {gift.description}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "12px",
                      color: "#6b7280",
                    }}
                  >
                    <span>Stock: {gift.stock}</span>
                    <span>Category: {gift.category}</span>
                  </div>

                  {gift.image && (
                    <div
                      style={{
                        marginTop: "12px",
                        textAlign: "center",
                      }}
                    >
                      <img
                        src={gift.image}
                        alt={gift.name}
                        style={{
                          maxWidth: "100%",
                          maxHeight: "120px",
                          borderRadius: "4px",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "40px 20px",
                color: "#6b7280",
              }}
            >
              <span
                className="material-icons"
                style={{
                  fontSize: "48px",
                  color: "#d1d5db",
                  marginBottom: "16px",
                }}
              >
                card_giftcard
              </span>
              <p style={{ margin: "0", fontSize: "16px" }}>
                No gifts available
              </p>
              <p style={{ margin: "4px 0 0 0", fontSize: "14px" }}>
                Gifts will appear here when created in supervisor dashboard
              </p>
            </div>
          )}
        </div>

        {/* Add/Edit Reward Modal */}
        {(showAddRewardModal || showEditRewardModal) && (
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
                boxShadow: "0 20px 25px rgba(0, 0, 0, 0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "20px",
                }}
              >
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "#111827",
                    margin: "0",
                  }}
                >
                  {showAddRewardModal ? "Add New Reward" : "Edit Reward"}
                </h3>
                <button
                  onClick={() => {
                    if (!savingReward) {
                      setShowAddRewardModal(false);
                      setShowEditRewardModal(false);
                      setSelectedReward(null);
                    }
                  }}
                  disabled={savingReward}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#f3f4f6",
                    color: "#6b7280",
                    cursor: savingReward ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: savingReward ? 0.5 : 1,
                  }}
                >
                  <span className="material-icons" style={{ fontSize: "18px" }}>
                    close
                  </span>
                </button>
              </div>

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
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "6px",
                      display: "block",
                    }}
                  >
                    Reward Name
                  </label>
                  <input
                    type="text"
                    value={
                      showEditRewardModal ? editReward.name : newReward.name
                    }
                    onChange={(e) => {
                      if (showEditRewardModal) {
                        setEditReward({ ...editReward, name: e.target.value });
                      } else {
                        setNewReward({ ...newReward, name: e.target.value });
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                    placeholder="Enter reward name"
                  />
                </div>

                <div>
                  <label
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "6px",
                      display: "block",
                    }}
                  >
                    Description
                  </label>
                  <textarea
                    value={
                      showEditRewardModal
                        ? editReward.description
                        : newReward.description
                    }
                    onChange={(e) => {
                      if (showEditRewardModal) {
                        setEditReward({
                          ...editReward,
                          description: e.target.value,
                        });
                      } else {
                        setNewReward({
                          ...newReward,
                          description: e.target.value,
                        });
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                      minHeight: "80px",
                      resize: "vertical",
                    }}
                    placeholder="Enter reward description"
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "6px",
                        display: "block",
                      }}
                    >
                      Points Required
                    </label>
                    <input
                      type="number"
                      value={
                        showEditRewardModal
                          ? editReward.points
                          : newReward.points
                      }
                      onChange={(e) => {
                        if (showEditRewardModal) {
                          setEditReward({
                            ...editReward,
                            points: parseInt(e.target.value) || 0,
                          });
                        } else {
                          setNewReward({
                            ...newReward,
                            points: parseInt(e.target.value) || 0,
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "6px",
                        display: "block",
                      }}
                    >
                      Value (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={
                        showEditRewardModal ? editReward.value : newReward.value
                      }
                      onChange={(e) => {
                        if (showEditRewardModal) {
                          setEditReward({
                            ...editReward,
                            value: parseFloat(e.target.value) || 0,
                          });
                        } else {
                          setNewReward({
                            ...newReward,
                            value: parseFloat(e.target.value) || 0,
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "6px",
                      display: "block",
                    }}
                  >
                    Type
                  </label>
                  <select
                    value={
                      showEditRewardModal ? editReward.type : newReward.type
                    }
                    onChange={(e) => {
                      if (showEditRewardModal) {
                        setEditReward({
                          ...editReward,
                          type: e.target.value,
                        });
                      } else {
                        setNewReward({ ...newReward, type: e.target.value });
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  >
                    <option value="Discount">Discount</option>
                    <option value="Service">Service</option>
                    <option value="Voucher">Voucher</option>
                    <option value="Points">Points</option>
                  </select>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "6px",
                        display: "block",
                      }}
                    >
                      Status
                    </label>
                    <select
                      value={
                        showEditRewardModal
                          ? editReward.status
                          : newReward.status
                      }
                      onChange={(e) => {
                        if (showEditRewardModal) {
                          setEditReward({
                            ...editReward,
                            status: e.target.value,
                          });
                        } else {
                          setNewReward({
                            ...newReward,
                            status: e.target.value,
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#374151",
                        marginBottom: "6px",
                        display: "block",
                      }}
                    >
                      Total Available
                    </label>
                    <input
                      type="number"
                      value={
                        showEditRewardModal ? editReward.total : newReward.total
                      }
                      onChange={(e) => {
                        if (showEditRewardModal) {
                          setEditReward({
                            ...editReward,
                            total: parseInt(e.target.value) || 0,
                          });
                        } else {
                          setNewReward({
                            ...newReward,
                            total: parseInt(e.target.value) || 0,
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        fontSize: "14px",
                        boxSizing: "border-box",
                      }}
                      placeholder="0 (0 = unlimited)"
                    />
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "6px",
                      display: "block",
                    }}
                  >
                    Reward Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (showEditRewardModal) {
                        setEditReward({ ...editReward, image: file });
                      } else {
                        setNewReward({ ...newReward, image: file });
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#6b7280",
                      margin: "4px 0 0 0",
                    }}
                  >
                    Upload an image to make the reward more attractive
                  </p>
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
                  onClick={() => {
                    if (!savingReward) {
                      setShowAddRewardModal(false);
                      setShowEditRewardModal(false);
                      setSelectedReward(null);
                    }
                  }}
                  disabled={savingReward}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: savingReward ? "#9ca3af" : "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: savingReward ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                    opacity: savingReward ? 0.7 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!savingReward) {
                      e.currentTarget.style.backgroundColor = "#4b5563";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!savingReward) {
                      e.currentTarget.style.backgroundColor = "#6b7280";
                    }
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveReward}
                  disabled={savingReward}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: savingReward ? "#9ca3af" : "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: savingReward ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    opacity: savingReward ? 0.7 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!savingReward) {
                      e.currentTarget.style.backgroundColor = "#2563eb";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!savingReward) {
                      e.currentTarget.style.backgroundColor = "#3b82f6";
                    }
                  }}
                >
                  {savingReward && (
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
                  {savingReward
                    ? "Saving..."
                    : showAddRewardModal
                    ? "Add Reward"
                    : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Customer Details Modal */}
        {showCustomerDetailsModal && selectedCustomer && (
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
                boxShadow: "0 20px 25px rgba(0, 0, 0, 0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "20px",
                }}
              >
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "#111827",
                    margin: "0",
                  }}
                >
                  Customer Details
                </h3>
                <button
                  onClick={() => setShowCustomerDetailsModal(false)}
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

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "16px",
                  marginBottom: "20px",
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
                    Customer Name
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedCustomer.name}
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
                    Email
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedCustomer.email}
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
                    Phone
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedCustomer.phone}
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
                    Tier
                  </h4>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "500",
                      backgroundColor: getTierBg(selectedCustomer.tier),
                      color: getTierColor(selectedCustomer.tier),
                    }}
                  >
                    {selectedCustomer.tier}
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
                    Points
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedCustomer.points?.toLocaleString() || "0"}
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
                    Transactions
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedCustomer.transactions}
                  </p>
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
                  onClick={() => setShowCustomerDetailsModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#4b5563";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#6b7280";
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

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
    </div>
  );
}
