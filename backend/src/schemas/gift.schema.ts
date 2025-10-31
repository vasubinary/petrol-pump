import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type GiftDocument = Gift & Document;

export enum GiftCategory {
  BEVERAGE = "BEVERAGE",
  SERVICE = "SERVICE",
  PRODUCT = "PRODUCT",
  VOUCHER = "VOUCHER",
}

@Schema({ timestamps: true })
export class Gift {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  pointsRequired: number;

  @Prop({ required: true })
  value: number;

  @Prop({ required: true, enum: GiftCategory })
  category: GiftCategory;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  stock: number;

  @Prop({ required: false })
  imageUrl?: string;

  @Prop({ required: false })
  imageBase64?: string;
}

export const GiftSchema = SchemaFactory.createForClass(Gift);
