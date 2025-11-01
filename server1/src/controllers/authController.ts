// controllers/authController.ts
import { NextFunction, Request, Response } from "express";
import User, { IUser } from "../models/User";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/token";
import { validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../utils/emailSender";
import ApiError from "@/utils/ApiError";
import { ca, th } from "date-fns/locale";
import {
  AuthenticatedRequest,
  ForgotPasswordRequest,
  JwtPayload,
  LoginRequest,
  RefreshTokenPayload,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
} from "@/types/auth";

// Extended Request interface to include user

// Interfaces for specific requests

// Cookie ayarları
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 gün
};

// Kullanıcı Kayıt
export const register = async (
  req: RegisterRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Geçersiz veri girişi", {
      validationErrors: errors.array(),
    });
  }

  try {
    const { email, password, profile } = req.body;

    const emailNormalized = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: emailNormalized });

    if (existingUser) {
      throw new ApiError(409, "Bu email adresi zaten kullanılıyor");
    }

    const user = new User({
      email,
      password,
      profile,
      isVerified: false,
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    const verificationToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_VERIFICATION_SECRET!,
      { expiresIn: "1d" }
    );

    await sendVerificationEmail(
      email,
      verificationToken,
      user.profile.lastName
    );

    const limitedAccessToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
        isLimited: true,
      },
      process.env.JWT_VERIFICATION_SECRET!,
      { expiresIn: "15m" }
    );

    res.status(201).json({
      success: true,
      message: "Kayıt başarılı. Lütfen emailinizi doğrulayın.",
      accessToken: limitedAccessToken,
      user: {
        id: user._id,
        email: user.email,
        profile: user.profile,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Kullanıcı Girişi
// controllers/authController.ts - Login fonksiyonunu şu şekilde güncelleyin:

export const login = async (
  req: LoginRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Geçersiz veri girişi", {
      validationErrors: errors.array(),
    });
  }

  try {
    const { email, password } = req.body;

    // Kullanıcıyı bul
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw new ApiError(401, "Geçersiz kimlik bilgileri");
    }

    // Şifre kontrolü
    const isMatch = await bcrypt.compare(password, user.password!);
    if (!isMatch) {
      throw new ApiError(401, "Geçersiz kimlik bilgileri");
    }

    // Token'ları oluştur
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // ✅ DOĞRU: Refresh token'ı array olarak kaydet
    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push({
      token: refreshToken,
    });

    // Son giriş tarihini güncelle
    user.lastLogin = new Date();
    await user.save();

    // Refresh token'ı cookie'ye kaydet
    res.cookie("refreshToken", refreshToken, cookieOptions);

    // Access token'ı JSON olarak gönder
    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        profile: user.profile,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Token Yenileme
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError(401, "Refresh token gereklidir");
    }

    const decoded = verifyRefreshToken(refreshToken) as RefreshTokenPayload;
    const user = await User.findById(decoded.UserInfo.id);

    if (!user || !user.isActive) {
      throw new ApiError(401, "Kullanıcı bulunamadı");
    }

    // Refresh token'ın hala geçerli olup olmadığını kontrol et
    if (decoded.UserInfo.tokenVersion !== user.tokenVersion) {
      throw new ApiError(401, "Token geçersiz. Lütfen tekrar giriş yapın.");
    }

    // Refresh token'ın kullanıcının listesinde olup olmadığını kontrol et
    if (!user.refreshTokens.includes(refreshToken)) {
      throw new ApiError(401, "Geçersiz refresh token");
    }

    // Yeni token'lar oluştur
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Eski refresh token'ı sil, yenisini ekle
    if (user.refreshTokens && user.refreshTokens.length > 0) {
      await User.findByIdAndUpdate(user._id, {
        $pull: { refreshTokens: refreshToken },
        $push: { refreshTokens: newRefreshToken },
      });
    }

    res.json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    next(error);
  }
};

