import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { RewardsController } from "./rewards.controller";
import { RewardsService } from "./rewards.service";
import { Reward, RewardSchema } from "../../schemas/reward.schema";
import { Customer, CustomerSchema } from "../../schemas/customer.schema";
import {
  Transaction,
  TransactionSchema,
} from "../../schemas/transaction.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Reward.name, schema: RewardSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Transaction.name, schema: TransactionSchema },
    ]),
  ],
  controllers: [RewardsController],
  providers: [RewardsService],
  exports: [RewardsService],
})
export class RewardsModule {}
