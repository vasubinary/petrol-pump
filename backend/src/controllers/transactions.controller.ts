import { Controller, Get, Post, Body } from '@nestjs/common';
import { DatabaseService } from '../services/database.service';

@Controller('api/transactions')
export class TransactionsController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  getTransactions() {
    try {
      const transactions = this.databaseService.getTransactions();
      return {
        success: true,
        data: transactions,
        message: 'Transactions retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve transactions',
        error: error.message
      };
    }
  }

  @Post()
  createTransaction(@Body() transactionData: any) {
    try {
      const transaction = this.databaseService.createTransaction(transactionData);
      return {
        success: true,
        data: transaction,
        message: 'Transaction created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create transaction',
        error: error.message
      };
    }
  }
}
