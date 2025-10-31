import { Router } from 'express';
import { body } from 'express-validator';
import { validateRequest } from '@/middleware/validateRequest';
import { authenticate, authorize } from '@/middleware/auth';
import {
  getSettings,
  updateSettings,
  getSystemInfo,
} from '@/controllers/settingsController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all settings
router.get('/', getSettings);

// Update settings (Admin only)
router.put(
  '/',
  [
    body('key').trim().notEmpty(),
    body('value').notEmpty(),
    body('type').optional().isIn(['string', 'number', 'boolean', 'json']),
  ],
  validateRequest,
  authorize('ADMIN'),
  updateSettings
);

// Get system information (Admin only)
router.get('/system', authorize('ADMIN'), getSystemInfo);

export default router;
