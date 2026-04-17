import express from "express";
import { body } from "express-validator";
import * as authController from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { handleValidationErrors } from "../middleware/errorHandler.js";

const router = express.Router();

// Register validation
const registerValidation = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 3 })
    .withMessage("Full name must be at least 3 characters"),
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

// Login validation
const loginValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

// Publish routes
router.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  authController.register,
);
router.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  authController.login,
);

// Protected routes
router.get("/me", protect, authController.getMe);
router.put("/profile", protect, authController.updateProfile);
router.post("/change-password", protect, authController.changePassword);

export default router;
