import {
  IsString,
  IsEnum,
  IsNumber,
  Min,
  IsOptional,
  IsArray,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { FuelType, PumpStatus } from "../../../schemas/pump.schema";

export class CreatePumpDto {
  @ApiProperty({ example: "Pump 1" })
  @IsString()
  name: string;

  @ApiProperty({ example: "Main Street" })
  @IsString()
  location: string;

  @ApiProperty({ enum: FuelType, example: FuelType.PETROL })
  @IsEnum(FuelType)
  fuelType: FuelType;

  @ApiProperty({
    type: [String],
    enum: FuelType,
    example: [FuelType.PETROL, FuelType.DIESEL],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(FuelType, { each: true })
  fuelTypes?: FuelType[];

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @Min(0)
  capacity: number;

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @Min(0)
  currentLevel: number;

  @ApiProperty({ example: 95.5 })
  @IsNumber()
  @Min(0)
  pricePerLiter: number;

  @ApiProperty({ example: "supervisor123", required: false })
  @IsOptional()
  @IsString()
  supervisorId?: string;

  @ApiProperty({ example: "John Doe", required: false })
  @IsOptional()
  @IsString()
  supervisorName?: string;

  @ApiProperty({
    enum: PumpStatus,
    example: PumpStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(PumpStatus)
  status?: PumpStatus;
}
