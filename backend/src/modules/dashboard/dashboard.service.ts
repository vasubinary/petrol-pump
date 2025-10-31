import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Transaction, TransactionDocument } from '../../schemas/transaction.schema';
import { Pump, PumpDocument } from '../../schemas/pump.schema';
import { Customer, CustomerDocument } from '../../schemas/customer.schema';
import { Reward, RewardDocument } from '../../schemas/reward.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    @InjectModel(Pump.name) private pumpModel: Model<PumpDocument>,
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
    @InjectModel(Reward.name) private rewardModel: Model<RewardDocument>,
  ) {}

  async getStats(query: any) {
    const { startDate, endDate } = query;
    
    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    const [
      totalTransactions,
      totalRevenue,
      totalCustomers,
      activePumps,
      completedTransactions,
      pendingTransactions,
    ] = await Promise.all([
      this.transactionModel.countDocuments(dateFilter),
      this.transactionModel.aggregate([
        { $match: { ...dateFilter, status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      this.customerModel.countDocuments(),
      this.pumpModel.countDocuments({ status: 'ACTIVE' }),
      this.transactionModel.countDocuments({ ...dateFilter, status: 'COMPLETED' }),
      this.transactionModel.countDocuments({ ...dateFilter, status: 'PENDING' }),
    ]);

    const stats = {
      totalTransactions,
      totalRevenue: totalRevenue[0]?.total || 0,
      totalCustomers,
      activePumps,
      completedTransactions,
      pendingTransactions,
      averageTransactionValue: totalTransactions > 0 
        ? (totalRevenue[0]?.total || 0) / totalTransactions 
        : 0,
    };

    return stats;
  }

  async getSalesAnalytics(query: any) {
    const { startDate, endDate, period = 'daily' } = query;
    
    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Get sales data grouped by period
    const salesData = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : 
                     period === 'weekly' ? '%Y-%U' :
                     period === 'monthly' ? '%Y-%m' : '%Y',
              date: '$createdAt'
            }
          },
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get fuel type breakdown
    const fuelTypeBreakdown = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: '$fuelType',
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get payment method breakdown
    const paymentMethodBreakdown = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: '$paymentMethod',
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    return {
      salesData,
      fuelTypeBreakdown,
      paymentMethodBreakdown,
    };
  }

  async getPumpStatus() {
    const pumps = await this.pumpModel.find({}).sort({ name: 1 });
    
    const pumpStatus = pumps.map(pump => ({
      ...pump.toObject(),
      fuelLevelPercentage: (pump.currentLevel / pump.capacity) * 100,
      isLowFuel: (pump.currentLevel / pump.capacity) < 0.2,
    }));

    return { pumps: pumpStatus };
  }

  async getRecentTransactions(limit: number = 10) {
    const transactions = await this.transactionModel
      .find({})
      .populate('pumpId', 'name location fuelType')
      .populate('userId', 'firstName lastName')
      .populate('customerId', 'firstName lastName phone')
      .sort({ createdAt: -1 })
      .limit(limit);

    return { transactions };
  }

  async getTopCustomers(query: any) {
    const { limit = 10, startDate, endDate } = query;
    
    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    const topCustomers = await this.customerModel.aggregate([
      {
        $lookup: {
          from: 'transactions',
          localField: '_id',
          foreignField: 'customerId',
          as: 'transactions',
          pipeline: [
            { $match: { ...dateFilter, status: 'COMPLETED' } }
          ]
        }
      },
      {
        $addFields: {
          totalSpent: { $sum: '$transactions.totalAmount' },
          transactionCount: { $size: '$transactions' }
        }
      },
      { $sort: { totalPoints: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          firstName: 1,
          lastName: 1,
          phone: 1,
          totalPoints: 1,
          totalSpent: 1,
          transactionCount: 1
        }
      }
    ]);

    return { customers: topCustomers };
  }

  async getRevenueAnalytics(query: any) {
    const { startDate, endDate, period = 'daily' } = query;
    
    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Get revenue by period
    const revenueData = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : 
                     period === 'weekly' ? '%Y-%U' :
                     period === 'monthly' ? '%Y-%m' : '%Y',
              date: '$createdAt'
            }
          },
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get revenue by pump
    const revenueByPump = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: '$pumpId',
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'pumps',
          localField: '_id',
          foreignField: '_id',
          as: 'pump'
        }
      },
      {
        $project: {
          _id: 1,
          pumpName: { $arrayElemAt: ['$pump.name', 0] },
          totalAmount: 1,
          count: 1
        }
      }
    ]);

    // Get revenue by fuel type
    const revenueByFuelType = await this.transactionModel.aggregate([
      { $match: { ...dateFilter, status: 'COMPLETED' } },
      {
        $group: {
          _id: '$fuelType',
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    return {
      revenueData,
      revenueByPump,
      revenueByFuelType,
    };
  }
}
