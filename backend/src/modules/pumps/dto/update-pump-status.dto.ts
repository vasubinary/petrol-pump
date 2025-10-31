import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PumpStatus } from '../../../schemas/pump.schema';

export class UpdatePumpStatusDto {
  @ApiProperty({ enum: PumpStatus, example: PumpStatus.ACTIVE })
  @IsEnum(PumpStatus)
  status: PumpStatus;
}
