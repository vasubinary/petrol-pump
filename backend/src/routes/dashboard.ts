import { Router } from 'express';
import { query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getDashboardStats,
  getSalesAnalytics,
  getPumpStatus,
  getRecentTransactions,
  getTopCustomers,
  getRevenueAnalytics,
} from '@/controllers/dashboardController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get dashboard statistics
router.get(
  '/stats',
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validateRequest,
  getDashboardStats
);

// Get sales analytics
router.get(
  '/sales',
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('period').optional().isIn(['daily', 'weekly', 'monthly', 'yearly']),
  ],
  validateRequest,
  getSalesAnalytics
);

// Get pump status overview
router.get('/pumps/status', getPumpStatus);

// Get recent transactions
router.get(
  '/transactions/recent',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  validateRequest,
  getRecentTransactions
);

// Get top customers (Admin/Supervisor only)
router.get(
  '/customers/top',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validateRequest,
  authorize('ADMIN', 'SUPERVISOR'),
  getTopCustomers
);

// Get revenue analytics (Admin only)
router.get(
  '/revenue',
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('period').optional().isIn(['daily', 'weekly', 'monthly', 'yearly']),
  ],
  validateRequest,
  authorize('ADMIN'),
  getRevenueAnalytics
);

export default router;
