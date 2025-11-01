// utils/multerErrorHandler.ts
import { Request, Response, NextFunction } from "express";
import multer from "multer";

const multerErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({
        success: false,
        message: "Dosya boyutu çok büyük. Maksimum 5MB olabilir.",
      });
      return;
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      res.status(400).json({
        success: false,
        message:
          "Çok fazla dosya yüklediniz. Maksimum 10 dosya yükleyebilirsiniz.",
      });
      return;
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      res.status(400).json({
        success: false,
        message: "Beklenmeyen dosya alanı.",
      });
      return;
    }
  }

  if (error.message === "Geçersiz dosya türü") {
    res.status(400).json({
      success: false,
      message:
        "Geçersiz dosya türü. Sadece JPEG, PNG, GIF, PDF ve DOC dosyaları yükleyebilirsiniz.",
    });
    return;
  }

  // Diğer hatalar
  console.error("Multer hatası:", error);
  res.status(500).json({
    success: false,
    message: "Dosya yükleme sırasında bir hata oluştu",
  });
};

export default multerErrorHandler;
