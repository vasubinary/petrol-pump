import {
  ApiResponse,
  DashboardStats,
  User,
  Pump,
  Customer,
  Transaction,
} from "../types";
import { ErrorHandler, ApiError } from "../../../shared/utils/errorHandler";
import { TokenManager } from "../../../shared/utils/tokenManager";

const API_BASE_URL = "http://localhost:8000";

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;

    console.log("API Request:", { url, options });

    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Add authorization header if token exists
    const token = TokenManager.getToken();
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      console.log("API Response:", {
        status: response.status,
        ok: response.ok,
      });

      const data = await response.json();
      console.log("API Data:", data);

      if (!response.ok) {
        throw new Error(data.message || "An error occurred");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      const apiError = ErrorHandler.handle(error);
      throw apiError;
    }
  }

  // Dashboard API
  async getDashboardStats(dateRange?: {
    startDate?: string;
    endDate?: string;
    timeRange?: "7d" | "30d" | "90d";
  }): Promise<DashboardStats> {
    try {
      // Get data from multiple endpoints to build dashboard stats
      const [pumpsResponse, transactionsResponse, usersResponse] =
        await Promise.all([
          this.request<any>("/pumps"),
          this.request<any>("/transactions"),
          this.request<any>("/users"),
        ]);

      // Handle different response formats
      const pumps =
        (pumpsResponse as any).pumps ||
        (pumpsResponse as any).data ||
        pumpsResponse ||
        [];
      const transactions =
        (transactionsResponse as any).transactions ||
        (transactionsResponse as any).data ||
        transactionsResponse ||
        [];
      const users =
        (usersResponse as any).users ||
        (usersResponse as any).data ||
        usersResponse ||
        [];

      console.log("🔧 Dashboard API - Pumps data:", pumps);
      console.log(
        "🔧 Dashboard API - Active pumps filter:",
        pumps.filter((pump: any) => pump.status === "ACTIVE")
      );

      // Calculate stats from real data
      const activePumps = pumps.filter(
        (pump: any) => pump.status === "ACTIVE"
      ).length;
      const totalCustomers = users.filter(
        (user: any) => user.role === "Customer"
      ).length;

      // Calculate revenue from transactions
      const totalRevenue = transactions.reduce(
        (sum: number, transaction: any) => sum + (transaction.amount || 0),
        0
      );

      const today = new Date().toISOString().split("T")[0];
      const todayTransactions = transactions.filter(
        (transaction: any) =>
          transaction.timestamp && transaction.timestamp.startsWith(today)
      );
      const todayRevenue = todayTransactions.reduce(
        (sum: number, transaction: any) => sum + (transaction.amount || 0),
        0
      );

      // Transform fuel levels data to match our interface
      const fuelLevels = pumps.map((pump: any, index: number) => {
        const fuelLevel = Math.round((pump.currentLevel / pump.capacity) * 100);
        return {
          pump: index + 1,
          name: pump.name || `Pump ${index + 1}`,
          fuelType: pump.fuelType || "PETROL",
          fuelTypes: pump.fuelTypes || [pump.fuelType] || ["PETROL"],
          level: fuelLevel,
          status: fuelLevel > 70 ? "Good" : fuelLevel > 30 ? "Low" : "Critical",
          location: pump.location || "Unknown",
          supervisor: pump.supervisorName || "Unassigned",
        };
      });

      return {
        totalRevenue,
        totalTransactions: transactions.length,
        activePumps,
        totalCustomers,
        todayRevenue,
        todayTransactions: todayTransactions.length,
        averageTransactionValue:
          transactions.length > 0
            ? Math.round((totalRevenue / transactions.length) * 100) / 100
            : 0,
        fuelLevels,
      };
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      // Return mock data as fallback
      return {
        totalRevenue: 0,
        totalTransactions: 0,
        activePumps: 2,
        totalCustomers: 0,
        todayRevenue: 0,
        todayTransactions: 0,
        averageTransactionValue: 0,
        fuelLevels: [
          { pump: 1, level: 100, status: "Good" },
          { pump: 2, level: 100, status: "Good" },
        ],
      };
    }
  }

  // User API
  async getCurrentUser(): Promise<User> {
    const response = await this.request<User>("/auth/verify");
    return response.data;
  }

  async login(
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    const response = await this.request<{ user: User; access_token: string }>(
      "/auth/test-login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );

    // Store token using token manager
    if (response.data?.access_token) {
      TokenManager.setToken({
        token: response.data.access_token,
        user: response.data.user,
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      });
    }

    return {
      user: response.data?.user || (response as any).user,
      token: response.data?.access_token || (response as any).access_token,
    };
  }

  // Pumps API
  async getPumps(): Promise<Pump[]> {
    const response = await this.request<any>("/pumps");
    return response.data || [];
  }

  async getPump(id: string): Promise<Pump> {
    const response = await this.request<Pump>(`/pumps/${id}`);
    return response.data;
  }

  async createPump(
    pump: Omit<Pump, "id" | "createdAt" | "updatedAt">
  ): Promise<Pump> {
    const response = await this.request<Pump>("/pumps", {
      method: "POST",
      body: JSON.stringify(pump),
    });
    return response.data;
  }

  async updatePump(id: string, pump: Partial<Pump>): Promise<Pump> {
    const response = await this.request<Pump>(`/pumps/${id}`, {
      method: "PUT",
      body: JSON.stringify(pump),
    });
    return response.data;
  }

  async deletePump(id: string): Promise<void> {
    await this.request(`/pumps/${id}`, {
      method: "DELETE",
    });
  }

  // Customers API (using users endpoint with Customer role)
  async getCustomers(): Promise<Customer[]> {
    const response = await this.request<any>("/users?role=Customer");
    return response.data || [];
  }

  async getCustomer(id: string): Promise<Customer> {
    const response = await this.request<Customer>(`/users/${id}`);
    return response.data;
  }

  async createCustomer(
    customer: Omit<Customer, "id" | "createdAt" | "updatedAt">
  ): Promise<Customer> {
    const customerData = {
      ...customer,
      role: "Customer",
    };
    const response = await this.request<Customer>("/users", {
      method: "POST",
      body: JSON.stringify(customerData),
    });
    return response.data;
  }

  async updateCustomer(
    id: string,
    customer: Partial<Customer>
  ): Promise<Customer> {
    const response = await this.request<Customer>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(customer),
    });
    return response.data;
  }

  async deleteCustomer(id: string): Promise<void> {
    await this.request(`/users/${id}`, {
      method: "DELETE",
    });
  }

  // Transactions API
  async getTransactions(): Promise<Transaction[]> {
    const response = await this.request<any>("/transactions");
    return response.data || [];
  }

  async getTransaction(id: string): Promise<Transaction> {
    const response = await this.request<Transaction>(`/transactions/${id}`);
    return response.data;
  }

  async createTransaction(
    transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">
  ): Promise<Transaction> {
    const response = await this.request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(transaction),
    });
    return response.data;
  }

  async updateTransaction(
    id: string,
    transaction: Partial<Transaction>
  ): Promise<Transaction> {
    const response = await this.request<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(transaction),
    });
    return response.data;
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.request(`/transactions/${id}`, {
      method: "DELETE",
    });
  }

  // Rewards API
  async getRewards(): Promise<any[]> {
    const response = await this.request<any>("/rewards");
    return response.data || [];
  }

  async getReward(id: string): Promise<any> {
    const response = await this.request<any>(`/rewards/${id}`);
    return response.data;
  }

  async createReward(reward: any): Promise<any> {
    const response = await this.request<any>("/rewards", {
      method: "POST",
      body: JSON.stringify(reward),
    });
    return response.data;
  }

  async updateReward(id: string, reward: any): Promise<any> {
    const response = await this.request<any>(`/rewards/${id}`, {
      method: "PUT",
      body: JSON.stringify(reward),
    });
    return response.data;
  }

  async deleteReward(id: string): Promise<void> {
    await this.request(`/rewards/${id}`, {
      method: "DELETE",
    });
  }

  // Users API
  async getUsers(role?: string): Promise<User[]> {
    const endpoint = role ? `/users?role=${role}` : "/users";
    const response = await this.request<any>(endpoint);
    return response.data || [];
  }
}

export const apiService = new ApiService();
export default apiService;
