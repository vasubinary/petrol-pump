import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";

import { PumpsService } from "./pumps.service";
import { CreatePumpDto } from "./dto/create-pump.dto";
import { UpdatePumpDto } from "./dto/update-pump.dto";
import { UpdatePumpStatusDto } from "./dto/update-pump-status.dto";
import { UpdatePumpLevelDto } from "./dto/update-pump-level.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../../schemas/user.schema";

@ApiTags("Pumps")
@Controller("pumps")
export class PumpsController {
  constructor(private readonly pumpsService: PumpsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new pump" })
  @ApiResponse({ status: 201, description: "Pump created successfully" })
  create(@Body() createPumpDto: CreatePumpDto) {
    console.log("🔧 Backend: Pumps controller - Creating pump:", createPumpDto);
    return this.pumpsService.create(createPumpDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all pumps" })
  @ApiResponse({ status: 200, description: "Pumps retrieved successfully" })
  findAll(@Query() query: any) {
    return this.pumpsService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get pump by ID" })
  @ApiResponse({ status: 200, description: "Pump retrieved successfully" })
  @ApiResponse({ status: 404, description: "Pump not found" })
  findOne(@Param("id") id: string) {
    return this.pumpsService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update pump" })
  @ApiResponse({ status: 200, description: "Pump updated successfully" })
  @ApiResponse({ status: 404, description: "Pump not found" })
  update(@Param("id") id: string, @Body() updatePumpDto: UpdatePumpDto) {
    console.log("🔧 Backend: Pumps controller - Updating pump with ID:", id);
    console.log("🔧 Backend: Pumps controller - Update data:", updatePumpDto);
    return this.pumpsService.update(id, updatePumpDto);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Update pump status" })
  @ApiResponse({ status: 200, description: "Pump status updated successfully" })
  @ApiResponse({ status: 404, description: "Pump not found" })
  updateStatus(
    @Param("id") id: string,
    @Body() updatePumpStatusDto: UpdatePumpStatusDto
  ) {
    console.log(
      "🔧 Backend: Pumps controller - Updating pump status for ID:",
      id
    );
    console.log(
      "🔧 Backend: Pumps controller - Status update data:",
      updatePumpStatusDto
    );
    return this.pumpsService.updateStatus(id, updatePumpStatusDto);
  }

  @Patch(":id/level")
  @ApiOperation({ summary: "Update pump fuel level" })
  @ApiResponse({ status: 200, description: "Pump level updated successfully" })
  @ApiResponse({ status: 404, description: "Pump not found" })
  updateLevel(
    @Param("id") id: string,
    @Body() updatePumpLevelDto: UpdatePumpLevelDto
  ) {
    return this.pumpsService.updateLevel(id, updatePumpLevelDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete pump" })
  @ApiResponse({ status: 200, description: "Pump deleted successfully" })
  @ApiResponse({ status: 404, description: "Pump not found" })
  remove(@Param("id") id: string) {
    return this.pumpsService.remove(id);
  }
}
