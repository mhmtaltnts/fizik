// routes/authRoutes.js
// routes/authRoutes.ts
import express from "express";
import { check } from "express-validator";
import * as authController from "../controllers/authController";
import loginLimiter from "../middleware/loginLimiter";

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Kullanıcı kaydı
// @access  Public
router.post(
  "/register",
  [
    check("email", "Geçerli bir email girin").isEmail(),
    check("password", "Şifre en az 6 karakter olmalıdır").isLength({ min: 6 }),
    check("profile.firstName", "Ad bilgisi gereklidir").not().isEmpty(),
    check("profile.lastName", "Soyad bilgisi gereklidir").not().isEmpty(),
  ],
  authController.register
);

// @route   POST /api/auth/login
// @desc    Kullanıcı girişi
// @access  Public
router.post(
  "/login",
  loginLimiter,
  [
    check("email", "Geçerli bir email girin").isEmail(),
    check("password", "Şifre gereklidir").exists(),
  ],
  authController.login
);

// @route   GET /api/auth/refresh
// @desc    Token yenileme
// @access  Public (Cookie ile)
router.get("/refresh", authController.refreshToken);

// @route   GET /api/auth/logout
// @desc    Kullanıcı çıkışı
// @access  Private
router.post("/logout", authController.logout);

// @route   GET /api/auth/verify-email
// @desc    Email doğrulama
// @access  Public
router.get("/verify-email", authController.verifyEmail);

// @route   POST /api/auth/forgot-password
// @desc    Şifre sıfırlama maili gönder
// @access  Public
router.post(
  "/forgot-password",
  [check("email", "Geçerli bir email girin").isEmail()],
  authController.forgotPassword
);

// @route   POST /api/auth/reset-password/:token
// @desc    Yeni şifre belirle
// @access  Public
router.post(
  "/reset-password/:token",
  [check("password", "Şifre en az 6 karakter olmalıdır").isLength({ min: 6 })],
  authController.resetPassword
);

export default router;
