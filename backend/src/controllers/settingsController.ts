import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const settings = await prisma.systemSettings.findMany({
      orderBy: { key: 'asc' },
    });

    // Convert settings to key-value object
    const settingsObject = settings.reduce((acc, setting) => {
      let value = setting.value;
      
      // Parse value based on type
      switch (setting.type) {
        case 'number':
          value = parseFloat(setting.value);
          break;
        case 'boolean':
          value = setting.value === 'true';
          break;
        case 'json':
          try {
            value = JSON.parse(setting.value);
          } catch (error) {
            value = setting.value;
          }
          break;
        default:
          value = setting.value;
      }
      
      acc[setting.key] = value;
      return acc;
    }, {} as Record<string, any>);

    res.json({
      success: true,
      data: { settings: settingsObject },
    });
  } catch (error) {
    logger.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch settings' },
    });
  }
};

export const updateSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { key, value, type = 'string' } = req.body;

    let stringValue = value;
    
    // Convert value to string based on type
    switch (type) {
      case 'number':
        stringValue = value.toString();
        break;
      case 'boolean':
        stringValue = value.toString();
        break;
      case 'json':
        stringValue = JSON.stringify(value);
        break;
      default:
        stringValue = value.toString();
    }

    const setting = await prisma.systemSettings.upsert({
      where: { key },
      update: { value: stringValue, type },
      create: { key, value: stringValue, type },
    });

    logger.info(`Setting updated: ${key} by ${(req as AuthRequest).user?.email}`);

    res.json({
      success: true,
      data: { setting },
    });
  } catch (error) {
    logger.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update settings' },
    });
  }
};

export const getSystemInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalPumps,
      totalTransactions,
      systemUptime,
      memoryUsage,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.customer.count(),
      prisma.pump.count(),
      prisma.pumpTransaction.count(),
      process.uptime(),
      process.memoryUsage(),
    ]);

    const systemInfo = {
      totalUsers,
      totalCustomers,
      totalPumps,
      totalTransactions,
      systemUptime: Math.floor(systemUptime),
      memoryUsage: {
        rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
        heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
        heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
        external: Math.round(memoryUsage.external / 1024 / 1024), // MB
      },
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      environment: process.env.NODE_ENV,
    };

    res.json({
      success: true,
      data: { systemInfo },
    });
  } catch (error) {
    logger.error('Get system info error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch system information' },
    });
  }
};
