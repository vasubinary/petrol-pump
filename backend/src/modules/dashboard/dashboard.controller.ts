import { 
  Controller, 
  Get, 
  Query, 
  UseGuards 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../schemas/user.schema';

@ApiTags('Dashboard')
@Controller('dashboard')
// @UseGuards(JwtAuthGuard) // Temporarily disabled for testing
// @ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('test')
  @ApiOperation({ summary: 'Test endpoint' })
  @ApiResponse({ status: 200, description: 'Test successful' })
  test() {
    return { message: 'Dashboard API is working!', timestamp: new Date().toISOString() };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStats(@Query() query: any) {
    try {
      const stats = await this.dashboardService.getStats(query);
      return { success: true, data: stats };
    } catch (error) {
      console.error('Dashboard stats error:', error);
      return { success: false, error: error.message };
    }
  }

  @Get('sales')
  @ApiOperation({ summary: 'Get sales analytics' })
  @ApiResponse({ status: 200, description: 'Sales analytics retrieved successfully' })
  getSalesAnalytics(@Query() query: any) {
    return this.dashboardService.getSalesAnalytics(query);
  }

  @Get('pumps/status')
  @ApiOperation({ summary: 'Get pump status overview' })
  @ApiResponse({ status: 200, description: 'Pump status retrieved successfully' })
  getPumpStatus() {
    return this.dashboardService.getPumpStatus();
  }

  @Get('transactions/recent')
  @ApiOperation({ summary: 'Get recent transactions' })
  @ApiResponse({ status: 200, description: 'Recent transactions retrieved successfully' })
  getRecentTransactions(@Query('limit') limit?: number) {
    return this.dashboardService.getRecentTransactions(limit);
  }

  @Get('customers/top')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Get top customers (Admin/Supervisor only)' })
  @ApiResponse({ status: 200, description: 'Top customers retrieved successfully' })
  getTopCustomers(@Query() query: any) {
    return this.dashboardService.getTopCustomers(query);
  }

  @Get('revenue')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get revenue analytics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Revenue analytics retrieved successfully' })
  getRevenueAnalytics(@Query() query: any) {
    return this.dashboardService.getRevenueAnalytics(query);
  }
}
