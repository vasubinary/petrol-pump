import { Controller, Get, Post, Put, Body, Param } from '@nestjs/common';
import { DatabaseService } from '../services/database.service';

@Controller('api/pumps')
export class PumpsController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  getPumps() {
    try {
      const pumps = this.databaseService.getPumps();
      return {
        success: true,
        data: pumps,
        message: 'Pumps retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve pumps',
        error: error.message
      };
    }
  }

  @Post()
  createPump(@Body() pumpData: any) {
    try {
      const pump = this.databaseService.createPump(pumpData);
      return {
        success: true,
        data: pump,
        message: 'Pump created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create pump',
        error: error.message
      };
    }
  }

  @Put(':id')
  updatePump(@Param('id') id: string, @Body() updates: any) {
    try {
      const pump = this.databaseService.updatePump(parseInt(id), updates);
      if (pump) {
        return {
          success: true,
          data: pump,
          message: 'Pump updated successfully'
        };
      } else {
        return {
          success: false,
          message: 'Pump not found'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update pump',
        error: error.message
      };
    }
  }
}
