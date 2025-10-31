import { Router } from 'express';
import { body, query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getPumps,
  getPumpById,
  createPump,
  updatePump,
  deletePump,
  updatePumpStatus,
  updatePumpLevel,
  getPumpTransactions,
} from '@/controllers/pumpController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all pumps
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['ACTIVE', 'INACTIVE', 'MAINTENANCE', 'OUT_OF_ORDER']),
    query('fuelType').optional().isIn(['PETROL', 'DIESEL', 'CNG', 'LPG']),
  ],
  validateRequest,
  getPumps
);

// Get pump by ID
router.get('/:id', getPumpById);

// Get pump transactions
router.get(
  '/:id/transactions',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validateRequest,
  getPumpTransactions
);

// Create new pump (Admin only)
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('location').trim().notEmpty(),
    body('fuelType').isIn(['PETROL', 'DIESEL', 'CNG', 'LPG']),
    body('capacity').isFloat({ min: 0 }),
    body('currentLevel').isFloat({ min: 0 }),
    body('pricePerLiter').isFloat({ min: 0 }),
  ],
  validateRequest,
  authorize('ADMIN'),
  createPump
);

// Update pump (Admin only)
router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('location').optional().trim().notEmpty(),
    body('fuelType').optional().isIn(['PETROL', 'DIESEL', 'CNG', 'LPG']),
    body('capacity').optional().isFloat({ min: 0 }),
    body('pricePerLiter').optional().isFloat({ min: 0 }),
  ],
  validateRequest,
  authorize('ADMIN'),
  updatePump
);

// Update pump status
router.patch(
  '/:id/status',
  [
    body('status').isIn(['ACTIVE', 'INACTIVE', 'MAINTENANCE', 'OUT_OF_ORDER']),
  ],
  validateRequest,
  updatePumpStatus
);

// Update pump fuel level
router.patch(
  '/:id/level',
  [
    body('currentLevel').isFloat({ min: 0 }),
  ],
  validateRequest,
  updatePumpLevel
);

// Delete pump (Admin only)
router.delete('/:id', authorize('ADMIN'), deletePump);

export default router;
