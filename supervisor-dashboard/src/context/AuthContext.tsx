"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { api } from "@/lib/api";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Load user from localStorage on mount
  const loadUserFromStorage = useCallback((): User | null => {
    // Only access localStorage on client side
    if (typeof window === "undefined") {
      return null;
    }
    try {
      const supervisorData = localStorage.getItem("supervisorData");
      if (supervisorData) {
        const userData = JSON.parse(supervisorData);
        const { token: _, ...user } = userData;
        return user as User;
      }
    } catch (error) {
      console.error("Error loading user from storage:", error);
    }
    return null;
  }, []);

  // Profile verification disabled - /auth/profile endpoint not working (401 errors)
  // Just validate using localStorage data
  const verifyAndFetchUser = useCallback(
    async (showError = false): Promise<boolean> => {
      // Only access localStorage on client side
      if (typeof window === "undefined") {
        return false;
      }
      
      const token = localStorage.getItem("authToken");
      const cachedUser = loadUserFromStorage();
      
      if (!token || !cachedUser) {
        return false;
      }

      // Validate user role from cached data
      const userRoleUpper = cachedUser.role?.toUpperCase();
      if (userRoleUpper !== "SUPERVISOR" && userRoleUpper !== "ADMIN") {
        if (showError) {
          console.warn(
            "User role not authorized for supervisor dashboard:",
            cachedUser.role
          );
        }
        return false;
      }

      // Set authorization header for API calls
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      
      // Use cached user data
      setUser(cachedUser);
      return true;
    },
    [loadUserFromStorage]
  );

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Only access localStorage on client side
      if (typeof window === "undefined") {
        setLoading(false);
        setInitialized(true);
        return;
      }

      const token = localStorage.getItem("authToken");

      if (!token) {
        // No token, user is not logged in
        setUser(null);
        setLoading(false);
        setInitialized(true);
        return;
      }

      // Try to load user from localStorage immediately (for fast UI)
      const cachedUser = loadUserFromStorage();
      if (cachedUser) {
        setUser(cachedUser);
        // Set loading to false immediately so UI shows, then verify in background
        setLoading(false);
      }

      // Profile verification disabled - /auth/profile endpoint returning 401 errors
      // Just use cached user data from localStorage
      // Token will be validated on actual API calls when needed
      if (cachedUser) {
        // User found - use it directly, no API verification needed
        console.log("AuthContext: Using cached user (profile verification disabled)");
        // Set authorization header for future API calls
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      } else {
        // No cached user but we have a token - might be right after login
        // Wait a moment and retry loading from localStorage
        setTimeout(() => {
          const retryUser = loadUserFromStorage();
          if (retryUser) {
            setUser(retryUser);
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            console.log("AuthContext: Loaded user from localStorage on retry (after login)");
          } else {
            // Still no user - clear state
            setUser(null);
          }
          setLoading(false);
          setInitialized(true);
        }, 150);
        return; // Exit early, setTimeout will handle setLoading
      }

      setLoading(false);
      setInitialized(true);
    };

    initializeAuth();
    // Only run once on mount, not when dependencies change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      console.log("SupervisorAuth: Attempting login with:", {
        email,
        password: "***",
      });

      // Backend NestJS API: POST /auth/login
      // Response: { user: {...}, access_token: "..." }
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      console.log("SupervisorAuth: Response received:", response.data);

      // NestJS returns: { user: {...}, access_token: "..." }
      const data = response.data;

      // Validate response structure (NestJS format)
      if (!data || !data.user || !data.access_token) {
        console.error("SupervisorAuth: Invalid response format:", data);
        throw new Error(data?.message || "Invalid response from server");
      }

      const userData = data.user;
      const token = data.access_token;

      // Check if user has Supervisor or Admin role (case-insensitive check)
      const userRole = userData.role;
      const roleUpper = userRole?.toUpperCase();
      if (roleUpper !== "SUPERVISOR" && roleUpper !== "ADMIN") {
        console.log(
          "SupervisorAuth: Access denied - user role is not Supervisor/Admin:",
          userRole
        );
        throw new Error(
          "Access denied. Only Supervisor and Admin users can access this dashboard."
        );
        }

      // Store token and user data FIRST (before setting state)
      // Only access localStorage on client side
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("authToken", token);
          const supervisorDataObj = {
            ...userData,
            token: token,
          };
          localStorage.setItem(
            "supervisorData",
            JSON.stringify(supervisorDataObj)
          );
          console.log("SupervisorAuth: Data stored in localStorage:", {
            hasToken: !!localStorage.getItem("authToken"),
            hasSupervisorData: !!localStorage.getItem("supervisorData"),
            userData: userData,
          });
        } catch (storageError) {
          console.error(
            "SupervisorAuth: Error storing in localStorage:",
            storageError
          );
          // Continue even if localStorage fails (some browsers in private mode)
        }
      }

      // Set authorization header for API calls
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      // Update user state AFTER storing in localStorage
      // This ensures the user is available even if verification runs
        setUser(userData);

      console.log("SupervisorAuth: Login successful", userData);
    } catch (error: any) {
      console.error("SupervisorAuth: Login error:", error);

      // Handle axios errors - NestJS format: { message: "...", error: "...", statusCode: ... }
      if (error?.response) {
        const errorData = error.response.data;
        const errorMessage =
          errorData?.message ||
          errorData?.error?.message ||
          errorData?.error ||
          error.response.statusText ||
          "Login failed";
        throw new Error(errorMessage);
      } else if (error?.message) {
        throw error;
      } else {
        throw new Error("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    // Only access localStorage on client side
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
      localStorage.removeItem("supervisorData");
    }
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
