// controllers/reviewController.ts
import { ReviewService } from "@/services/reviewService";
import { StatsService } from "@/services/statsService";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";

export const createReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { targetType, targetId, rating, comment } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    // ✅ Validation
    if (!targetType || !targetId || !rating) {
      throw new ApiError(
        400,
        "Eksik bilgi: targetType, targetId ve rating zorunludur"
      );
    }

    if (!["lesson", "quiz"].includes(targetType)) {
      throw new ApiError(400, "Geçersiz targetType");
    }

    const review = await ReviewService.createReview(
      userId,
      targetType,
      targetId,
      rating,
      comment
    );

    res.status(201).json({
      success: true,
      data: review,
      message: "Değerlendirme başarıyla oluşturuldu",
    });
  } catch (error) {
    next(error);
  }
};

// ✅ YENİ: Admin review onayı
export const approveReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(400, "ID gereklidir");
    }
    const review = await ReviewService.approveReview(id);

    res.json({
      success: true,
      data: review,
      message: "Değerlendirme onaylandı",
    });
  } catch (error) {
    next(error);
  }
};
