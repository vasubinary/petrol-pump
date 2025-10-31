import { Router } from 'express';
import { body, query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getRewards,
  getRewardById,
  createReward,
  updateReward,
  redeemReward,
  getRewardStats,
} from '@/controllers/rewardController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all rewards
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('type').optional().isIn(['POINTS', 'DISCOUNT', 'CASHBACK', 'GIFT']),
    query('isRedeemed').optional().isBoolean(),
    query('customerId').optional().isString(),
  ],
  validateRequest,
  getRewards
);

// Get reward by ID
router.get('/:id', getRewardById);

// Get reward statistics
router.get('/stats/overview', getRewardStats);

// Create new reward
router.post(
  '/',
  [
    body('customerId').notEmpty(),
    body('type').isIn(['POINTS', 'DISCOUNT', 'CASHBACK', 'GIFT']),
    body('points').isInt({ min: 0 }),
    body('value').optional().isFloat({ min: 0 }),
    body('description').trim().notEmpty(),
    body('expiresAt').optional().isISO8601(),
  ],
  validateRequest,
  createReward
);

// Update reward (Admin/Supervisor only)
router.put(
  '/:id',
  [
    body('type').optional().isIn(['POINTS', 'DISCOUNT', 'CASHBACK', 'GIFT']),
    body('points').optional().isInt({ min: 0 }),
    body('value').optional().isFloat({ min: 0 }),
    body('description').optional().trim().notEmpty(),
    body('expiresAt').optional().isISO8601(),
  ],
  validateRequest,
  authorize('ADMIN', 'SUPERVISOR'),
  updateReward
);

// Redeem reward
router.patch(
  '/:id/redeem',
  [
    body('redeemedAt').optional().isISO8601(),
  ],
  validateRequest,
  redeemReward
);

export default router;
