import express from "express";
import { body } from "express-validator";
import * as projectController from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";
import { handleValidationErrors } from "../middleware/errorHandler.js";
import upload from "../middleware/multer.js";

const router = express.Router();

// Protect all routes
router.use(protect);

// Project validation
const uploadValidation = [
  body("projectTitle")
    .trim()
    .notEmpty()
    .withMessage("Project title is required")
    .isLength({ min: 3 })
    .withMessage("Project title must be at least 3 characters"),
];

// Routes
router.post(
  "/",
  upload.fields([
    { name: "abstract", maxCount: 1 },
    { name: "chapter1", maxCount: 1 },
    { name: "chapter2", maxCount: 1 },
    { name: "chapter3", maxCount: 1 },
  ]),
  uploadValidation,
  handleValidationErrors,
  projectController.uploadProject,
);
router.get("/search/title", projectController.searchProjects);
router.get("/", projectController.getProjects);
router.get("/:id", projectController.getProject);
router.post("/:id/submit", projectController.submitProject);
router.delete("/:id", projectController.deleteProject);

export default router;
