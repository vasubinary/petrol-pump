import { Router } from "express";
import { body, query } from "express-validator";
import { validateRequest } from "@/middleware/validateRequest";
import { authenticate, authorize } from "@/middleware/auth";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
} from "@/controllers/userController";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users (Admin only)
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("role").optional().isIn(["ADMIN", "SUPERVISOR", "OPERATOR"]),
    query("status")
      .optional()
      .isIn(["ACTIVE", "INACTIVE", "SUSPENDED", "PENDING"]),
  ],
  validateRequest,
  authorize("ADMIN"),
  getUsers
);

// Get user by ID
router.get("/:id", getUserById);

// Create new user (Admin only)
router.post(
  "/create-user",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("firstName").trim().notEmpty(),
    body("lastName").trim().notEmpty(),
    body("role").isIn(["ADMIN", "SUPERVISOR", "OPERATOR"]),
  ],
  validateRequest,
  authorize("ADMIN"),
  createUser
);

// Update user
router.put(
  "/:id",
  [
    body("firstName").optional().trim().notEmpty(),
    body("lastName").optional().trim().notEmpty(),
    body("role").optional().isIn(["ADMIN", "SUPERVISOR", "OPERATOR"]),
  ],
  validateRequest,
  updateUser
);

// Update user status (Admin only)
router.patch(
  "/:id/status",
  [body("status").isIn(["ACTIVE", "INACTIVE", "SUSPENDED", "PENDING"])],
  validateRequest,
  authorize("ADMIN"),
  updateUserStatus
);

// Delete user (Admin only)
router.delete("/:id", authorize("ADMIN"), deleteUser);

export default router;
