// middleware/authMiddleware.ts
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest, JwtPayload } from "@/types/auth";

// Access token doğrulama
export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Token'ı al
      token = req.headers.authorization.split(" ")[1];

      // Environment variable kontrolü
      if (!process.env.ACCESS_TOKEN_SECRET) {
        console.error(
          "ACCESS_TOKEN_SECRET environment variable is not defined"
        );
        res.status(500).json({ message: "Sunucu yapılandırma hatası" });
        return;
      }

      // Token'ı doğrula
      const decoded = jwt.verify(
        token as string,
        process.env.ACCESS_TOKEN_SECRET
      ) as unknown as JwtPayload;

      // Kullanıcıyı token'dan al
      req.user = decoded.UserInfo;

      next();
    } catch (error) {
      console.error("Token doğrulama hatası:", error);

      if (error instanceof jwt.TokenExpiredError) {
        res.status(401).json({ message: "Token süresi dolmuş" });
        return;
      }

      if (error instanceof jwt.JsonWebTokenError) {
        res.status(401).json({ message: "Geçersiz token" });
        return;
      }

      res.status(403).json({ message: "Erişim Engeli Var" });
      return;
    }
  } else {
    console.error("Token bulunamadı");
    res.status(401).json({ message: "Token gerekli" });
    return;
  }
};

// Rol bazlı yetkilendirme
export const authorize = (allowedRoles: string[] = []) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    // Debug logs
    console.log("User role:", req.user?.role);
    console.log("Allowed roles:", allowedRoles);

    if (!req.user) {
      res.status(401).json({
        success: false,
        error: "Not authenticated",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `User role ${req.user.role} is not authorized to access this route`,
      });
      return;
    }

    next();
  };
};

// Admin yetkilendirme (kısayol)
export const requireAdmin = [protect, authorize(["admin"])];

// Teacher ve Admin yetkilendirme (kısayol)
export const requireTeacherOrAdmin = [protect, authorize(["teacher", "admin"])];

// Student, Teacher ve Admin yetkilendirme (kısayol)
export const requireAnyAuth = [
  protect,
  authorize(["student", "teacher", "admin", "moderator"]),
];

// Gelişmiş auth middleware with user validation
export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authorization token required",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    // Environment variable kontrolü
    if (!process.env.ACCESS_TOKEN_SECRET) {
      console.error("ACCESS_TOKEN_SECRET environment variable is not defined");
      res.status(500).json({
        success: false,
        message: "Sunucu yapılandırma hatası",
      });
      return;
    }

    const decoded = jwt.verify(
      token as string,
      process.env.ACCESS_TOKEN_SECRET
    ) as unknown as JwtPayload;

    req.user = decoded.UserInfo;
    next();
  } catch (error) {
    console.error("JWT verification error:", error);

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: "Token expired",
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};
