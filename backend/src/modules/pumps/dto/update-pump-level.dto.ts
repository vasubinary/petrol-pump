import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePumpLevelDto {
  @ApiProperty({ example: 800 })
  @IsNumber()
  @Min(0)
  currentLevel: number;
}
