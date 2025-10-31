import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { logger } from '@/utils/logger';
import { AuthRequest } from '@/middleware/auth';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const type = req.query.type as string;
    const isRead = req.query.isRead as string;
    const userId = (req as AuthRequest).user!.id;

    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { userId },
        { userId: null }, // System notifications
      ],
    };

    if (type) where.type = type;
    if (isRead !== undefined) where.isRead = isRead === 'true';

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch notifications' },
    });
  }
};

export const getNotificationById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = (req as AuthRequest).user!.id;

    const notification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { userId: null },
        ],
      },
    });

    if (!notification) {
      res.status(404).json({
        success: false,
        error: { message: 'Notification not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: { notification },
    });
  } catch (error) {
    logger.error('Get notification by ID error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch notification' },
    });
  }
};

export const createNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, customerId, type, title, message, data } = req.body;

    const notification = await prisma.notification.create({
      data: {
        userId: userId || null,
        customerId: customerId || null,
        type,
        title,
        message,
        data: data || null,
      },
    });

    logger.info(`New notification created: ${title} by ${(req as AuthRequest).user?.email}`);

    res.status(201).json({
      success: true,
      data: { notification },
    });
  } catch (error) {
    logger.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create notification' },
    });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = (req as AuthRequest).user!.id;

    const notification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { userId: null },
        ],
      },
    });

    if (!notification) {
      res.status(404).json({
        success: false,
        error: { message: 'Notification not found' },
      });
      return;
    }

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({
      success: true,
      data: { notification: updatedNotification },
    });
  } catch (error) {
    logger.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to mark notification as read' },
    });
  }
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.id;

    await prisma.notification.updateMany({
      where: {
        OR: [
          { userId },
          { userId: null },
        ],
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    logger.error('Mark all notifications as read error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to mark all notifications as read' },
    });
  }
};

export const deleteNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = (req as AuthRequest).user!.id;

    const notification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { userId: null },
        ],
      },
    });

    if (!notification) {
      res.status(404).json({
        success: false,
        error: { message: 'Notification not found' },
      });
      return;
    }

    await prisma.notification.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    logger.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to delete notification' },
    });
  }
};
