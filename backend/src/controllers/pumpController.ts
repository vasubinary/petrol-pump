import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getPumps = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const fuelType = req.query.fuelType as string;

    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (fuelType) where.fuelType = fuelType;

    const [pumps, total] = await Promise.all([
      prisma.pump.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pump.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        pumps,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get pumps error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch pumps' },
    });
  }
};

export const getPumpById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const pump = await prisma.pump.findUnique({
      where: { id },
      include: {
        transactions: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
        maintenanceLogs: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
    });

    if (!pump) {
      res.status(404).json({
        success: false,
        error: { message: 'Pump not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: { pump },
    });
  } catch (error) {
    logger.error('Get pump by ID error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch pump' },
    });
  }
};

export const createPump = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, location, fuelType, capacity, currentLevel, pricePerLiter } = req.body;

    const pump = await prisma.pump.create({
      data: {
        name,
        location,
        fuelType,
        capacity,
        currentLevel,
        pricePerLiter,
      },
    });

    logger.info(`New pump created: ${pump.name} by ${(req as AuthRequest).user?.email}`);

    res.status(201).json({
      success: true,
      data: { pump },
    });
  } catch (error) {
    logger.error('Create pump error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create pump' },
    });
  }
};

export const updatePump = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, location, fuelType, capacity, pricePerLiter } = req.body;

    const pump = await prisma.pump.update({
      where: { id },
      data: {
        name,
        location,
        fuelType,
        capacity,
        pricePerLiter,
      },
    });

    logger.info(`Pump updated: ${pump.name} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { pump },
    });
  } catch (error) {
    logger.error('Update pump error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update pump' },
    });
  }
};

export const updatePumpStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const pump = await prisma.pump.update({
      where: { id },
      data: { status },
    });

    logger.info(`Pump status updated: ${pump.name} to ${status} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { pump },
    });
  } catch (error) {
    logger.error('Update pump status error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update pump status' },
    });
  }
};

export const updatePumpLevel = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { currentLevel } = req.body;

    // Validate that current level doesn't exceed capacity
    const pump = await prisma.pump.findUnique({
      where: { id },
    });

    if (!pump) {
      res.status(404).json({
        success: false,
        error: { message: 'Pump not found' },
      });
      return;
    }

    if (currentLevel > pump.capacity) {
      res.status(400).json({
        success: false,
        error: { message: 'Current level cannot exceed pump capacity' },
      });
      return;
    }

    const updatedPump = await prisma.pump.update({
      where: { id },
      data: { currentLevel },
    });

    logger.info(`Pump fuel level updated: ${pump.name} to ${currentLevel}L by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { pump: updatedPump },
    });
  } catch (error) {
    logger.error('Update pump level error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update pump level' },
    });
  }
};

export const getPumpTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const skip = (page - 1) * limit;

    const where: any = { pumpId: id };
    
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
    logger.error('Get pump transactions error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch pump transactions' },
    });
  }
};

export const deletePump = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if pump has any transactions
    const transactionCount = await prisma.pumpTransaction.count({
      where: { pumpId: id },
    });

    if (transactionCount > 0) {
      res.status(400).json({
        success: false,
        error: { message: 'Cannot delete pump with existing transactions' },
      });
      return;
    }

    const pump = await prisma.pump.delete({
      where: { id },
    });

    logger.info(`Pump deleted: ${pump.name} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      message: 'Pump deleted successfully',
    });
  } catch (error) {
    logger.error('Delete pump error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete pump' },
    });
  }
};
