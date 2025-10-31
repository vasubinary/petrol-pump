"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Pagination from "@/components/ui/Pagination";

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [assignedPumps, setAssignedPumps] = useState<any[]>([]);
  const [loadingAssignedPumps, setLoadingAssignedPumps] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [userType, setUserType] = useState<"supervisor" | "employee" | null>(
    null
  );
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "OPERATOR",
    status: "ACTIVE",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Points editing states
  const [showEditPointsModal, setShowEditPointsModal] = useState(false);
  const [selectedUserForPoints, setSelectedUserForPoints] = useState<any>(null);
  const [newPoints, setNewPoints] = useState(0);

  // Helper function to extract MongoDB ObjectId
  const extractUserId = (user: any) => {
    // Check if user object exists
    if (!user || typeof user !== "object") {
      console.log("🔍 User object is undefined or invalid:", user);
      return null;
    }

    console.log("🔍 Extracting ID from user:", user);
    let userId = user.id || user._id;
    console.log("🔍 Initial userId:", userId);
    if (userId && typeof userId === "object" && userId.$oid) {
      userId = userId.$oid;
      console.log("🔍 Extracted from ObjectId:", userId);
    }
    console.log("🔍 Final userId:", userId);
    return userId;
  };

  // Function to fetch assigned pumps for a user
  const fetchAssignedPumps = async (userId: string) => {
    try {
      setLoadingAssignedPumps(true);
      const token = localStorage.getItem("authToken");
      console.log("🔧 Fetching assigned pumps for user:", userId);

      const response = await fetch("http://localhost:8000/pumps", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Request-Name": "Get-Assigned-Pumps",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("📊 Pumps API Response:", data);

        // Handle different response formats
        let pumps = [];
        if (data.pumps) {
          pumps = data.pumps;
        } else if (data.data) {
          pumps = data.data;
        } else if (Array.isArray(data)) {
          pumps = data;
        }

        // Filter pumps where supervisorId matches the user ID
        const userAssignedPumps = pumps.filter((pump: any) => {
          const pumpSupervisorId = pump.supervisorId;
          return pumpSupervisorId === userId;
        });

        console.log("🔧 Assigned pumps for user:", userAssignedPumps);
        setAssignedPumps(userAssignedPumps);
      } else {
        console.error("❌ Failed to fetch pumps:", response.status);
        setAssignedPumps([]);
      }
    } catch (error) {
      console.error("Error fetching assigned pumps:", error);
      setAssignedPumps([]);
    } finally {
      setLoadingAssignedPumps(false);
    }
  };

  // Helper function to get user initials safely
  const getUserInitials = (user: any) => {
    // Check if user object exists
    if (!user || typeof user !== "object") {
      return "U";
    }

    const firstName = user.firstName || user.name || "";
    const lastName = user.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim();

    if (fullName) {
      return fullName
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase();
    }

    // Fallback to email or ID
    if (user.email) {
      return user.email[0].toUpperCase();
    }

    return "U"; // Default fallback
  };

  // Helper function to get user display name safely
  const getUserDisplayName = (user: any) => {
    // Check if user object exists
    if (!user || typeof user !== "object") {
      return "Unknown User";
    }

    const firstName = user.firstName || "";
    const lastName = user.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim();

    if (fullName) {
      return fullName;
    }

    // Fallback to email or name
    if (user.email) {
      return user.email;
    }

    if (user.name) {
      return user.name;
    }

    return "Unknown User";
  };

  // Fetch users from API with pagination
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      // Build query parameters for pagination
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      });

      const url = `http://localhost:8000/users?${queryParams.toString()}`;
      console.log(`🌐 Making API request to: ${url}`);
      console.log(
        `🌐 Query params - page: ${currentPage}, limit: ${itemsPerPage}`
      );

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-Request-Name": "Get-All-Users",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log(
          "📊 RAW Users API Response:",
          JSON.stringify(data, null, 2)
        );
        console.log("📊 Requested Page:", currentPage, "Limit:", itemsPerPage);

        // Handle different response formats
        let validUsers = [];
        let paginationData = null;

        // Primary format: { success: true, data: { users: [...], pagination: {...} } }
        if (
          data.success &&
          data.data &&
          data.data.users &&
          data.data.pagination
        ) {
          console.log("✅ Using format: data.data.users");
          validUsers = Array.isArray(data.data.users)
            ? data.data.users.filter(
                (user: any) => user && typeof user === "object"
              )
            : [];
          paginationData = data.data.pagination;
        }
        // Secondary format: { data: { users: [...], pagination: {...} } }
        else if (data.data && data.data.users && data.data.pagination) {
          console.log("✅ Using format: data.data.users (no success flag)");
          validUsers = Array.isArray(data.data.users)
            ? data.data.users.filter(
                (user: any) => user && typeof user === "object"
              )
            : [];
          paginationData = data.data.pagination;
        }
        // Tertiary format: { users: [...], pagination: {...} }
        else if (data.users && data.pagination) {
          console.log("✅ Using format: data.users");
          validUsers = Array.isArray(data.users)
            ? data.users.filter((user: any) => user && typeof user === "object")
            : [];
          paginationData = data.pagination;
        }
        // Fallback format: { data: [...] }
        else if (data.data && Array.isArray(data.data)) {
          console.log("✅ Using format: data.data (array)");
          validUsers = data.data.filter(
            (user: any) => user && typeof user === "object"
          );
        }
        // Direct array format: [...]
        else if (Array.isArray(data)) {
          console.log("✅ Using format: direct array");
          validUsers = data.filter((user) => user && typeof user === "object");
        }
        // Fallback: check if data.data exists but isn't an array
        else if (data.data) {
          console.warn(
            "⚠️ data.data exists but format is unexpected:",
            typeof data.data
          );
          console.warn("⚠️ Full data structure:", data);
        } else {
          console.error("❌ Unknown response format!", data);
        }

        console.log("📋 Parsed users count:", validUsers.length);
        console.log("📋 Parsed users:", validUsers);
        console.log("📋 Pagination data:", paginationData);

        // Final validation before setting state
        if (validUsers.length === 0 && currentPage > 1) {
          console.error("❌ ERROR: Page 2+ returned 0 users!");
          console.error(
            "❌ Full response data:",
            JSON.stringify(data, null, 2)
          );
          console.error("❌ Checking if users are in a different location...");

          // Try to find users in any possible location
          if (data.data && data.data.users) {
            console.error("❌ data.data.users exists:", data.data.users);
          }
          if (data.users) {
            console.error("❌ data.users exists:", data.users);
          }
          if (data.data && Array.isArray(data.data)) {
            console.error("❌ data.data is array:", data.data);
          }
        }

        // Set users - this is critical
        console.log(`🔵 SETTING USERS STATE - Count: ${validUsers.length}`);
        setUsers(validUsers);

        // Double-check after a brief delay (for debugging)
        setTimeout(() => {
          console.log(
            `🔍 Post-setUsers check - Users in state should be: ${validUsers.length}`
          );
        }, 100);

        // Update pagination state from backend response
        if (paginationData) {
          const total = paginationData.total || 0;
          const calculatedPages =
            total > 0 ? Math.ceil(total / itemsPerPage) : 1;
          const backendPages = paginationData.pages || calculatedPages;

          console.log("📊 Backend pagination info:", {
            requestedPage: currentPage,
            requestedLimit: itemsPerPage,
            totalUsers: total,
            calculatedPages: calculatedPages,
            backendPages: backendPages,
            usersReturned: validUsers.length,
          });

          setTotalPages(Math.max(1, backendPages)); // Ensure at least 1 page
          setTotalUsers(total);

          // If current page exceeds total pages, reset to last valid page
          if (currentPage > backendPages && backendPages > 0) {
            console.log(
              `⚠️ Current page ${currentPage} exceeds total pages ${backendPages}, resetting to page ${backendPages}`
            );
            setCurrentPage(backendPages);
            return; // Exit early, useEffect will trigger another fetch
          }

          // If we're on a valid page but got 0 users, log a warning with full details
          if (
            currentPage <= backendPages &&
            validUsers.length === 0 &&
            total > 0
          ) {
            console.error(
              `❌ CRITICAL: Page ${currentPage} returned 0 users but total is ${total}!`
            );
            console.error("❌ Backend Response:", data);
            console.error("❌ Valid Users Array:", validUsers);
            console.error("❌ Pagination Data:", paginationData);
            console.error(
              "❌ Current State - Page:",
              currentPage,
              "Total Pages:",
              backendPages
            );

            // Try to debug what went wrong
            if (data.data) {
              console.error("❌ data.data structure:", data.data);
              if (data.data.users) {
                console.error("❌ data.data.users:", data.data.users);
                console.error(
                  "❌ data.data.users is array?",
                  Array.isArray(data.data.users)
                );
              }
            }
          }

          console.log("✅ Pagination state updated:", {
            currentPage,
            totalPages: backendPages,
            totalUsers: total,
            usersOnPage: validUsers.length,
          });
        } else {
          // Fallback to client-side calculation if no pagination data
          const calculatedPages =
            validUsers.length > 0
              ? Math.ceil(validUsers.length / itemsPerPage)
              : 1;
          console.warn(
            "⚠️ No pagination data from backend, using client-side calculation"
          );
          setTotalPages(calculatedPages);
          setTotalUsers(validUsers.length);
        }

        setError(null);

        // Log summary after state is updated
        const finalTotalPages = paginationData
          ? paginationData.pages ||
            Math.ceil((paginationData.total || 0) / itemsPerPage)
          : Math.ceil(validUsers.length / itemsPerPage);
        const finalTotalUsers = paginationData?.total || validUsers.length;
        console.log(
          `✅ Fetched ${
            validUsers.length
          } users for page ${currentPage} of ${finalTotalPages} (showing users ${
            (currentPage - 1) * itemsPerPage + 1
          } to ${Math.min(
            currentPage * itemsPerPage,
            finalTotalUsers
          )} of ${finalTotalUsers})`
        );
      } else {
        console.error("❌ Failed to fetch users, status:", response.status);
        setError("Failed to fetch users");
        setUsers([]);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to fetch users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log(
      `🔄 useEffect triggered - Page: ${currentPage}, ItemsPerPage: ${itemsPerPage}`
    );
    console.log(`🔄 About to fetch users for page ${currentPage}`);
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage]);

  // Debug effect to track state changes
  useEffect(() => {
    console.log(
      `📊 STATE UPDATE - users: ${users.length}, currentPage: ${currentPage}, totalPages: ${totalPages}, totalUsers: ${totalUsers}`
    );
  }, [users, currentPage, totalPages, totalUsers]);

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

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "#8b5cf6";
      case "SUPERVISOR":
        return "#3b82f6";
      case "OPERATOR":
        return "#10b981";
      case "CUSTOMER":
        return "#f59e0b";
      default:
        return "#6b7280";
    }
  };

  const getRoleBg = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "#f3e8ff";
      case "SUPERVISOR":
        return "#eff6ff";
      case "OPERATOR":
        return "#dcfce7";
      case "CUSTOMER":
        return "#fef3c7";
      default:
        return "#f3f4f6";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "#10b981";
      case "INACTIVE":
        return "#6b7280";
      case "SUSPENDED":
        return "#f59e0b";
      case "PENDING":
        return "#3b82f6";
      default:
        return "#6b7280";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "#dcfce7";
      case "INACTIVE":
        return "#f3f4f6";
      case "SUSPENDED":
        return "#fef3c7";
      case "PENDING":
        return "#dbeafe";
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

  // Pagination logic - users are already paginated by backend
  // Backend returns only the users for the current page, so we use them directly
  const validUsers = users.filter((user) => {
    const isValid = user && typeof user === "object";
    if (!isValid) {
      console.warn("⚠️ Invalid user object filtered out:", user);
    }
    return isValid;
  });
  const currentUsers = validUsers; // Backend already returns the correct page
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + currentUsers.length;

  // Debug: log actual user IDs
  if (currentUsers.length > 0) {
    console.log(
      "📋 User IDs on current page:",
      currentUsers.map((u: any) => u.id || u._id)
    );
  } else {
    console.warn("⚠️ WARNING: currentUsers array is empty!");
    console.warn("⚠️ Raw users array:", users);
  }

  const handlePageChange = (page: number) => {
    // Ensure page is within valid range
    const validPage = Math.max(1, Math.min(page, totalPages));
    if (validPage !== page) {
      console.log(`⚠️ Invalid page ${page}, adjusting to ${validPage}`);
    }
    setCurrentPage(validPage);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const handleAddUser = (type: "supervisor" | "employee") => {
    setUserType(type);
    setShowAddUserModal(true);
  };

  const handleUserClick = (user: any) => {
    setSelectedUser(user);
    setShowUserDetails(true);
    // Fetch assigned pumps for this user
    const userId = extractUserId(user);
    if (userId) {
      fetchAssignedPumps(userId);
    }
  };

  const handleAddNewUser = async (userData: any) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:8000/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Request-Name": "Create-New-User",
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ User created successfully:", data);

        // Handle different response formats
        let newUser = null;
        if (data) {
          newUser = data;
        } else if (data.data) {
          newUser = data.data;
        }

        if (newUser && typeof newUser === "object") {
          // Refetch users to update pagination
          await fetchUsers();
          setShowAddUserModal(false);
          showNotification(
            "success",
            `User with role ${userData.role} added successfully!`
          );
        } else {
          showNotification(
            "error",
            "User created but response format unexpected"
          );
        }
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to create user:", errorData);
        showNotification("error", errorData.message || "Failed to add user");
      }
    } catch (error) {
      console.error("Error adding user:", error);
      showNotification("error", "Failed to add user");
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    console.log("🔧 Editing user:", selectedUser);
    console.log("🔧 User ID:", selectedUser.id || selectedUser._id);

    try {
      const token = localStorage.getItem("authToken");
      const userId = extractUserId(selectedUser);
      console.log("🔧 Final User ID:", userId);

      if (!userId) {
        console.error("❌ No user ID found!");
        showNotification("error", "User ID not found");
        return;
      }

      const response = await fetch(`http://localhost:8000/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Edit user response:", data);
        setUsers(
          users.map((u) =>
            extractUserId(u) === extractUserId(selectedUser) ? data : u
          )
        );
        setShowEditUserModal(false);
        setShowUserDetails(false);
        setSelectedUser(null);
        showNotification("success", "User updated successfully!");
        // Refresh the user list
        fetchUsers();
      } else {
        const errorData = await response.json();
        showNotification("error", errorData.message || "Failed to update user");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      showNotification("error", "Failed to update user");
    }
  };

  const openEditModal = (user: any) => {
    setSelectedUser(user);
    const formData = {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      password: "", // Don't show existing password
      role: user.role || "CUSTOMER",
      status: user.status || "ACTIVE",
    };
    setEditFormData(formData);
    setShowEditUserModal(true);
  };

  const handleEditPoints = (user: any) => {
    setSelectedUserForPoints(user);
    setNewPoints(user.totalPoints || 0);
    setShowEditPointsModal(true);
  };

  const handleUpdatePoints = async () => {
    if (!selectedUserForPoints) return;

    try {
      const token = localStorage.getItem("authToken");
      const userId = extractUserId(selectedUserForPoints);
      console.log("🔧 Points User ID:", userId);
      console.log("🔧 Points value:", newPoints);
      const requestBody = { totalPoints: newPoints };
      console.log("🔧 Points request body:", requestBody);
      const response = await fetch(`http://localhost:8000/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Points update response:", data);
        const updatedUsers = users.map((u) =>
          extractUserId(u) === extractUserId(selectedUserForPoints) ? data : u
        );
        setUsers(updatedUsers);
        setShowEditPointsModal(false);
        setSelectedUserForPoints(null);
        setNewPoints(0);
        showNotification(
          "success",
          `Points updated to ${newPoints} for ${selectedUserForPoints.firstName} ${selectedUserForPoints.lastName}`
        );
      } else {
        const errorData = await response.json();
        showNotification(
          "error",
          errorData.message || "Failed to update points"
        );
      }
    } catch (error) {
      console.error("Error updating points:", error);
      showNotification("error", "Failed to update points");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!userId) {
      console.error("❌ No user ID provided for deletion");
      showNotification("error", "User ID not found");
      return;
    }

    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("authToken");
      console.log("🗑️ Deleting user from popup:", userId);
      console.log("🗑️ Selected user object:", selectedUser);
      const response = await fetch(`http://localhost:8000/users/${userId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ User deleted successfully from popup:", data);
        // Refetch users to update pagination
        await fetchUsers();
        setShowUserDetails(false);
        setSelectedUser(null);
        showNotification(
          "success",
          `${getUserDisplayName(selectedUser)} deleted successfully!`
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to delete user from popup:", errorData);
        showNotification("error", errorData.message || "Failed to delete user");
      }
    } catch (error) {
      console.error("Error deleting user from popup:", error);
      showNotification("error", "Failed to delete user");
    }
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
        padding: "20px",
        backgroundColor: "#f8fafc",
        minHeight: "calc(100vh - 64px)",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "#111827",
              margin: "0 0 4px 0",
            }}
          >
            User Management
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b7280",
              margin: "0",
            }}
          >
            Manage supervisors, employees, and user roles
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          marginBottom: "24px",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => setShowAddUserModal(true)}
          style={{
            backgroundColor: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "12px 20px",
            cursor: "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "14px",
            fontWeight: "500",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#2563eb";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#3b82f6";
            e.currentTarget.style.transform = "translateY(0px)";
          }}
        >
          <span className="material-icons" style={{ fontSize: "18px" }}>
            person_add
          </span>
          Create User
        </button>
      </div>

      {/* User List Table */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
          border: "1px solid #e5e7eb",
          overflowX: "auto",
        }}
      >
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
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#111827",
              margin: "0",
            }}
          >
            User List with Roles
          </h3>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <label
                style={{
                  fontSize: "14px",
                  color: "#6b7280",
                  fontWeight: "500",
                }}
              >
                Show:
              </label>
              <select
                value={itemsPerPage}
                onChange={(e) =>
                  handleItemsPerPageChange(Number(e.target.value))
                }
                style={{
                  padding: "6px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                  backgroundColor: "white",
                  cursor: "pointer",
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
                fontSize: "14px",
                color: "#6b7280",
                backgroundColor: "#f3f4f6",
                padding: "6px 12px",
                borderRadius: "6px",
              }}
            >
              Showing {startIndex + 1}-{Math.min(endIndex, totalUsers)} of{" "}
              {totalUsers} users
            </div>
          </div>
        </div>

        <div
          style={{
            overflowX: "auto",
            width: "100%",
            maxWidth: "100%",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "600px",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "2px solid #e5e7eb",
                  backgroundColor: "#f9fafb",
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
                  }}
                >
                  User
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Email
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Role
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Status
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
                  Points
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
                  Assigned Pumps
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Last Login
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
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    Loading users...
                  </td>
                </tr>
              ) : currentUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <div>No users found on page {currentPage}</div>
                      <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                        Total users: {totalUsers} | Total pages: {totalPages}
                      </div>
                      <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                        Users in state: {users.length} | Valid users:{" "}
                        {validUsers.length}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                currentUsers
                  .filter((user) => user && typeof user === "object")
                  .map((user) => (
                    <tr
                      key={extractUserId(user)}
                      style={{
                        borderBottom: "1px solid #e5e7eb",
                        transition: "background-color 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f9fafb";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                          color: "#111827",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              backgroundColor: "#e5e7eb",
                              borderRadius: "50%",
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
                                color: "#374151",
                              }}
                            >
                              {getUserInitials(user)}
                            </span>
                          </div>
                          <span style={{ fontWeight: "500" }}>
                            {getUserDisplayName(user)}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                          color: "#6b7280",
                        }}
                      >
                        {user.email}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                        }}
                      >
                        <select
                          value={user.role}
                          onChange={async (e) => {
                            const newRole = e.target.value;
                            try {
                              const token = localStorage.getItem("authToken");
                              const userId = extractUserId(user);
                              console.log(
                                "🔄 Updating role for user:",
                                userId,
                                "to:",
                                newRole
                              );
                              const response = await fetch(
                                `http://localhost:8000/users/${userId}`,
                                {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${token}`,
                                  },
                                  body: JSON.stringify({ role: newRole }),
                                }
                              );

                              if (response.ok) {
                                const data = await response.json();
                                console.log("✅ Role update response:", data);
                                const newUsers = users.map((u) =>
                                  extractUserId(u) === extractUserId(user)
                                    ? data
                                    : u
                                );
                                setUsers(newUsers);
                                showNotification(
                                  "success",
                                  `Role updated to ${newRole} for ${getUserDisplayName(
                                    user
                                  )}`
                                );
                              } else {
                                const errorData = await response.json();
                                showNotification(
                                  "error",
                                  errorData.message || "Failed to update role"
                                );
                              }
                            } catch (error) {
                              console.error("Error updating role:", error);
                              showNotification(
                                "error",
                                "Failed to update role"
                              );
                            }
                          }}
                          style={{
                            padding: "4px 8px",
                            borderRadius: "6px",
                            border: "1px solid #d1d5db",
                            fontSize: "12px",
                            fontWeight: "500",
                            backgroundColor: getRoleBg(user.role),
                            color: getRoleColor(user.role),
                            cursor: "pointer",
                          }}
                        >
                          <option value="ADMIN">Admin</option>
                          <option value="SUPERVISOR">Supervisor</option>
                          <option value="OPERATOR">Operator</option>
                          <option value="CUSTOMER">Customer</option>
                        </select>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                        }}
                      >
                        <select
                          value={user.status}
                          onChange={async (e) => {
                            const newStatus = e.target.value;
                            console.log(
                              "🔄 Status change event:",
                              e.target.value
                            );
                            console.log("🔄 Current user status:", user.status);
                            try {
                              const token = localStorage.getItem("authToken");
                              const userId = extractUserId(user);
                              console.log(
                                "🔄 Updating status for user:",
                                userId,
                                "from:",
                                user.status,
                                "to:",
                                newStatus
                              );
                              const requestBody = { status: newStatus };
                              console.log("🔄 Request body:", requestBody);
                              const response = await fetch(
                                `http://localhost:8000/users/${userId}`,
                                {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${token}`,
                                  },
                                  body: JSON.stringify(requestBody),
                                }
                              );

                              if (response.ok) {
                                const data = await response.json();
                                console.log("✅ Status update response:", data);
                                console.log(
                                  "✅ Updated user status in response:",
                                  data.status
                                );
                                const newUsers = users.map((u) => {
                                  if (
                                    extractUserId(u) === extractUserId(user)
                                  ) {
                                    console.log(
                                      "✅ Replacing user:",
                                      u,
                                      "with:",
                                      data
                                    );
                                    return data;
                                  }
                                  return u;
                                });
                                console.log(
                                  "✅ Updated users array:",
                                  newUsers
                                );
                                setUsers(newUsers);
                                showNotification(
                                  "success",
                                  `Status updated to ${newStatus} for ${getUserDisplayName(
                                    user
                                  )}`
                                );
                              } else {
                                const errorData = await response.json();
                                showNotification(
                                  "error",
                                  errorData.message || "Failed to update status"
                                );
                              }
                            } catch (error) {
                              console.error("Error updating status:", error);
                              showNotification(
                                "error",
                                "Failed to update status"
                              );
                            }
                          }}
                          style={{
                            padding: "4px 8px",
                            borderRadius: "6px",
                            border: "1px solid #d1d5db",
                            fontSize: "12px",
                            fontWeight: "500",
                            backgroundColor: getStatusBg(user.status),
                            color: getStatusColor(user.status),
                            cursor: "pointer",
                          }}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                        </select>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                          }}
                        >
                          <span
                            style={{
                              padding: "4px 8px",
                              backgroundColor: "#f0f9ff",
                              color: "#0369a1",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              border: "1px solid #bae6fd",
                            }}
                          >
                            {user.totalPoints || 0} pts
                          </span>
                          <button
                            onClick={() => handleEditPoints(user)}
                            style={{
                              padding: "4px 8px",
                              backgroundColor: "#f3f4f6",
                              color: "#374151",
                              borderRadius: "4px",
                              border: "1px solid #d1d5db",
                              fontSize: "12px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#e5e7eb";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "#f3f4f6";
                            }}
                          >
                            ✏️ Edit
                          </button>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "4px",
                          }}
                        >
                          <span
                            className="material-icons"
                            style={{ fontSize: "16px", color: "#3b82f6" }}
                          >
                            local_gas_station
                          </span>
                          <span
                            style={{
                              padding: "2px 8px",
                              backgroundColor:
                                user.assignedPumps?.length > 0
                                  ? "#dbeafe"
                                  : "#f3f4f6",
                              color:
                                user.assignedPumps?.length > 0
                                  ? "#1d4ed8"
                                  : "#6b7280",
                              borderRadius: "12px",
                              fontSize: "12px",
                              fontWeight: "500",
                            }}
                          >
                            {user.assignedPumps?.length || 0}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: "14px",
                          color: "#6b7280",
                        }}
                      >
                        {user.lastLogin}
                      </td>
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
                            onClick={() => handleUserClick(user)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#3b82f6",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "12px",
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
                            View
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                const token = localStorage.getItem("authToken");
                                const userId = extractUserId(user);
                                console.log("🗑️ Removing user:", userId);

                                const response = await fetch(
                                  `http://localhost:8000/users/${userId}`,
                                  {
                                    method: "DELETE",
                                    headers: {
                                      "Content-Type": "application/json",
                                      Authorization: `Bearer ${token}`,
                                    },
                                  }
                                );

                                if (response.ok) {
                                  const data = await response.json();
                                  console.log(
                                    "✅ User deleted successfully:",
                                    data
                                  );
                                  // Refetch users to update pagination
                                  await fetchUsers();
                                  showNotification(
                                    "success",
                                    `${getUserDisplayName(
                                      user
                                    )} removed successfully`
                                  );
                                } else {
                                  const errorData = await response.json();
                                  console.error(
                                    "❌ Failed to delete user:",
                                    errorData
                                  );
                                  showNotification(
                                    "error",
                                    errorData.message || "Failed to remove user"
                                  );
                                }
                              } catch (error) {
                                console.error("Error removing user:", error);
                                showNotification(
                                  "error",
                                  "Failed to remove user"
                                );
                              }
                            }}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#ef4444",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "12px",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#dc2626";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "#ef4444";
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>

        {/* Professional Pagination Component */}
        {totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalUsers}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            loading={loading}
            showInfo={true}
            showItemsPerPage={true}
          />
        )}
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

      {/* Add User Modal */}
      {showAddUserModal && (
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
              Create New User
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const userData = {
                  firstName: formData.get("firstName"),
                  lastName: formData.get("lastName"),
                  email: formData.get("email"),
                  password: formData.get("password"),
                  role: formData.get("role"),
                  status: "ACTIVE",
                };
                handleAddNewUser(userData);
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
                    First Name
                  </label>
                  <input
                    name="firstName"
                    type="text"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter first name"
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
                    Last Name
                  </label>
                  <input
                    name="lastName"
                    type="text"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter last name"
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
                    Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter email address"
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
                    Password
                  </label>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter password (minimum 6 characters)"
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
                    Role
                  </label>
                  <select
                    name="role"
                    required
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="">Select Role</option>
                    <option value="SUPERVISOR">Supervisor</option>
                    <option value="OPERATOR">Operator</option>
                    <option value="CUSTOMER">Customer</option>
                  </select>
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
                  onClick={() => setShowAddUserModal(false)}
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
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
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
                User Details
              </h2>
              <button
                onClick={() => setShowUserDetails(false)}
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
                    borderRadius: "50%",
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
                    {(selectedUser.firstName + " " + selectedUser.lastName)
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")}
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
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#6b7280" }}
                  >
                    {selectedUser.email}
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
                    Role
                  </h4>
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "500",
                      backgroundColor: getRoleBg(selectedUser.role),
                      color: getRoleColor(selectedUser.role),
                    }}
                  >
                    {selectedUser.role}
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
                    Status
                  </h4>
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "500",
                      backgroundColor: getStatusBg(selectedUser.status),
                      color: getStatusColor(selectedUser.status),
                    }}
                  >
                    {selectedUser.status}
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
                    Last Login
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {selectedUser.lastLogin}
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
                    Assigned Pumps
                  </h4>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "16px",
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    {assignedPumps?.length || 0} pump(s)
                  </p>
                </div>
              </div>

              {/* Assigned Pumps Section */}
              {assignedPumps && assignedPumps.length > 0 && (
                <div
                  style={{
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    padding: "16px",
                    marginTop: "16px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 12px 0",
                      fontSize: "16px",
                      fontWeight: "600",
                      color: "#111827",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      className="material-icons"
                      style={{ fontSize: "20px", color: "#3b82f6" }}
                    >
                      local_gas_station
                    </span>
                    Assigned Pumps
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    {assignedPumps.map((pump: any) => {
                      const pumpId = pump._id || pump.id;
                      return (
                        <div
                          key={pumpId}
                          onClick={() =>
                            router.push(`/dashboard/pumps?selected=${pumpId}`)
                          }
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "500",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#2563eb";
                            e.currentTarget.style.transform =
                              "translateY(-1px)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#3b82f6";
                            e.currentTarget.style.transform = "translateY(0px)";
                          }}
                        >
                          <span
                            className="material-icons"
                            style={{ fontSize: "14px" }}
                          >
                            local_gas_station
                          </span>
                          {pump.name || `Pump ${pumpId}`}
                        </div>
                      );
                    })}
                  </div>
                  <p
                    style={{
                      margin: "8px 0 0 0",
                      fontSize: "12px",
                      color: "#6b7280",
                    }}
                  >
                    Click on any pump to view its details
                  </p>
                </div>
              )}

              {/* Loading Assigned Pumps */}
              {loadingAssignedPumps && (
                <div
                  style={{
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    padding: "16px",
                    marginTop: "16px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: "20px",
                      height: "20px",
                      border: "2px solid #e5e7eb",
                      borderTop: "2px solid #3b82f6",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                      margin: "0 auto 8px",
                    }}
                  />
                  <p
                    style={{
                      margin: "0",
                      fontSize: "12px",
                      color: "#6b7280",
                    }}
                  >
                    Loading assigned pumps...
                  </p>
                </div>
              )}

              {/* No Assigned Pumps Message */}
              {(!assignedPumps || assignedPumps.length === 0) &&
                !loadingAssignedPumps && (
                  <div
                    style={{
                      backgroundColor: "#fef3c7",
                      border: "1px solid #fde68a",
                      borderRadius: "8px",
                      padding: "16px",
                      marginTop: "16px",
                      textAlign: "center",
                    }}
                  >
                    <span
                      className="material-icons"
                      style={{
                        fontSize: "24px",
                        color: "#f59e0b",
                        marginBottom: "8px",
                      }}
                    >
                      info
                    </span>
                    <h4
                      style={{
                        margin: "0 0 4px 0",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#92400e",
                      }}
                    >
                      No Pumps Assigned
                    </h4>
                    <p
                      style={{
                        margin: "0",
                        fontSize: "12px",
                        color: "#a16207",
                      }}
                    >
                      This user is not currently assigned to any fuel pumps
                    </p>
                  </div>
                )}

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "24px",
                  justifyContent: "flex-end",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={() => setShowUserDetails(false)}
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
                <button
                  onClick={() => {
                    setShowUserDetails(false);
                    openEditModal(selectedUser);
                  }}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#3b82f6";
                  }}
                >
                  Edit User
                </button>
                <button
                  onClick={() => handleDeleteUser(extractUserId(selectedUser))}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#b91c1c";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#dc2626";
                  }}
                >
                  Delete User
                </button>
                <button
                  onClick={() => {
                    setShowUserDetails(false);
                    router.push(
                      "/dashboard/pumps?action=assign&user=" + selectedUser.id
                    );
                    showNotification(
                      "info",
                      `Managing pump assignments for ${selectedUser.name}...`
                    );
                  }}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#059669";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#10b981";
                  }}
                >
                  <span className="material-icons" style={{ fontSize: "16px" }}>
                    local_gas_station
                  </span>
                  Manage Pumps
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && selectedUser && (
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
              Edit User
            </h2>

            <form onSubmit={handleEditUser}>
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
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.firstName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        firstName: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter first name"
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
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.lastName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        lastName: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter last name"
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
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        email: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter email address"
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
                    New Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    value={editFormData.password}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        password: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                    placeholder="Enter new password or leave blank"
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
                    Role
                  </label>
                  <select
                    value={editFormData.role}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, role: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="OPERATOR">Operator</option>
                    <option value="SUPERVISOR">Supervisor</option>
                    <option value="ADMIN">Admin</option>
                    <option value="CUSTOMER">Customer</option>
                  </select>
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
                    Status
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        status: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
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
                  onClick={() => setShowEditUserModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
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
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Points Modal */}
      {showEditPointsModal && selectedUserForPoints && (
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
              maxWidth: "400px",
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
              Edit User Points
            </h2>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {/* User Info */}
              <div
                style={{
                  padding: "12px",
                  backgroundColor: "#f8fafc",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    color: "#64748b",
                    marginBottom: "4px",
                  }}
                >
                  User
                </div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#1e293b",
                  }}
                >
                  {selectedUserForPoints.firstName}{" "}
                  {selectedUserForPoints.lastName}
                </div>
                <div style={{ fontSize: "14px", color: "#64748b" }}>
                  {selectedUserForPoints.email}
                </div>
              </div>

              {/* Current Points */}
              <div
                style={{
                  padding: "12px",
                  backgroundColor: "#f0f9ff",
                  borderRadius: "8px",
                  border: "1px solid #bae6fd",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    color: "#0369a1",
                    marginBottom: "4px",
                  }}
                >
                  Current Points
                </div>
                <div
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "#0369a1",
                  }}
                >
                  {selectedUserForPoints.totalPoints || 0} points
                </div>
              </div>

              {/* New Points Input */}
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  New Points
                </label>
                <input
                  type="number"
                  min="0"
                  value={newPoints}
                  onChange={(e) => setNewPoints(parseInt(e.target.value) || 0)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                  placeholder="Enter new points value"
                />
              </div>

              {/* Action Buttons */}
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
                  onClick={() => setShowEditPointsModal(false)}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdatePoints}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  Update Points
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
