import { format } from "date-fns";
import { v4 as uuid } from "uuid";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import { Request, Response, NextFunction } from "express";
import { fileURLToPath } from "url";

// ES6 module için __dirname tanımı
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Log seviyeleri
export type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

// Log event interface
export interface LogEvent {
  message: string;
  level?: LogLevel;
  timestamp?: Date;
}

/**
 * Log event'leri dosyaya yazar
 */
export const logEvents = async (
  message: string,
  logFileName: string,
  level: LogLevel = "INFO"
): Promise<void> => {
  const dateTime = format(new Date(), "yyyyMMdd\tHH:mm:ss");
  const logItem = `${dateTime}\t${uuid()}\t${level}\t${message}\n`;

  try {
    const logsDir = path.join(__dirname, "..", "logs");

    // Logs dizini yoksa oluştur
    if (!fs.existsSync(logsDir)) {
      await fsPromises.mkdir(logsDir, { recursive: true });
    }

    // Log dosyasına yaz
    await fsPromises.appendFile(path.join(logsDir, logFileName), logItem, {
      encoding: "utf8",
    });
  } catch (err) {
    console.error("❌ Log yazma hatası:", err);
  }
};

/**
 * HTTP request logger middleware
 */
export const logger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  // Response tamamlandığında logla
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const logMessage = `${req.method}\t${req.url}\t${req.headers.origin}\t${res.statusCode}\t${duration}ms`;

    // Status code'a göre log level belirle
    let level: LogLevel = "INFO";
    if (res.statusCode >= 400 && res.statusCode < 500) {
      level = "WARN";
    } else if (res.statusCode >= 500) {
      level = "ERROR";
    }

    logEvents(logMessage, "reqLog.log", level);
  });

  console.log(`${req.method} ${req.path} - ${req.ip}`);
  next();
};

/**
 * Error loglama için yardımcı fonksiyon
 */
export const logError = async (
  error: Error,
  context?: string
): Promise<void> => {
  const errorMessage = context
    ? `${context}: ${error.name} - ${error.message}`
    : `${error.name} - ${error.message}`;

  await logEvents(errorMessage, "errorLog.log", "ERROR");

  // Stack trace'i de logla (development ortamında)
  if (process.env.NODE_ENV === "development" && error.stack) {
    await logEvents(`Stack: ${error.stack}`, "errorLog.log", "DEBUG");
  }
};

/**
 * Debug loglama (sadece development ortamında)
 */
export const logDebug = async (message: string): Promise<void> => {
  if (process.env.NODE_ENV === "development") {
    await logEvents(message, "debugLog.log", "DEBUG");
    console.log(`🔍 DEBUG: ${message}`);
  }
};

/**
 * İşlem loglama (örneğin: kullanıcı kaydı, quiz tamamlama)
 */
export const logActivity = async (
  activity: string,
  userId?: string,
  details?: Record<string, any>
): Promise<void> => {
  const userInfo = userId ? `User: ${userId}` : "User: Anonymous";
  const detailsInfo = details ? ` | Details: ${JSON.stringify(details)}` : "";
  const message = `${activity} | ${userInfo}${detailsInfo}`;

  await logEvents(message, "activityLog.log", "INFO");
};

/**
 * Performance loglama
 */
export const logPerformance = async (
  operation: string,
  duration: number,
  details?: Record<string, any>
): Promise<void> => {
  const detailsInfo = details ? ` | ${JSON.stringify(details)}` : "";
  const message = `${operation} took ${duration}ms${detailsInfo}`;

  if (duration > 1000) {
    // 1 saniyeden uzun süren işlemler
    await logEvents(message, "performanceLog.log", "WARN");
  } else {
    await logEvents(message, "performanceLog.log", "INFO");
  }
};

/**
 * Log dosyalarını temizleme utility'si (opsiyonel)
 */
export const cleanupOldLogs = async (
  daysToKeep: number = 30
): Promise<void> => {
  try {
    const logsDir = path.join(__dirname, "..", "logs");

    if (!fs.existsSync(logsDir)) {
      return;
    }

    const files = await fsPromises.readdir(logsDir);
    const now = Date.now();
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    for (const file of files) {
      const filePath = path.join(logsDir, file);
      const stats = await fsPromises.stat(filePath);
      const fileAge = now - stats.mtime.getTime();

      // Eski dosyaları sil
      if (fileAge > daysToKeep * millisecondsPerDay) {
        await fsPromises.unlink(filePath);
        await logEvents(
          `Eski log dosyası silindi: ${file}`,
          "system.log",
          "INFO"
        );
      }
    }
  } catch (error) {
    console.error("Log temizleme hatası:", error);
    await logEvents(`Log temizleme hatası: ${error}`, "system.log", "ERROR");
  }
};
