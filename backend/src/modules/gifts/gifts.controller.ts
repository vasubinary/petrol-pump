import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";

import { GiftsService } from "./gifts.service";
import { CreateGiftDto } from "./dto/create-gift.dto";
import { UpdateGiftDto } from "./dto/update-gift.dto";

@ApiTags("Gifts")
@Controller("gifts")
export class GiftsController {
  constructor(private readonly giftsService: GiftsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new gift" })
  @ApiResponse({ status: 201, description: "Gift created successfully" })
  create(@Body() createGiftDto: CreateGiftDto) {
    console.log("🔧 Backend: Gifts controller - Creating gift:", createGiftDto);
    return this.giftsService.create(createGiftDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all gifts" })
  @ApiResponse({ status: 200, description: "Gifts retrieved successfully" })
  findAll(@Query() query: any) {
    return this.giftsService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get gift by ID" })
  @ApiResponse({ status: 200, description: "Gift retrieved successfully" })
  @ApiResponse({ status: 404, description: "Gift not found" })
  findOne(@Param("id") id: string) {
    return this.giftsService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update gift" })
  @ApiResponse({ status: 200, description: "Gift updated successfully" })
  @ApiResponse({ status: 404, description: "Gift not found" })
  update(@Param("id") id: string, @Body() updateGiftDto: UpdateGiftDto) {
    console.log("🔧 Backend: Gifts controller - Updating gift with ID:", id);
    console.log("🔧 Backend: Gifts controller - Update data:", updateGiftDto);
    return this.giftsService.update(id, updateGiftDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete gift" })
  @ApiResponse({ status: 200, description: "Gift deleted successfully" })
  @ApiResponse({ status: 404, description: "Gift not found" })
  remove(@Param("id") id: string) {
    return this.giftsService.remove(id);
  }
}
