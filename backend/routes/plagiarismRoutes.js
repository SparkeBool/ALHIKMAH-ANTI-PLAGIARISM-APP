import express from "express";
import { body } from "express-validator";
import * as plagiarismController from "../controllers/plagiarismController.js";
import { protect } from "../middleware/auth.js";
import { handleValidationErrors } from "../middleware/errorHandler.js";

const router = express.Router();

// Protect all routes
router.use(protect);

// Plagiarism validation
const checkValidation = [
  body("fileName").trim().notEmpty().withMessage("File name is required"),
  body("fileContent")
    .trim()
    .notEmpty()
    .withMessage("File content is required for plagiarism check"),
];

const bulkCheckValidation = [
  body("files")
    .isArray({ min: 1 })
    .withMessage("Files array is required with at least one file"),
  body("files.*.fileName")
    .trim()
    .notEmpty()
    .withMessage("Each file must have a name"),
  body("files.*.fileContent")
    .trim()
    .notEmpty()
    .withMessage("Each file must have content"),
];

// Routes
router.post(
  "/check",
  checkValidation,
  handleValidationErrors,
  plagiarismController.checkPlagiarism,
);
router.post(
  "/check-bulk",
  bulkCheckValidation,
  handleValidationErrors,
  plagiarismController.checkBulkPlagiarism,
);
router.get("/", plagiarismController.getPlagiarismResults);
router.get("/:id", plagiarismController.getPlagiarismResult);
router.delete("/:id", plagiarismController.deletePlagiarismResult);
router.get(
  "/project/:projectId",
  plagiarismController.getProjectPlagiarismResults,
);

export default router;
