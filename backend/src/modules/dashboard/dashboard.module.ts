import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Transaction, TransactionSchema } from '../../schemas/transaction.schema';
import { Pump, PumpSchema } from '../../schemas/pump.schema';
import { Customer, CustomerSchema } from '../../schemas/customer.schema';
import { Reward, RewardSchema } from '../../schemas/reward.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Transaction.name, schema: TransactionSchema },
      { name: Pump.name, schema: PumpSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Reward.name, schema: RewardSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
