import { ReviewService } from "./review.service";
import { Request, Response, NextFunction } from "express";
import ApiError from "@/utils/ApiError";
import { Review } from "@/models/Review";
import { Types } from "mongoose";
import { StatsService } from "@/services/statsService";

export const createReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { targetType, targetId, rating, comment } = req.body;
    const userId = (req as any).user?.id;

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

    if (rating < 1 || rating > 5) {
      throw new ApiError(400, "Rating 1-5 arasında olmalıdır");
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

export const approveReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ApiError(400, "Review ID gereklidir");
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

export const getReviews = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { targetType, targetId } = req.params;
    const { page = 1, limit = 10, sort = "recent" } = req.query;

    if (!targetType || !targetId) {
      throw new ApiError(400, "targetType ve targetId gereklidir");
    }

    if (!["lesson", "quiz"].includes(targetType)) {
      throw new ApiError(400, "Geçersiz targetType");
    }

    const reviews = await ReviewService.getReviews(
      targetType as "lesson" | "quiz",
      targetId,
      parseInt(page as string),
      parseInt(limit as string),
      sort as "recent" | "rating" | "helpful"
    );

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserReviews = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { page = 1, limit = 10, targetType } = req.query;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    const filter: any = { user: userId };
    if (targetType && ["lesson", "quiz"].includes(targetType as string)) {
      filter.targetType = targetType;
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip((parseInt(page as string) - 1) * parseInt(limit as string))
        .limit(parseInt(limit as string))
        .populate("targetId", "title slug")
        .lean(),
      Review.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Review ID gereklidir");
    }

    // Check if review exists and belongs to user
    const existingReview = await Review.findById(id);
    if (!existingReview) {
      throw new ApiError(404, "Review bulunamadı");
    }

    if (existingReview.user.toString() !== userId) {
      throw new ApiError(403, "Bu işlem için yetkiniz yok");
    }

    // Update review
    const updatedReview = await Review.findByIdAndUpdate(
      id,
      {
        rating: rating || existingReview.rating,
        comment: comment !== undefined ? comment : existingReview.comment,
        isApproved: false, // Reset approval status on update
      },
      { new: true, runValidators: true }
    ).populate("targetId", "title slug");

    // Update stats if lesson review
    if (updatedReview && updatedReview.targetType === "lesson") {
      await StatsService.updateLessonRating(updatedReview.targetId.toString());
    }

    res.json({
      success: true,
      data: updatedReview,
      message: "Değerlendirme güncellendi",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new ApiError(401, "Yetkisiz erişim");
    }

    if (!id) {
      throw new ApiError(400, "Review ID gereklidir");
    }

    // Check if review exists
    const review = await Review.findById(id);
    if (!review) {
      throw new ApiError(404, "Review bulunamadı");
    }

    // Check if user owns the review or is admin
    const isAdmin = (req as any).user?.role === "admin";
    if (review.user.toString() !== userId && !isAdmin) {
      throw new ApiError(403, "Bu işlem için yetkiniz yok");
    }

    // Store target info before deletion for stats update
    const targetType = review.targetType;
    const targetId = review.targetId.toString();

    // Delete review
    await Review.findByIdAndDelete(id);

    // Update stats if lesson review
    if (targetType === "lesson") {
      await StatsService.updateLessonRating(targetId);
    }

    res.json({
      success: true,
      message: "Değerlendirme silindi",
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { targetType, targetId } = req.params;

    if (!targetType || !targetId) {
      throw new ApiError(400, "targetType ve targetId gereklidir");
    }

    const stats = await Review.aggregate([
      {
        $match: {
          targetType,
          targetId: new Types.ObjectId(targetId),
          isApproved: true,
        },
      },
      {
        $group: {
          _id: "$targetId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
          ratingDistribution: {
            $push: "$rating",
          },
        },
      },
      {
        $project: {
          _id: 0,
          averageRating: { $round: ["$averageRating", 1] },
          totalReviews: 1,
          ratingDistribution: {
            1: {
              $size: {
                $filter: {
                  input: "$ratingDistribution",
                  as: "rating",
                  cond: { $eq: ["$$rating", 1] },
                },
              },
            },
            2: {
              $size: {
                $filter: {
                  input: "$ratingDistribution",
                  as: "rating",
                  cond: { $eq: ["$$rating", 2] },
                },
              },
            },
            3: {
              $size: {
                $filter: {
                  input: "$ratingDistribution",
                  as: "rating",
                  cond: { $eq: ["$$rating", 3] },
                },
              },
            },
            4: {
              $size: {
                $filter: {
                  input: "$ratingDistribution",
                  as: "rating",
                  cond: { $eq: ["$$rating", 4] },
                },
              },
            },
            5: {
              $size: {
                $filter: {
                  input: "$ratingDistribution",
                  as: "rating",
                  cond: { $eq: ["$$rating", 5] },
                },
              },
            },
          },
        },
      },
    ]);

    const result = stats[0] || {
      averageRating: 0,
      totalReviews: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingReviews = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { page = 1, limit = 10, targetType } = req.query;

    // Check if user is admin
    if ((req as any).user?.role !== "admin") {
      throw new ApiError(403, "Bu işlem için admin yetkisi gereklidir");
    }

    const filter: any = { isApproved: false };
    if (targetType && ["lesson", "quiz"].includes(targetType as string)) {
      filter.targetType = targetType;
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip((parseInt(page as string) - 1) * parseInt(limit as string))
        .limit(parseInt(limit as string))
        .populate("user", "profile.firstName profile.lastName profile.avatar")
        .populate("targetId", "title slug")
        .lean(),
      Review.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const rejectReview = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Check if user is admin
    if ((req as any).user?.role !== "admin") {
      throw new ApiError(403, "Bu işlem için admin yetkisi gereklidir");
    }

    if (!id) {
      throw new ApiError(400, "Review ID gereklidir");
    }

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      throw new ApiError(404, "Review bulunamadı");
    }

    // TODO: Send notification to user about rejection with reason

    res.json({
      success: true,
      message: "Değerlendirme reddedildi ve silindi",
    });
  } catch (error) {
    next(error);
  }
};
