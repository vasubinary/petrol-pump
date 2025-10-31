import { Controller, Post, Get, Body, Query, Request } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { MockAuthService } from "./mock-auth.service";
import { DatabaseService } from "../../services/database.service";

@ApiTags("auth")
@Controller("api")
export class MockAuthController {
  constructor(
    private authService: MockAuthService,
    private databaseService: DatabaseService
  ) {}

  @Post("auth/test-login")
  @ApiOperation({ summary: "Test login with mock data" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async testLogin(@Body() loginDto: { email: string; password: string }) {
    console.log("Test login called with:", loginDto);
    return this.authService.login(loginDto);
  }

  @Post("auth/login")
  @ApiOperation({ summary: "Login user" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async login(@Body() loginDto: { email: string; password: string }) {
    return this.authService.login(loginDto);
  }

  @Get("auth/profile")
  @ApiOperation({ summary: "Get user profile" })
  @ApiResponse({ status: 200, description: "Profile retrieved successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async getProfile(@Request() req) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return {
          success: false,
          message: "No token provided",
        };
      }

      const token = authHeader.substring(7);

      // For mock system, accept any token or the test tokens
      if (token === "admin-token-123" || token === "test-token-123" || token) {
        return {
          success: true,
          data: {
            user: {
              id: "1",
              email: "admin@myfuel.com",
              firstName: "MyFuel",
              lastName: "Admin",
              role: "Admin",
              status: "ACTIVE",
            },
          },
        };
      }

      return {
        success: false,
        message: "Invalid token",
      };
    } catch (error) {
      return {
        success: false,
        message: "Token verification failed",
      };
    }
  }

  // Users endpoints
  @Get("users")
  getUsers(@Query("role") role?: string) {
    try {
      let users = this.databaseService.getUsers();

      if (role) {
        users = users.filter((user) => user.role === role);
      }

      return {
        success: true,
        data: users,
        message: "Users retrieved successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to retrieve users",
        error: error.message,
      };
    }
  }

  @Post("users")
  createUser(@Body() userData: any) {
    try {
      const user = this.databaseService.createUser(userData);
      return {
        success: true,
        data: user,
        message: "User created successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to create user",
        error: error.message,
      };
    }
  }

  // Pumps endpoints
  @Get("pumps")
  getPumps() {
    try {
      const pumps = this.databaseService.getPumps();
      return {
        success: true,
        data: pumps,
        message: "Pumps retrieved successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to retrieve pumps",
        error: error.message,
      };
    }
  }

  @Post("pumps")
  createPump(@Body() pumpData: any) {
    try {
      const pump = this.databaseService.createPump(pumpData);
      return {
        success: true,
        data: pump,
        message: "Pump created successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to create pump",
        error: error.message,
      };
    }
  }

  // Transactions endpoints
  @Get("transactions")
  getTransactions() {
    try {
      const transactions = this.databaseService.getTransactions();
      return {
        success: true,
        data: transactions,
        message: "Transactions retrieved successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to retrieve transactions",
        error: error.message,
      };
    }
  }

  // Rewards endpoints
  @Get("rewards")
  getRewards() {
    try {
      const rewards = this.databaseService.getRewards();
      return {
        success: true,
        data: rewards,
        message: "Rewards retrieved successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to retrieve rewards",
        error: error.message,
      };
    }
  }
}
