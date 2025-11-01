// utils/generateTokens.ts
import jwt from "jsonwebtoken";
import User, { IUser } from "../models/User";
import ApiError from "./ApiError";
import { AccessTokenPayload, RefreshTokenPayload } from "@/types/auth";
// JWT payload interfaces

interface VerificationTokenPayload {
  UserInfo: {
    id: string;
    role: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string | null;
      dateOfBirth?: Date;
      school?: string;
      grade?: number;
      city?: string;
      bio?: string;
    };
  };
}

interface LimitedAccessTokenPayload {
  id: string;
  role: string;
  isLimited?: boolean;
}

interface EmailTokenPayload {
  id: string;
  email: string;
}

interface PasswordResetTokenPayload {
  userId: string;
  type: "password_reset";
}

// Environment variable validation
const validateEnvironmentVariables = (): void => {
  const requiredEnvVars = [
    "ACCESS_TOKEN_SECRET",
    "REFRESH_TOKEN_SECRET",
    "JWT_VERIFICATION_SECRET",
    "EMAIL_TOKEN_SECRET",
    "JWT_RESET_SECRET",
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(", ")}`
    );
  }
};

// Token generation options interface
interface TokenOptions {
  expiresIn: string;
  issuer?: string;
  audience?: string;
}

// Default token options
const defaultTokenOptions: TokenOptions = {
  expiresIn: "15m",
  issuer: "fizik-platform",
  audience: "fizik-platform-users",
};

export const generateAccessToken = (user: IUser): string => {
  const payload: AccessTokenPayload = {
    UserInfo: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      tokenVersion: user.tokenVersion, // ⭐️ Version bilgisini ekle
    },
  };

  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET!, {
    expiresIn: "15m",
  });
};

export const generateRefreshToken = async (user: IUser): Promise<string> => {
  const payload: RefreshTokenPayload = {
    UserInfo: {
      id: user._id.toString(),
      tokenVersion: user.tokenVersion, // ⭐️ Version bilgisini ekle
    },
  };

  const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET!, {
    expiresIn: "7d",
  });

  return refreshToken;
};

export const generateVerificationToken = (user: IUser): string => {
  try {
    validateEnvironmentVariables();

    const payload: VerificationTokenPayload = {
      UserInfo: {
        id: user._id.toString(),
        role: user.role,
        email: user.email,
        profile: user.profile,
      },
    };

    return jwt.sign(payload, process.env.JWT_VERIFICATION_SECRET!, {
      expiresIn: "1d", // Email doğrulama token'ı
      issuer: defaultTokenOptions.issuer,
      audience: defaultTokenOptions.audience,
    });
  } catch (error) {
    console.error("Verification token generation error:", error);
    throw new Error("Doğrulama token'ı oluşturulurken bir hata oluştu");
  }
};

export const generateLimitedAccessToken = (user: IUser): string => {
  try {
    validateEnvironmentVariables();

    const payload: LimitedAccessTokenPayload = {
      id: user._id.toString(),
      role: user.role,
      isLimited: true, // Sınırlı erişim belirteci
    };

    return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET!, {
      expiresIn: "7m", // Çok kısa süreli access token
      issuer: defaultTokenOptions.issuer,
      audience: defaultTokenOptions.audience,
    });
  } catch (error) {
    console.error("Limited access token generation error:", error);
    throw new Error("Sınırlı erişim token'ı oluşturulurken bir hata oluştu");
  }
};

export const generateEmailToken = (user: IUser): string => {
  try {
    validateEnvironmentVariables();

    const payload: EmailTokenPayload = {
      id: user._id.toString(),
      email: user.email,
    };

    return jwt.sign(payload, process.env.EMAIL_TOKEN_SECRET!, {
      expiresIn: "1h", // Email işlemleri için token
      issuer: defaultTokenOptions.issuer,
      audience: defaultTokenOptions.audience,
    });
  } catch (error) {
    console.error("Email token generation error:", error);
    throw new Error("Email token'ı oluşturulurken bir hata oluştu");
  }
};

export const generatePasswordResetToken = (userId: string): string => {
  try {
    validateEnvironmentVariables();

    const payload: PasswordResetTokenPayload = {
      userId: userId,
      type: "password_reset",
    };

    return jwt.sign(payload, process.env.JWT_RESET_SECRET!, {
      expiresIn: "1h", // Şifre sıfırlama token'ı
      issuer: defaultTokenOptions.issuer,
      audience: defaultTokenOptions.audience,
    });
  } catch (error) {
    console.error("Password reset token generation error:", error);
    throw new Error("Şifre sıfırlama token'ı oluşturulurken bir hata oluştu");
  }
};

// Token verification functions
export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    validateEnvironmentVariables();
    return jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET!
    ) as AccessTokenPayload;
  } catch (jwtError: any) {
    switch (jwtError.name) {
      case "TokenExpiredError":
        throw new ApiError(401, "Refresh token süresi dolmuş");
      case "JsonWebTokenError":
        throw new ApiError(401, "Geçersiz refresh token");
      case "NotBeforeError":
        throw new ApiError(401, "Token henüz kullanıma hazır değil");
      default:
        throw new ApiError(401, "Token doğrulama hatası");
    }
  }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    // 1. Environment variables kontrolü
    if (!process.env.REFRESH_TOKEN_SECRET) {
      throw new ApiError(500, "Sunucu yapılandırma hatası");
    }

    // 2. Token formatını kontrol et
    if (!token || typeof token !== "string") {
      throw new ApiError(401, "Geçersiz token formatı");
    }

    return jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET
    ) as RefreshTokenPayload;
  } catch (jwtError: any) {
    // JWT hata türlerine göre özelleştirilmiş mesajlar
    switch (jwtError.name) {
      case "TokenExpiredError":
        throw new ApiError(401, "Refresh token süresi dolmuş");
      case "JsonWebTokenError":
        throw new ApiError(401, "Geçersiz refresh token");
      case "NotBeforeError":
        throw new ApiError(401, "Token henüz kullanıma hazır değil");
      default:
        throw new ApiError(401, "Token doğrulama hatası");
    }
  }
};

export const verifyVerificationToken = (
  token: string
): VerificationTokenPayload => {
  try {
    validateEnvironmentVariables();
    return jwt.verify(
      token,
      process.env.JWT_VERIFICATION_SECRET!
    ) as VerificationTokenPayload;
  } catch (error) {
    console.error("Verification token verification error:", error);
    throw new Error("Doğrulama token'ı doğrulanırken bir hata oluştu");
  }
};

// Token utility functions
export const decodeToken = (token: string): any => {
  try {
    return jwt.decode(token);
  } catch (error) {
    console.error("Token decode error:", error);
    throw new Error("Token decode edilirken bir hata oluştu");
  }
};

export const getTokenExpiration = (token: string): Date | null => {
  try {
    const decoded: any = jwt.decode(token);
    if (decoded && decoded.exp) {
      return new Date(decoded.exp * 1000);
    }
    return null;
  } catch (error) {
    console.error("Token expiration check error:", error);
    return null;
  }
};

// Token validation helper
export const isTokenExpired = (token: string): boolean => {
  try {
    const expiration = getTokenExpiration(token);
    if (!expiration) return true;

    return expiration < new Date();
  } catch (error) {
    console.error("Token expiration check error:", error);
    return true;
  }
};

export default {
  generateAccessToken,
  generateRefreshToken,
  generateVerificationToken,
  generateLimitedAccessToken,
  generateEmailToken,
  generatePasswordResetToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyVerificationToken,
  decodeToken,
  getTokenExpiration,
  isTokenExpired,
};
