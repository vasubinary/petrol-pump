import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { Transaction, TransactionSchema } from '../../schemas/transaction.schema';
import { Pump, PumpSchema } from '../../schemas/pump.schema';
import { Customer, CustomerSchema } from '../../schemas/customer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Transaction.name, schema: TransactionSchema },
      { name: Pump.name, schema: PumpSchema },
      { name: Customer.name, schema: CustomerSchema },
    ]),
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TransactionsService],
})
export class TransactionsModule {}
