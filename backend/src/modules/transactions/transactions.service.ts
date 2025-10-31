import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Transaction, TransactionDocument } from '../../schemas/transaction.schema';
import { Pump, PumpDocument } from '../../schemas/pump.schema';
import { Customer, CustomerDocument } from '../../schemas/customer.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    @InjectModel(Pump.name) private pumpModel: Model<PumpDocument>,
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
  ) {}

  async create(createTransactionDto: CreateTransactionDto, userId: string) {
    const { pumpId, fuelType, quantity, paymentMethod, customerId } = createTransactionDto;

    // Get pump details
    const pump = await this.pumpModel.findById(pumpId);
    if (!pump) {
      throw new NotFoundException('Pump not found');
    }

    if (pump.status !== 'ACTIVE') {
      throw new BadRequestException('Pump is not available for transactions');
    }

    if (pump.fuelType !== fuelType) {
      throw new BadRequestException('Fuel type mismatch');
    }

    if (pump.currentLevel < quantity) {
      throw new BadRequestException('Insufficient fuel in pump');
    }

    // Calculate total amount
    const totalAmount = quantity * pump.pricePerLiter;

    // Generate transaction ID and receipt number
    const transactionId = this.generateTransactionId();
    const receiptNumber = this.generateReceiptNumber();

    // Create transaction
    const transaction = new this.transactionModel({
      pumpId,
      userId,
      customerId: customerId || null,
      fuelType,
      quantity,
      pricePerLiter: pump.pricePerLiter,
      totalAmount,
      paymentMethod,
      transactionId,
      receiptNumber,
    });

    const savedTransaction = await transaction.save();

    // Update pump fuel level
    await this.pumpModel.findByIdAndUpdate(pumpId, {
      currentLevel: pump.currentLevel - quantity,
    });

    return savedTransaction.populate('pumpId', 'name location fuelType');
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, status, paymentMethod, fuelType, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (status) filter.status = status;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (fuelType) filter.fuelType = fuelType;
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const [transactions, total] = await Promise.all([
      this.transactionModel
        .find(filter)
        .populate('pumpId', 'name location fuelType')
        .populate('userId', 'firstName lastName email')
        .populate('customerId', 'firstName lastName phone')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.transactionModel.countDocuments(filter),
    ]);

    return {
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const transaction = await this.transactionModel
      .findById(id)
      .populate('pumpId', 'name location fuelType')
      .populate('userId', 'firstName lastName email')
      .populate('customerId', 'firstName lastName phone');

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async update(id: string, updateTransactionDto: UpdateTransactionDto) {
    const transaction = await this.transactionModel.findByIdAndUpdate(
      id,
      updateTransactionDto,
      { new: true }
    ).populate('pumpId', 'name location fuelType');

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async cancel(id: string, reason?: string) {
    const transaction = await this.transactionModel.findById(id);
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status === 'CANCELLED') {
      throw new BadRequestException('Transaction is already cancelled');
    }

    // Update transaction status
    await this.transactionModel.findByIdAndUpdate(id, { status: 'CANCELLED' });

    // Restore fuel level in pump
    const pump = await this.pumpModel.findById(transaction.pumpId);
    if (pump) {
      await this.pumpModel.findByIdAndUpdate(transaction.pumpId, {
        currentLevel: pump.currentLevel + transaction.quantity,
      });
    }

    return { message: 'Transaction cancelled successfully' };
  }

  async getReceipt(id: string) {
    const transaction = await this.transactionModel
      .findById(id)
      .populate('pumpId', 'name location fuelType')
      .populate('userId', 'firstName lastName')
      .populate('customerId', 'firstName lastName phone');

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return {
      transactionId: transaction.transactionId,
      receiptNumber: transaction.receiptNumber,
      date: (transaction as any).createdAt,
      pump: transaction.pumpId,
      operator: transaction.userId,
      customer: transaction.customerId,
      fuelType: transaction.fuelType,
      quantity: transaction.quantity,
      pricePerLiter: transaction.pricePerLiter,
      totalAmount: transaction.totalAmount,
      paymentMethod: transaction.paymentMethod,
      status: transaction.status,
    };
  }

  private generateTransactionId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 4);
    return `TXN-${timestamp}-${random}`.toUpperCase();
  }

  private generateReceiptNumber(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 3);
    return `RCP-${timestamp}-${random}`.toUpperCase();
  }
}
