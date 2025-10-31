import { IsString, IsEnum, IsNumber, Min, IsOptional, IsMongoId, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RewardType } from '../../../schemas/reward.schema';

export class CreateRewardDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsMongoId()
  customerId: string;

  @ApiProperty({ enum: RewardType, example: RewardType.POINTS })
  @IsEnum(RewardType)
  type: RewardType;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(0)
  points: number;

  @ApiProperty({ example: 10.00, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;

  @ApiProperty({ example: 'Welcome bonus' })
  @IsString()
  description: string;

  @ApiProperty({ example: '2024-12-31T23:59:59.000Z', required: false })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
