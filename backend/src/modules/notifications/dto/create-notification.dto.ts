import { IsString, IsEnum, IsOptional, IsMongoId, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../../../schemas/notification.schema';

export class CreateNotificationDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', required: false })
  @IsOptional()
  @IsMongoId()
  userId?: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', required: false })
  @IsOptional()
  @IsMongoId()
  customerId?: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.TRANSACTION })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ example: 'New Transaction' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'You have a new transaction' })
  @IsString()
  message: string;

  @ApiProperty({ example: { transactionId: 'TXN-123' }, required: false })
  @IsOptional()
  @IsObject()
  data?: any;
}
