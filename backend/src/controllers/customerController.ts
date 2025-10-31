import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;

    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        customers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch customers' },
    });
  }
};

export const getCustomerById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        transactions: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            pump: {
              select: { name: true, location: true },
            },
          },
        },
        rewards: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!customer) {
      res.status(404).json({
        success: false,
        error: { message: 'Customer not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: { customer },
    });
  } catch (error) {
    logger.error('Get customer by ID error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch customer' },
    });
  }
};

export const createCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      phone,
      firstName,
      lastName,
      email,
      dateOfBirth,
      address,
      city,
      state,
      pincode,
    } = req.body;

    // Check if customer already exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { phone },
    });

    if (existingCustomer) {
      res.status(400).json({
        success: false,
        error: { message: 'Customer already exists with this phone number' },
      });
      return;
    }

    // Check email uniqueness if provided
    if (email) {
      const existingEmail = await prisma.customer.findUnique({
        where: { email },
      });

      if (existingEmail) {
        res.status(400).json({
          success: false,
          error: { message: 'Customer already exists with this email' },
        });
        return;
      }
    }

    const customer = await prisma.customer.create({
      data: {
        phone,
        firstName,
        lastName,
        email,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        address,
        city,
        state,
        pincode,
      },
    });

    logger.info(`New customer created: ${customer.phone} by ${(req as AuthRequest).user?.email}`);

    res.status(201).json({
      success: true,
      data: { customer },
    });
  } catch (error) {
    logger.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create customer' },
    });
  }
};

export const updateCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      email,
      dateOfBirth,
      address,
      city,
      state,
      pincode,
    } = req.body;

    // Check if customer exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        error: { message: 'Customer not found' },
      });
      return;
    }

    // Check email uniqueness if provided
    if (email && email !== existingCustomer.email) {
      const existingEmail = await prisma.customer.findUnique({
        where: { email },
      });

      if (existingEmail) {
        res.status(400).json({
          success: false,
          error: { message: 'Customer already exists with this email' },
        });
        return;
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        address,
        city,
        state,
        pincode,
      },
    });

    logger.info(`Customer updated: ${customer.phone} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { customer },
    });
  } catch (error) {
    logger.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update customer' },
    });
  }
};

export const deleteCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if customer has any transactions
    const transactionCount = await prisma.pumpTransaction.count({
      where: { customerId: id },
    });

    if (transactionCount > 0) {
      res.status(400).json({
        success: false,
        error: { message: 'Cannot delete customer with existing transactions' },
      });
      return;
    }

    const customer = await prisma.customer.delete({
      where: { id },
    });

    logger.info(`Customer deleted: ${customer.phone} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    logger.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete customer' },
    });
  }
};

export const getCustomerTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const skip = (page - 1) * limit;

    const where: any = { customerId: id };
    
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
            select: { firstName: true, lastName: true },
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
    logger.error('Get customer transactions error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch customer transactions' },
    });
  }
};

export const getCustomerRewards = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const rewards = await prisma.reward.findMany({
      where: { customerId: id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { rewards },
    });
  } catch (error) {
    logger.error('Get customer rewards error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch customer rewards' },
    });
  }
};
