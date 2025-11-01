import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import multerErrorHandler from "@/utils/multerErrorHandler";
import { fileUpload, listFiles } from "../controllers/uploadController.js";

const router = express.Router();

// @route   POST /api/upload
// @desc    Dosya yükleme (Admin only)
// @access  Private/Admin
router.post(
  "/upload",
  protect,
  authorize(["admin"]), // Dizi olarak düzeltildi
  upload.array("files", 10),
  multerErrorHandler,
  fileUpload
);

// @route   GET /api/upload/files
// @desc    Yüklenen dosyaları listele (Admin only)
// @access  Private/Admin
router.get("/files", protect, authorize(["admin"]), listFiles); // Dizi olarak düzeltildi

export default router;