// Kullanıcı Çıkışı
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new ApiError(401, "Kullanıcı bulunamadı");
    }
    await User.findByIdAndUpdate(userId, {
      $inc: { tokenVersion: 1 }, // Tüm token'ları geçersiz kıl
      $set: { refreshTokens: [] }, // Tüm refresh token'ları temizle
    });
    // Cookie'yi temizle
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.json({ success: true, message: "Başarıyla çıkış yapıldı" });
  } catch (error) {
    next(error);
  }
};

// Email Doğrulama
export const verifyEmail = async (
  req: VerifyEmailRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.query; // Query parametresini al

    if (!token) {
      throw new ApiError(400, "Token gereklidir");
    }

    // Token'ı doğrula
    const decoded = jwt.verify(
      token,
      process.env.JWT_VERIFICATION_SECRET!
    ) as unknown as JwtPayload;

    // Kullanıcıyı bul ve güncelle
    const user = await User.findByIdAndUpdate(
      decoded.UserInfo.id,
      { isVerified: true },
      { new: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: "Kullanıcı bulunamadı",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Email başarıyla doğrulandı",
    });
  } catch (error) {
    console.error("Doğrulama hatası:", error);

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: "Token süresi dolmuş",
      });
      return;
    }

    res.status(400).json({
      success: false,
      error: "Geçersiz token",
    });
  }
};

// Şifre sıfırlama maili gönderme
export const forgotPassword = async (
  req: ForgotPasswordRequest,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    if (typeof email !== "string") {
      res.status(400).json({
        success: false,
        error: "Geçersiz email formatı",
      });
      return;
    }

    // Kullanıcıyı bul
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({
        success: false,
        error: "Bu email adresiyle kayıtlı kullanıcı bulunamadı",
      });
      return;
    }

    // Şifre sıfırlama token'ı oluştur (1 saat geçerli)
    const resetToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_RESET_SECRET!,
      { expiresIn: "1h" }
    );

    // Şifre sıfırlama emaili gönder
    await sendPasswordResetEmail(email, resetToken, user.profile.lastName);

    res.status(200).json({
      success: true,
      message: "Şifre sıfırlama linki email adresinize gönderildi",
    });
  } catch (error) {
    console.error("Şifre sıfırlama hatası:", error);
    res.status(500).json({
      success: false,
      error: "Şifre sıfırlama işlemi sırasında bir hata oluştu",
    });
  }
};

// Yeni şifre belirleme
export const resetPassword = async (
  req: ResetPasswordRequest,
  res: Response
): Promise<void> => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Token'ı doğrula
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET!) as {
      userId: string;
    };

    // Kullanıcıyı bul
    const user = await User.findById(decoded.userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: "Kullanıcı bulunamadı",
      });
      return;
    }

    // Yeni şifreyi hashle ve kaydet
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Şifreniz başarıyla güncellendi",
    });
  } catch (error) {
    console.error("Şifre güncelleme hatası:", error);

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: "Şifre sıfırlama linkinin süresi dolmuş",
      });
      return;
    }

    res.status(400).json({
      success: false,
      error: "Geçersiz token",
    });
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new ApiError(401, "Yetkilendirme hatası");
    }
    const user = await User.findById(req.user.id);
    const { currentPassword, newPassword } = req.body;

    // Mevcut şifreyi kontrol et
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, "Mevcut şifre yanlış");
    }

    // Yeni şifreyi set et ve token version'ı artır
    user.password = newPassword;
    user.tokenVersion += 1; // ⭐️ KRİTİK: Eski token'lar geçersiz
    await user.save();

    // Yeni token'lar oluştur
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    res.json({
      success: true,
      message: "Şifre başarıyla değiştirildi",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const suspendUser = async (userId: string) => {
  const user = await User.findById(userId);
  user.isActive = false;
  user.tokenVersion += 1; // Aktif tüm oturumları sonlandır
  await user.save();
};
