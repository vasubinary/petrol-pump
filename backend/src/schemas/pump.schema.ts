import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type PumpDocument = Pump & Document;

export enum PumpStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  MAINTENANCE = "MAINTENANCE",
  OUT_OF_ORDER = "OUT_OF_ORDER",
}

export enum FuelType {
  PETROL = "PETROL",
  DIESEL = "DIESEL",
  CNG = "CNG",
  LPG = "LPG",
}

@Schema({ timestamps: true })
export class Pump {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true, enum: PumpStatus, default: PumpStatus.ACTIVE })
  status: PumpStatus;

  @Prop({ required: true, enum: FuelType })
  fuelType: FuelType;

  @Prop({ type: [String], enum: FuelType, required: false })
  fuelTypes?: FuelType[];

  @Prop({ required: true })
  capacity: number;

  @Prop({ required: true })
  currentLevel: number;

  @Prop({ required: true })
  pricePerLiter: number;

  @Prop({ required: false })
  supervisorId?: string;

  @Prop({ required: false })
  supervisorName?: string;
}

export const PumpSchema = SchemaFactory.createForClass(Pump);
