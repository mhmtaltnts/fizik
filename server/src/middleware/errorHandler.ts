import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError";
import { Error as MongooseError } from "mongoose";

// Hata tipini genişletmek için (MongoDB ve genel hatalar için)
interface CustomError extends Error {
  code?: number;
  keyValue?: { [key: string]: string };
  errors?: {
    [key: string]: MongooseError.ValidatorError | MongooseError.CastError;
  };
  path?: string;
  value?: any;
}

const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Hata status kodu ve mesajını belirle
  let error = { ...err };
  error.message = err.message;
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  console.error("Hata Detayları:", {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    timestamp: new Date().toISOString(),
  });

  if (err instanceof SyntaxError && "body" in err) {
    const message = "Geçersiz JSON formatı";
    error = new ApiError(400, message);
    statusCode = 400;
  }

  // JWT hataları
  if (err.name === "JsonWebTokenError") {
    error = new ApiError(401, "Geçersiz token");
    statusCode = 401;
  }

  if (err.name === "TokenExpiredError") {
    error = new ApiError(401, "Token süresi dolmuş");
    statusCode = 401;
  } // Hata detaylarını konsola yaz (debug amaçlı)

  // 1. Mongoose Bad ObjectId (CastError)
  if (err instanceof MongooseError.CastError) {
    const message = `Kaynak bulunamadı. Geçersiz ID: ${err.value}`;
    error = new ApiError(404, message);
    statusCode = 404;
  }

  // 2. Mongoose Validation Error
  if (err instanceof MongooseError.ValidationError) {
    const messages = Object.values(err.errors!).map((val: any) => val.message);
    const message = `Doğrulama hatası: ${messages.join(". ")}`;
    error = new ApiError(400, message);
    statusCode = 400;
  }

  // 3. Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    // Tekrar eden anahtar alanını bul
    const field = Object.keys(err.keyValue!)[0];
    const value = Object.values(err.keyValue!)[0];
    const message = `Tekrar eden alan değeri girildi: ${field} - "${value}". Lütfen başka bir değer kullanın.`;
    error = new ApiError(400, message);
    statusCode = 400;
  }

  // 4. Custom ApiError
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    error.message = err.message;
  }

  // Geliştirme ortamında ek hata detayları gösterilebilir
  const isDevelopment = process.env.NODE_ENV === "development";

  res.status(statusCode).json({
    success: false,
    error: error.message || "Sunucu Hatası",
    // Sadece geliştirme ortamında stack trace gönder
    stack: isDevelopment ? err.stack : undefined,
  });
};

export default errorHandler;
