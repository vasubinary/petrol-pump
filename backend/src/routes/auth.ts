import { Router } from "express";
import { body } from "express-validator";
import { validateRequest } from "@/middleware/validateRequest";
import { authenticate } from "@/middleware/auth";
import {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  testAuth,
} from "@/controllers/authController";

const router = Router();

// Public routes
router.get("/test", testAuth);

router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("firstName").trim().notEmpty(),
    body("lastName").trim().notEmpty(),
    body("role").isIn(["ADMIN", "SUPERVISOR", "OPERATOR"]),
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  validateRequest,
  login
);

router.post(
  "/forgot-password",
  [body("email").isEmail().normalizeEmail()],
  validateRequest,
  forgotPassword
);

router.post(
  "/reset-password",
  [body("token").notEmpty(), body("password").isLength({ min: 6 })],
  validateRequest,
  resetPassword
);

// Protected routes
router.use(authenticate);

router.post("/logout", logout);
router.post("/refresh-token", refreshToken);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put(
  "/change-password",
  [
    body("currentPassword").notEmpty(),
    body("newPassword").isLength({ min: 6 }),
  ],
  validateRequest,
  changePassword
);

export default router;
