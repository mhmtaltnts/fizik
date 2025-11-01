import { Response } from "express";

/**
 * Hata yanıtı oluşturan yardımcı fonksiyon
 * @param res Express Response objesi
 * @param statusCode HTTP status kodu
 * @param message Hata mesajı
 * @returns JSON yanıtı
 */
const handleError = (
  res: Response,
  statusCode: number,
  message: string
): Response => {
  return res.status(statusCode).json({
    success: false,
    error: message,
  });
};

export default handleError;
