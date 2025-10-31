import { IsString, IsEnum, IsNumber, Min, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { FuelType } from "../../../schemas/pump.schema";

export class UpdatePumpDto {
  @ApiProperty({ example: "Pump 1", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: "Main Street", required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ enum: FuelType, required: false })
  @IsOptional()
  @IsEnum(FuelType)
  fuelType?: FuelType;

  @ApiProperty({ example: 1000, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  capacity?: number;

  @ApiProperty({ example: 95.5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pricePerLiter?: number;

  @ApiProperty({ example: "supervisor123", required: false })
  @IsOptional()
  @IsString()
  supervisorId?: string;

  @ApiProperty({ example: "John Doe", required: false })
  @IsOptional()
  @IsString()
  supervisorName?: string;
}
