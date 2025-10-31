import { Controller, Get, Post, Body } from '@nestjs/common';
import { DatabaseService } from '../services/database.service';

@Controller('api/rewards')
export class RewardsController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  getRewards() {
    try {
      const rewards = this.databaseService.getRewards();
      return {
        success: true,
        data: rewards,
        message: 'Rewards retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve rewards',
        error: error.message
      };
    }
  }

  @Post()
  createReward(@Body() rewardData: any) {
    try {
      const reward = this.databaseService.createReward(rewardData);
      return {
        success: true,
        data: reward,
        message: 'Reward created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create reward',
        error: error.message
      };
    }
  }
}
