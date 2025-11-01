import { Request } from "express";
import crypto from "crypto";
import ViewLog from "@/models/ViewLog";
import Stats from "@/models/Stats";

export class JWTStatsHelper {
  /**
   * Client IP adresini güvenli şekilde al
   */
  static getClientIp(req: Request): string {
    // Modern Express için IP alma
    return (
      req.ip ||
      (req.socket && req.socket.remoteAddress) ||
      (req.connection && req.connection.remoteAddress) || // Fallback for compatibility
      "unknown"
    );
  }

  /**
   * JWT ile device/browser fingerprint oluştur
   */
  static generateDeviceId(req: Request): string {
    const userAgent = req.get("User-Agent") || "";
    const ipAddress = this.getClientIp(req);
    const acceptLanguage = req.get("Accept-Language") || "";
    const acceptEncoding = req.get("Accept-Encoding") || "";

    const fingerprint = `${userAgent}-${ipAddress}-${acceptLanguage}-${acceptEncoding}`;

    return crypto
      .createHash("md5")
      .update(fingerprint)
      .digest("hex")
      .substring(0, 16);
  }

  /**
   * Aynı kullanıcının aynı içeriği belirli sürede tekrar görüntülemesini kontrol et
   */
  static async hasUserViewedRecently(
    userId: string | undefined,
    deviceId: string,
    entityType: string,
    entityId: string,
    timeWindowHours: number = 24
  ): Promise<boolean> {
    const timeWindow = new Date(Date.now() - timeWindowHours * 60 * 60 * 1000);

    // Önce userId ile kontrol et (authenticated users)
    if (userId) {
      const userView = await ViewLog.findOne({
        userId,
        entityType,
        entityId,
        viewedAt: { $gte: timeWindow },
      });
      if (userView) return true;
    }

    // Anonymous users için deviceId ile kontrol et
    const deviceView = await ViewLog.findOne({
      deviceId,
      entityType,
      entityId,
      viewedAt: { $gte: timeWindow },
    });

    return !!deviceView;
  }

  /**
   * Unique viewers sayısını güncelle
   */
  static async updateUniqueViewers(
    entityType: string,
    entityId: string,
    userId: string | undefined,
    deviceId: string
  ): Promise<number> {
    const stats = await Stats.findOne({ entityType, entityId });
    if (!stats) return 0;

    let shouldIncrement = false;

    if (userId) {
      // Authenticated user - userId ile kontrol et
      const userViewed = await ViewLog.findOne({
        userId,
        entityType,
        entityId,
      });

      if (!userViewed) {
        shouldIncrement = true;
      }
    } else {
      // Anonymous user - deviceId ile kontrol et
      const deviceViewed = await ViewLog.findOne({
        deviceId,
        entityType,
        entityId,
      });

      if (!deviceViewed) {
        shouldIncrement = true;
      }
    }

    if (shouldIncrement) {
      await Stats.findOneAndUpdate(
        { entityType, entityId },
        { $inc: { uniqueViewers: 1 } }
      );

      const updatedStats = await Stats.findOne({ entityType, entityId });
      return updatedStats?.uniqueViewers || 0;
    }

    return stats.uniqueViewers;
  }
}
