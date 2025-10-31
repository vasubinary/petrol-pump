import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { JwtService } from "@nestjs/jwt";

import { AuthService } from "./auth.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { LoginDto } from "./dto/login.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService
  ) {}

  @Post("register")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Register a new user (hierarchical)" })
  @ApiResponse({ status: 201, description: "User registered successfully" })
  @ApiResponse({ status: 409, description: "User already exists" })
  @ApiResponse({
    status: 401,
    description: "Unauthorized or insufficient permissions",
  })
  async register(@Request() req, @Body() createUserDto: CreateUserDto) {
    return this.authService.register(
      createUserDto,
      req.user.role,
      req.user.sub
    );
  }

  @Post("login")
  @ApiOperation({ summary: "Login user" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post("test-login")
  @ApiOperation({ summary: "Test login with mock data" })
  async testLogin(@Body() loginDto: LoginDto) {
    console.log("Test login called with:", loginDto);

    // Simple test login that always works for testing
    if (
      loginDto.email === "admin@myfuel.com" &&
      loginDto.password === "admin123"
    ) {
      // Create a proper JWT token for testing
      const payload = {
        email: "admin@myfuel.com",
        sub: "1",
        role: "ADMIN",
      };
      const access_token = this.jwtService.sign(payload, { expiresIn: "7d" });

      return {
        user: {
          id: "1",
          email: "admin@myfuel.com",
          firstName: "MyFuel",
          lastName: "Admin",
          role: "ADMIN",
          status: "ACTIVE",
        },
        access_token: access_token,
      };
    }

    throw new UnauthorizedException("Invalid credentials");
  }

  @Get("test")
  @ApiOperation({ summary: "Test endpoint" })
  async test() {
    return { message: "Auth controller is working", timestamp: new Date() };
  }

  @Get("profile")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get user profile" })
  @ApiResponse({ status: 200, description: "Profile retrieved successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async getProfile(@Request() req) {
    return this.authService.getProfile(req.user.sub);
  }

  @Put("profile")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update user profile" })
  @ApiResponse({ status: 200, description: "Profile updated successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto
  ) {
    return this.authService.updateProfile(req.user.sub, updateProfileDto);
  }

  @Put("change-password")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Change user password" })
  @ApiResponse({ status: 200, description: "Password changed successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async changePassword(
    @Request() req,
    @Body() changePasswordDto: ChangePasswordDto
  ) {
    return this.authService.changePassword(
      req.user.sub,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword
    );
  }
}
