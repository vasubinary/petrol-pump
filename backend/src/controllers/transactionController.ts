import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';
import { generateTransactionId, generateReceiptNumber } from '@/utils/helpers';

export const getTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const paymentMethod = req.query.paymentMethod as string;
    const fuelType = req.query.fuelType as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (fuelType) where.fuelType = fuelType;
    
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [transactions, total] = await Promise.all([
      prisma.pumpTransaction.findMany({
        where,
        skip,
        take: limit,
        include: {
          pump: {
            select: { name: true, location: true, fuelType: true },
          },
          user: {
            select: { firstName: true, lastName: true, email: true },
          },
          customer: {
            select: { firstName: true, lastName: true, phone: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pumpTransaction.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch transactions' },
    });
  }
};

export const getTransactionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const transaction = await prisma.pumpTransaction.findUnique({
      where: { id },
      include: {
        pump: {
          select: { name: true, location: true, fuelType: true },
        },
        user: {
          select: { firstName: true, lastName: true, email: true },
        },
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
        rewards: true,
      },
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        error: { message: 'Transaction not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    logger.error('Get transaction by ID error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch transaction' },
    });
  }
};

export const createTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { pumpId, fuelType, quantity, paymentMethod, customerId } = req.body;
    const userId = (req as AuthRequest).user!.id;

    // Get pump details
    const pump = await prisma.pump.findUnique({
      where: { id: pumpId },
    });

    if (!pump) {
      res.status(404).json({
        success: false,
        error: { message: 'Pump not found' },
      });
      return;
    }

    if (pump.status !== 'ACTIVE') {
      res.status(400).json({
        success: false,
        error: { message: 'Pump is not available for transactions' },
      });
      return;
    }

    if (pump.fuelType !== fuelType) {
      res.status(400).json({
        success: false,
        error: { message: 'Fuel type mismatch' },
      });
      return;
    }

    if (pump.currentLevel < quantity) {
      res.status(400).json({
        success: false,
        error: { message: 'Insufficient fuel in pump' },
      });
      return;
    }

    // Calculate total amount
    const totalAmount = quantity * pump.pricePerLiter;

    // Generate transaction ID and receipt number
    const transactionId = generateTransactionId();
    const receiptNumber = generateReceiptNumber();

    // Create transaction
    const transaction = await prisma.pumpTransaction.create({
      data: {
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
      },
      include: {
        pump: {
          select: { name: true, location: true },
        },
        user: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    // Update pump fuel level
    await prisma.pump.update({
      where: { id: pumpId },
      data: {
        currentLevel: pump.currentLevel - quantity,
      },
    });

    logger.info(`New transaction created: ${transactionId} by ${(req as AuthRequest).user?.email}`);

    res.status(201).json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    logger.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create transaction' },
    });
  }
};

export const updateTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, quantity, paymentMethod } = req.body;

    const transaction = await prisma.pumpTransaction.findUnique({
      where: { id },
      include: { pump: true },
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        error: { message: 'Transaction not found' },
      });
      return;
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (quantity) {
      updateData.quantity = quantity;
      updateData.totalAmount = quantity * transaction.pricePerLiter;
    }
    if (paymentMethod) updateData.paymentMethod = paymentMethod;

    const updatedTransaction = await prisma.pumpTransaction.update({
      where: { id },
      data: updateData,
      include: {
        pump: {
          select: { name: true, location: true },
        },
        user: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    logger.info(`Transaction updated: ${transaction.transactionId} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { transaction: updatedTransaction },
    });
  } catch (error) {
    logger.error('Update transaction error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update transaction' },
    });
  }
};

export const cancelTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const transaction = await prisma.pumpTransaction.findUnique({
      where: { id },
      include: { pump: true },
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        error: { message: 'Transaction not found' },
      });
      return;
    }

    if (transaction.status === 'CANCELLED') {
      res.status(400).json({
        success: false,
        error: { message: 'Transaction is already cancelled' },
      });
      return;
    }

    // Update transaction status
    await prisma.pumpTransaction.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    // Restore fuel level in pump
    await prisma.pump.update({
      where: { id: transaction.pumpId },
      data: {
        currentLevel: transaction.pump.currentLevel + transaction.quantity,
      },
    });

    logger.info(`Transaction cancelled: ${transaction.transactionId} by ${(req as AuthRequest).user?.email}. Reason: ${reason || 'No reason provided'}`);

    res.json({
      success: true,
      message: 'Transaction cancelled successfully',
    });
  } catch (error) {
    logger.error('Cancel transaction error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to cancel transaction' },
    });
  }
};

export const getTransactionReceipt = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const transaction = await prisma.pumpTransaction.findUnique({
      where: { id },
      include: {
        pump: {
          select: { name: true, location: true },
        },
        user: {
          select: { firstName: true, lastName: true },
        },
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
      },
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        error: { message: 'Transaction not found' },
      });
      return;
    }

    // Generate receipt data
    const receipt = {
      transactionId: transaction.transactionId,
      receiptNumber: transaction.receiptNumber,
      date: transaction.createdAt,
      pump: transaction.pump,
      operator: transaction.user,
      customer: transaction.customer,
      fuelType: transaction.fuelType,
      quantity: transaction.quantity,
      pricePerLiter: transaction.pricePerLiter,
      totalAmount: transaction.totalAmount,
      paymentMethod: transaction.paymentMethod,
      status: transaction.status,
    };

    res.json({
      success: true,
      data: { receipt },
    });
  } catch (error) {
    logger.error('Get transaction receipt error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to generate receipt' },
    });
  }
};
