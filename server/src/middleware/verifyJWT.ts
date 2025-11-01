import User from "@/models/User";
import { AccessTokenPayload, AuthenticatedRequest } from "@/types/auth";
import ApiError from "@/utils/ApiError";
import { verifyAccessToken } from "@/utils/token";
import { Request, Response, NextFunction } from "express";

const verifyJWT = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new ApiError(401, "Token gereklidir");
    }

    const decoded = verifyAccessToken(token) as AccessTokenPayload;

    // Kullanıcıyı database'den çek ve aktif mi kontrol et
    const user = await User.findById(decoded.UserInfo.id);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Hesap bulunamadı veya askıya alındı");
    }

    // Token version kontrolü
    if (decoded.UserInfo.tokenVersion !== user.tokenVersion) {
      throw new ApiError(
        401,
        "Oturum süresi doldu. Lütfen tekrar giriş yapın."
      );
    }

    req.user = decoded.UserInfo;
    next();
  } catch (error) {
    next(error);
  }
};

export default verifyJWT;
