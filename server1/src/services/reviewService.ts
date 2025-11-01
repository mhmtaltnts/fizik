import { Review } from "@/models/Review";
import { StatsService } from "./statsService";
import { Types } from "mongoose";
import Engagement from "@/models/Engagement";

export class ReviewService {
  static async createReview(
    userId: string,
    targetType: "lesson" | "quiz",
    targetId: string,
    rating: number,
    comment?: string
  ) {
    // ✅ ObjectId validation
    if (!Types.ObjectId.isValid(targetId)) {
      throw new Error("Geçersiz target ID");
    }

    // Rating validation
    if (rating < 1 || rating > 5) {
      throw new Error("Rating 1-5 arasında olmalıdır");
    }

    const existing = await Review.findOne({
      user: userId,
      targetType,
      targetId,
    });

    if (existing) {
      throw new Error("Bu içeriği zaten değerlendirdiniz");
    }

    const review = await Review.create({
      user: userId,
      targetType,
      targetId,
      rating,
      comment,
      isApproved: targetType === "quiz", // Quiz review'ları auto-approve
    });

    // ✅ Sadece lesson'lar için rating güncelle
    if (targetType === "lesson") {
      await StatsService.updateLessonRating(targetId);
    }

    // Record engagement
    await Engagement.create({
      userId: new Types.ObjectId(userId),
      entityType: targetType,
      entityId: new Types.ObjectId(targetId),
      action: "review",
      metadata: { rating, comment, reviewId: review._id },
    });

    return review;
  }

  // ✅ Admin onayı için method
  static async approveReview(reviewId: string) {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { isApproved: true },
      { new: true }
    );

    if (!review) {
      throw new Error("Review bulunamadı");
    }

    // Lesson review'ı onaylanırsa stats güncelle
    if (review.targetType === "lesson") {
      await StatsService.updateLessonRating(review.targetId.toString());
    }

    return review;
  }

  static async getReviews(
    targetType: "lesson" | "quiz",
    targetId: string,
    page: number = 1,
    limit: number = 10,
    sort: "recent" | "rating" | "helpful" = "recent"
  ) {
    const skip = (page - 1) * limit;

    let sortOptions = {};
    switch (sort) {
      case "recent":
        sortOptions = { createdAt: -1 };
        break;
      case "rating":
        sortOptions = { rating: -1, createdAt: -1 };
        break;
      case "helpful":
        // Burada helpful votes eklenebilir
        sortOptions = { createdAt: -1 };
        break;
    }

    const [reviews, total] = await Promise.all([
      Review.find({
        targetType,
        targetId: new Types.ObjectId(targetId),
        isApproved: true,
      })
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .populate("user", "name avatar")
        .lean(),

      Review.countDocuments({
        targetType,
        targetId: new Types.ObjectId(targetId),
        isApproved: true,
      }),
    ]);

    return {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}
