import { Router } from 'express';
import { body, query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getNotifications,
  getNotificationById,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '@/controllers/notificationController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all notifications
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('type').optional().isIn(['TRANSACTION', 'REWARD', 'MAINTENANCE', 'PROMOTION', 'SYSTEM']),
    query('isRead').optional().isBoolean(),
  ],
  validateRequest,
  getNotifications
);

// Get notification by ID
router.get('/:id', getNotificationById);

// Create new notification (Admin/Supervisor only)
router.post(
  '/',
  [
    body('userId').optional().isString(),
    body('customerId').optional().isString(),
    body('type').isIn(['TRANSACTION', 'REWARD', 'MAINTENANCE', 'PROMOTION', 'SYSTEM']),
    body('title').trim().notEmpty(),
    body('message').trim().notEmpty(),
    body('data').optional().isObject(),
  ],
  validateRequest,
  authorize('ADMIN', 'SUPERVISOR'),
  createNotification
);

// Mark notification as read
router.patch('/:id/read', markAsRead);

// Mark all notifications as read
router.patch('/read-all', markAllAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

export default router;
