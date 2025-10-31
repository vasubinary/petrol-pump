import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RewardDocument = Reward & Document;

export enum RewardType {
  POINTS = 'POINTS',
  DISCOUNT = 'DISCOUNT',
  CASHBACK = 'CASHBACK',
  GIFT = 'GIFT',
}

@Schema({ timestamps: true })
export class Reward {
  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Transaction' })
  transactionId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ required: true, enum: RewardType })
  type: RewardType;

  @Prop({ required: true })
  points: number;

  @Prop()
  value?: number;

  @Prop({ required: true })
  description: string;

  @Prop({ default: false })
  isRedeemed: boolean;

  @Prop()
  redeemedAt?: Date;

  @Prop()
  expiresAt?: Date;
}

export const RewardSchema = SchemaFactory.createForClass(Reward);
