import { Router } from 'express';
import { body, query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  cancelTransaction,
  getTransactionReceipt,
} from '@/controllers/transactionController';

const router = Router();

// All routes require authentication - TEMPORARILY DISABLED FOR TESTING
// router.use(authenticate);

// Get all transactions
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED']),
    query('paymentMethod').optional().isIn(['CASH', 'CARD', 'UPI', 'WALLET', 'REWARDS']),
    query('fuelType').optional().isIn(['PETROL', 'DIESEL', 'CNG', 'LPG']),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validateRequest,
  getTransactions
);

// Get transaction by ID
router.get('/:id', getTransactionById);

// Get transaction receipt
router.get('/:id/receipt', getTransactionReceipt);

// Create new transaction
router.post(
  '/',
  [
    body('pumpId').notEmpty(),
    body('fuelType').isIn(['PETROL', 'DIESEL', 'CNG', 'LPG']),
    body('quantity').isFloat({ min: 0.1 }),
    body('paymentMethod').isIn(['CASH', 'CARD', 'UPI', 'WALLET', 'REWARDS']),
    body('customerId').optional().isString(),
  ],
  validateRequest,
  createTransaction
);

// Update transaction (Supervisor/Admin only)
router.put(
  '/:id',
  [
    body('status').optional().isIn(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED']),
    body('quantity').optional().isFloat({ min: 0.1 }),
    body('paymentMethod').optional().isIn(['CASH', 'CARD', 'UPI', 'WALLET', 'REWARDS']),
  ],
  validateRequest,
  authorize('SUPERVISOR', 'ADMIN'),
  updateTransaction
);

// Cancel transaction
router.patch(
  '/:id/cancel',
  [
    body('reason').optional().trim().notEmpty(),
  ],
  validateRequest,
  cancelTransaction
);

export default router;
