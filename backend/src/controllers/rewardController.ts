import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getRewards = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const type = req.query.type as string;
    const isRedeemed = req.query.isRedeemed as string;
    const customerId = req.query.customerId as string;

    const skip = (page - 1) * limit;

    const where: any = {};
    if (type) where.type = type;
    if (isRedeemed !== undefined) where.isRedeemed = isRedeemed === 'true';
    if (customerId) where.customerId = customerId;

    const [rewards, total] = await Promise.all([
      prisma.reward.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: {
            select: { firstName: true, lastName: true, phone: true },
          },
          transaction: {
            select: { transactionId: true, totalAmount: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.reward.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        rewards,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get rewards error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch rewards' },
    });
  }
};

export const getRewardById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const reward = await prisma.reward.findUnique({
      where: { id },
      include: {
        customer: {
          select: { firstName: true, lastName: true, phone: true, email: true },
        },
        transaction: {
          select: { transactionId: true, totalAmount: true, createdAt: true },
        },
        user: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    if (!reward) {
      res.status(404).json({
        success: false,
        error: { message: 'Reward not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: { reward },
    });
  } catch (error) {
    logger.error('Get reward by ID error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch reward' },
    });
  }
};

export const createReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      customerId,
      type,
      points,
      value,
      description,
      expiresAt,
    } = req.body;
    const userId = (req as AuthRequest).user!.id;

    // Check if customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      res.status(404).json({
        success: false,
        error: { message: 'Customer not found' },
      });
      return;
    }

    const reward = await prisma.reward.create({
      data: {
        customerId,
        userId,
        type,
        points,
        value,
        description,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      include: {
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
      },
    });

    // Update customer's total points
    await prisma.customer.update({
      where: { id: customerId },
      data: {
        totalPoints: customer.totalPoints + points,
      },
    });

    logger.info(`New reward created for customer ${customer.phone} by ${(req as AuthRequest).user?.email}`);

    res.status(201).json({
      success: true,
      data: { reward },
    });
  } catch (error) {
    logger.error('Create reward error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create reward' },
    });
  }
};

export const updateReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { type, points, value, description, expiresAt } = req.body;

    const existingReward = await prisma.reward.findUnique({
      where: { id },
    });

    if (!existingReward) {
      res.status(404).json({
        success: false,
        error: { message: 'Reward not found' },
      });
      return;
    }

    if (existingReward.isRedeemed) {
      res.status(400).json({
        success: false,
        error: { message: 'Cannot update redeemed reward' },
      });
      return;
    }

    const reward = await prisma.reward.update({
      where: { id },
      data: {
        type,
        points,
        value,
        description,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      include: {
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
      },
    });

    logger.info(`Reward updated: ${id} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { reward },
    });
  } catch (error) {
    logger.error('Update reward error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update reward' },
    });
  }
};

export const redeemReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { redeemedAt } = req.body;

    const reward = await prisma.reward.findUnique({
      where: { id },
      include: { customer: true },
    });

    if (!reward) {
      res.status(404).json({
        success: false,
        error: { message: 'Reward not found' },
      });
      return;
    }

    if (reward.isRedeemed) {
      res.status(400).json({
        success: false,
        error: { message: 'Reward already redeemed' },
      });
      return;
    }

    if (reward.expiresAt && new Date() > reward.expiresAt) {
      res.status(400).json({
        success: false,
        error: { message: 'Reward has expired' },
      });
      return;
    }

    const updatedReward = await prisma.reward.update({
      where: { id },
      data: {
        isRedeemed: true,
        redeemedAt: redeemedAt ? new Date(redeemedAt) : new Date(),
      },
      include: {
        customer: {
          select: { firstName: true, lastName: true, phone: true },
        },
      },
    });

    logger.info(`Reward redeemed: ${id} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { reward: updatedReward },
    });
  } catch (error) {
    logger.error('Redeem reward error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to redeem reward' },
    });
  }
};

export const getRewardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalRewards,
      redeemedRewards,
      expiredRewards,
      totalPoints,
      rewardsByType,
    ] = await Promise.all([
      prisma.reward.count(),
      prisma.reward.count({ where: { isRedeemed: true } }),
      prisma.reward.count({
        where: {
          isRedeemed: false,
          expiresAt: { lt: new Date() },
        },
      }),
      prisma.reward.aggregate({
        _sum: { points: true },
        where: { isRedeemed: false },
      }),
      prisma.reward.groupBy({
        by: ['type'],
        _count: { type: true },
        _sum: { points: true },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalRewards,
        redeemedRewards,
        expiredRewards,
        activeRewards: totalRewards - redeemedRewards - expiredRewards,
        totalPoints: totalPoints._sum.points || 0,
        rewardsByType,
      },
    });
  } catch (error) {
    logger.error('Get reward stats error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch reward statistics' },
    });
  }
};
