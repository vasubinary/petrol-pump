import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSettingDto {
  @ApiProperty({ example: 'app_name' })
  @IsString()
  key: string;

  @ApiProperty({ example: 'Petrol Pump Management' })
  @IsString()
  value: string;

  @ApiProperty({ example: 'string', enum: ['string', 'number', 'boolean', 'json'] })
  @IsEnum(['string', 'number', 'boolean', 'json'])
  type: 'string' | 'number' | 'boolean' | 'json';
}
