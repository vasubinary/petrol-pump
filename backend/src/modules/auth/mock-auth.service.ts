import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class MockAuthService {
  constructor(private jwtService: JwtService) {}

  async login(loginDto: { email: string; password: string }) {
    console.log("Mock login called with:", loginDto);

    // Simple test login that always works for testing
    if (
      loginDto.email === "admin@myfuel.com" &&
      loginDto.password === "admin123"
    ) {
      const payload = {
        sub: "1",
        email: "admin@myfuel.com",
        role: "Admin",
      };

      return {
        user: {
          id: "1",
          email: "admin@myfuel.com",
          firstName: "MyFuel",
          lastName: "Admin",
          role: "Admin",
          status: "ACTIVE",
        },
        access_token: this.jwtService.sign(payload),
      };
    }

    throw new Error("Invalid credentials");
  }

  async validateUser(email: string, password: string): Promise<any> {
    if (email === "admin@myfuel.com" && password === "admin123") {
      return {
        id: "1",
        email: "admin@myfuel.com",
        firstName: "MyFuel",
        lastName: "Admin",
        role: "Admin",
        status: "ACTIVE",
      };
    }
    return null;
  }
}
