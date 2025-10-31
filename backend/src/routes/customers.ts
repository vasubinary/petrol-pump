import { Router } from 'express';
import { body, query } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerTransactions,
  getCustomerRewards,
} from '@/controllers/customerController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all customers
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('search').optional().isString(),
  ],
  validateRequest,
  getCustomers
);

// Get customer by ID
router.get('/:id', getCustomerById);

// Get customer transactions
router.get(
  '/:id/transactions',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validateRequest,
  getCustomerTransactions
);

// Get customer rewards
router.get('/:id/rewards', getCustomerRewards);

// Create new customer
router.post(
  '/',
  [
    body('phone').isMobilePhone('en-IN'),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('email').optional().isEmail().normalizeEmail(),
    body('dateOfBirth').optional().isISO8601(),
    body('address').optional().isString(),
    body('city').optional().isString(),
    body('state').optional().isString(),
    body('pincode').optional().isPostalCode('IN'),
  ],
  validateRequest,
  createCustomer
);

// Update customer
router.put(
  '/:id',
  [
    body('firstName').optional().trim().notEmpty(),
    body('lastName').optional().trim().notEmpty(),
    body('email').optional().isEmail().normalizeEmail(),
    body('dateOfBirth').optional().isISO8601(),
    body('address').optional().isString(),
    body('city').optional().isString(),
    body('state').optional().isString(),
    body('pincode').optional().isPostalCode('IN'),
  ],
  validateRequest,
  updateCustomer
);

// Delete customer (Admin only)
router.delete('/:id', authorize('ADMIN'), deleteCustomer);

export default router;
