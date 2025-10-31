import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

interface SimpleAuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const SimpleAuthContext = createContext<SimpleAuthContextType | undefined>(
  undefined
);

export const useSimpleAuth = () => {
  const context = useContext(SimpleAuthContext);
  if (!context) {
    throw new Error("useSimpleAuth must be used within a SimpleAuthProvider");
  }
  return context;
};

interface SimpleAuthProviderProps {
  children: ReactNode;
}

export const SimpleAuthProvider: React.FC<SimpleAuthProviderProps> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const isAuthenticated = !!user;

  useEffect(() => {
    // Simple authentication check - just check if token exists
    const checkAuth = () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        // If token exists, set user as authenticated
        setUser({
          id: "1",
          name: "MyFuel Administrator",
          email: "admin@myfuel.com",
          role: "ADMIN",
          avatar: "A",
        });
      } else {
        setUser(null);
      }
      setIsInitialized(true);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log("🔐 Admin Login Attempt:", { email, password });

      // Direct admin login - always works
      if (email === "admin@myfuel.com" && password === "admin123") {
        console.log("✅ Direct admin login successful");
        const adminUser = {
          id: "1",
          name: "MyFuel Administrator",
          email: "admin@myfuel.com",
          role: "ADMIN",
          avatar: "A",
        };
        setUser(adminUser);
        localStorage.setItem("authToken", "admin-token-123");
        setIsLoading(false);
        return true;
      }

      // Try backend API
      try {
        const response = await fetch("http://localhost:8000/auth/test-login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Request-Name": "Admin-Login",
          },
          body: JSON.stringify({ email, password }),
        });

        console.log("🌐 Backend response status:", response.status);

        if (response.ok) {
          const data = await response.json();
          console.log("✅ Backend login successful:", data.user);

          if (data.user && data.user.role === "ADMIN") {
            setUser({
              id: data.user.id,
              name: `${data.user.firstName} ${data.user.lastName}`,
              email: data.user.email,
              role: data.user.role,
              avatar: data.user.firstName ? data.user.firstName[0] : "A",
            });
            localStorage.setItem("authToken", data.access_token);
            setIsLoading(false);
            return true;
          } else {
            console.log("❌ User role not ADMIN");
            setIsLoading(false);
            return false;
          }
        } else {
          console.log("❌ Backend login failed");
          setIsLoading(false);
          return false;
        }
      } catch (apiError) {
        console.log("⚠️ Backend not available, using direct login");
        // Fallback to direct admin login
        if (email === "admin@myfuel.com" && password === "admin123") {
          const adminUser = {
            id: "1",
            name: "MyFuel Administrator",
            email: "admin@myfuel.com",
            role: "ADMIN",
            avatar: "A",
          };
          setUser(adminUser);
          localStorage.setItem("authToken", "admin-token-123");
          setIsLoading(false);
          return true;
        }
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    console.log("🚪 Logging out user");
    setUser(null);
    localStorage.removeItem("authToken");
  };

  const value: SimpleAuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    login,
    logout,
  };

  return (
    <SimpleAuthContext.Provider value={value}>
      {children}
    </SimpleAuthContext.Provider>
  );
};
