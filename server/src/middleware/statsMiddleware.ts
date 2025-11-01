import { Request, Response, NextFunction } from "express";
import { JWTStatsHelper } from "@/utils/jwtStatsHelper";

/**
 * Tüm request'ler için deviceId oluştur ve IP bilgisini güvenli şekilde al
 */
export const attachDeviceInfo = (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    req.deviceId = JWTStatsHelper.generateDeviceId(req);
    req.clientIp = JWTStatsHelper.getClientIp(req);
    next();
  } catch (error) {
    console.error("Device info attachment error:", error);
    // Hata durumunda fallback değerler
    req.deviceId = "unknown";
    req.clientIp = "unknown";
    next();
  }
};

/**
 * Rate limiting için modern yaklaşım
 */
export const rateLimitByDevice = (
  windowMs: number = 900000,
  max: number = 100
) => {
  return (req: any, res: Response, next: NextFunction) => {
    // Redis veya memory store ile rate limiting implement edilebilir
    // Örnek basit implementation:
    const deviceId = req.deviceId;

    // Burada rate limiting logic implemente edin
    // Örnek:
    // if (exceedsRateLimit(deviceId)) {
    //   return res.status(429).json({ error: 'Too many requests' });
    // }

    next();
  };
};

/**
 * Güvenli IP logging middleware
 */
export const secureIpLogging = (
  req: any,
  res: Response,
  next: NextFunction
) => {
  // IP'yi hash'leyerek privacy'i koru (GDPR uyumluluğu için)
  const originalIp = JWTStatsHelper.getClientIp(req);
  req.hashedIp = require("crypto")
    .createHash("sha256")
    .update(originalIp + process.env.IP_HASH_SALT)
    .digest("hex")
    .substring(0, 16);

  next();
};
