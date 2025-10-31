import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";

import { SettingsService } from "./settings.service";
import { CreateSettingDto } from "./dto/create-setting.dto";
import { UpdateSettingDto } from "./dto/update-setting.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../../schemas/user.schema";

@ApiTags("Settings")
@Controller("settings")
// @UseGuards(JwtAuthGuard) // Temporarily removed for testing
// @ApiBearerAuth() // Temporarily removed for testing
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: "Get all settings" })
  @ApiResponse({ status: 200, description: "Settings retrieved successfully" })
  findAll() {
    return this.settingsService.findAll();
  }

  @Post()
  // @UseGuards(RolesGuard) // Temporarily removed for testing
  // @Roles(UserRole.ADMIN) // Temporarily removed for testing
  @ApiOperation({ summary: "Create a new setting (Admin only)" })
  @ApiResponse({ status: 201, description: "Setting created successfully" })
  create(@Body() createSettingDto: CreateSettingDto) {
    return this.settingsService.create(createSettingDto);
  }

  @Patch(":key")
  // @UseGuards(RolesGuard) // Temporarily removed for testing
  // @Roles(UserRole.ADMIN) // Temporarily removed for testing
  @ApiOperation({ summary: "Update setting (Admin only)" })
  @ApiResponse({ status: 200, description: "Setting updated successfully" })
  update(
    @Param("key") key: string,
    @Body() updateSettingDto: UpdateSettingDto
  ) {
    return this.settingsService.update(key, updateSettingDto);
  }

  @Get("system")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Get system information (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "System information retrieved successfully",
  })
  getSystemInfo() {
    return this.settingsService.getSystemInfo();
  }
}
