import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.lte = new Date(endDate);
    }

    const [
      totalTransactions,
      totalRevenue,
      totalCustomers,
      activePumps,
      completedTransactions,
      pendingTransactions,
    ] = await Promise.all([
      prisma.pumpTransaction.count({ where: dateFilter }),
      prisma.pumpTransaction.aggregate({
        _sum: { totalAmount: true },
        where: { ...dateFilter, status: 'COMPLETED' },
      }),
      prisma.customer.count(),
      prisma.pump.count({ where: { status: 'ACTIVE' } }),
      prisma.pumpTransaction.count({
        where: { ...dateFilter, status: 'COMPLETED' },
      }),
      prisma.pumpTransaction.count({
        where: { ...dateFilter, status: 'PENDING' },
      }),
    ]);

    const stats = {
      totalTransactions,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalCustomers,
      activePumps,
      completedTransactions,
      pendingTransactions,
      averageTransactionValue: totalTransactions > 0 
        ? (totalRevenue._sum.totalAmount || 0) / totalTransactions 
        : 0,
    };

    res.json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch dashboard statistics' },
    });
  }
};

export const getSalesAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    const period = req.query.period as string || 'daily';

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.lte = new Date(endDate);
    }

    // Get sales data grouped by period
    const salesData = await prisma.pumpTransaction.groupBy({
      by: ['createdAt'],
      _sum: { totalAmount: true },
      _count: { id: true },
      where: { ...dateFilter, status: 'COMPLETED' },
      orderBy: { createdAt: 'asc' },
    });

    // Get fuel type breakdown
    const fuelTypeBreakdown = await prisma.pumpTransaction.groupBy({
      by: ['fuelType'],
      _sum: { totalAmount: true },
      _count: { id: true },
      where: { ...dateFilter, status: 'COMPLETED' },
    });

    // Get payment method breakdown
    const paymentMethodBreakdown = await prisma.pumpTransaction.groupBy({
      by: ['paymentMethod'],
      _sum: { totalAmount: true },
      _count: { id: true },
      where: { ...dateFilter, status: 'COMPLETED' },
    });

    res.json({
      success: true,
      data: {
        salesData,
        fuelTypeBreakdown,
        paymentMethodBreakdown,
      },
    });
  } catch (error) {
    logger.error('Get sales analytics error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch sales analytics' },
    });
  }
};

export const getPumpStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const pumps = await prisma.pump.findMany({
      select: {
        id: true,
        name: true,
        location: true,
        status: true,
        fuelType: true,
        capacity: true,
        currentLevel: true,
        pricePerLiter: true,
      },
      orderBy: { name: 'asc' },
    });

    const pumpStatus = pumps.map(pump => ({
      ...pump,
      fuelLevelPercentage: (pump.currentLevel / pump.capacity) * 100,
      isLowFuel: (pump.currentLevel / pump.capacity) < 0.2,
    }));

    res.json({
      success: true,
      data: { pumps: pumpStatus },
    });
  } catch (error) {
    logger.error('Get pump status error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch pump status' },
    });
  }
};

export const getRecentTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const transactions = await prisma.pumpTransaction.findMany({
      take: limit,
      include: {
        pump: {
          select: { name: true, location: true, fuelType: true },
        },
        user: {
          select: { firstName: true, lastName: true },
        },
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { transactions },
    });
  } catch (error) {
    logger.error('Get recent transactions error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch recent transactions' },
    });
  }
};

export const getTopCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.lte = new Date(endDate);
    }

    const topCustomers = await prisma.customer.findMany({
      take: limit,
      include: {
        transactions: {
          where: { ...dateFilter, status: 'COMPLETED' },
          select: { totalAmount: true },
        },
        _count: {
          select: {
            transactions: {
              where: { ...dateFilter, status: 'COMPLETED' },
            },
          },
        },
      },
      orderBy: {
        totalPoints: 'desc',
      },
    });

    const customersWithStats = topCustomers.map(customer => ({
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone,
      totalPoints: customer.totalPoints,
      totalSpent: customer.transactions.reduce((sum, t) => sum + t.totalAmount, 0),
      transactionCount: customer._count.transactions,
    }));

    res.json({
      success: true,
      data: { customers: customersWithStats },
    });
  } catch (error) {
    logger.error('Get top customers error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch top customers' },
    });
  }
};

export const getRevenueAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    const period = req.query.period as string || 'daily';

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.lte = new Date(endDate);
    }

    // Get revenue by period
    const revenueData = await prisma.pumpTransaction.groupBy({
      by: ['createdAt'],
      _sum: { totalAmount: true },
      where: { ...dateFilter, status: 'COMPLETED' },
      orderBy: { createdAt: 'asc' },
    });

    // Get revenue by pump
    const revenueByPump = await prisma.pumpTransaction.groupBy({
      by: ['pumpId'],
      _sum: { totalAmount: true },
      _count: { id: true },
      where: { ...dateFilter, status: 'COMPLETED' },
    });

    // Get revenue by fuel type
    const revenueByFuelType = await prisma.pumpTransaction.groupBy({
      by: ['fuelType'],
      _sum: { totalAmount: true },
      _count: { id: true },
      where: { ...dateFilter, status: 'COMPLETED' },
    });

    res.json({
      success: true,
      data: {
        revenueData,
        revenueByPump,
        revenueByFuelType,
      },
    });
  } catch (error) {
    logger.error('Get revenue analytics error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch revenue analytics' },
    });
  }
};
