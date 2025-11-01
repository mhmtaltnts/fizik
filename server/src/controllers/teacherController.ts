import { Request, Response } from "express";
import Lesson from "../models/Lesson.js";
import User from "../models/User.js";
import { Quiz } from "../models/Quiz.js";
import DailyActivity, { IDailyActivity } from "../models/DailyActivity.js";
import { AuthenticatedRequest } from "../types/auth";

// Interfaces for teacher stats
interface TeacherStats {
  totalLessons: number;
  activeStudents: number;
  averageScore: number;
  totalHours: number;
  recentActivity: RecentActivity[];
}

interface RecentActivity {
  title: string;
  description?: string;
  time: string;
  date: string;
}

interface AggregationResult {
  _id: null;
  avgScore?: number;
  totalHours?: number;
  totalDuration?: number;
  totalQuizzes?: number;
  publishedQuizzes?: number;
  totalAttempts?: number;
}

interface QuizPerformance {
  _id: string;
  title: string;
  attempts: number;
  bestScore: number;
  lastScore: number;
  avgScore: number;
}

interface StudentProgress {
  student: any;
  progress: {
    level: number;
    totalXP: number;
    completedLessons: number;
    completedQuizzes: number;
    streak: number;
  };
  quizPerformance: QuizPerformance[];
  recentActivities: Array<{
    action: string;
    details?: string;
    timestamp: Date;
  }>;
}

/**
 * @desc    Get teacher dashboard statistics
 * @route   GET /api/teacher/stats
 * @access  Private/Teacher
 */
export const getTeacherStats = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const teacherId = req.user!.id;

    const [
      totalLessons,
      activeStudents,
      averageScoreResult,
      totalHoursResult,
      recentActivities,
    ] = await Promise.all([
      // Toplam ders sayısı
      Lesson.countDocuments({ createdBy: teacherId }),

      // Aktif öğrenci sayısı (son 30 gün içinde aktif olanlar)
      User.countDocuments({
        role: "student",
        "progress.lastActivityDate": {
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      }),

      // Ortalama quiz puanı
      Quiz.aggregate<AggregationResult>([
        { $match: { createdBy: teacherId } },
        {
          $group: {
            _id: null,
            avgScore: { $avg: "$stats.averageScore" },
          },
        },
      ]),

      // Toplam ders süresi (saat cinsinden)
      Lesson.aggregate<AggregationResult>([
        { $match: { createdBy: teacherId } },
        {
          $group: {
            _id: null,
            totalHours: { $sum: "$duration" },
          },
        },
      ]),

      // Son aktiviteler
      DailyActivity.find({ userId: teacherId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const stats: TeacherStats = {
      totalLessons,
      activeStudents,
      averageScore: averageScoreResult[0]?.avgScore
        ? Math.round(averageScoreResult[0].avgScore)
        : 0,
      totalHours: totalHoursResult[0]?.totalHours
        ? Math.round(totalHoursResult[0].totalHours / 60)
        : 0,
      recentActivity: recentActivities.map((activity: IDailyActivity) => ({
        title: activity.action || "Aktivite",
        description: activity.details,
        time: new Date(activity.createdAt).toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        date: new Date(activity.createdAt).toLocaleDateString("tr-TR"),
      })),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err: any) {
    console.error("Teacher stats error:", err);
    res.status(500).json({
      success: false,
      error: "İstatistikler getirilirken bir hata oluştu",
    });
  }
};

/**
 * @desc    Get teacher's students
 * @route   GET /api/teacher/students
 * @access  Private/Teacher
 */
export const getTeacherStudents = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { page = "1", limit = "10", search = "" } = req.query;
    const teacherId = req.user!.id;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Arama filtresi
    const searchFilter = search
      ? {
          $or: [
            { email: { $regex: search, $options: "i" } },
            { "profile.firstName": { $regex: search, $options: "i" } },
            { "profile.lastName": { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const students = await User.find({
      role: "student",
      ...searchFilter,
    })
      .select("email profile progress level isActive lastLogin")
      .sort({ "progress.level": -1, "progress.totalXP": -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await User.countDocuments({
      role: "student",
      ...searchFilter,
    });

    res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err: any) {
    console.error("Teacher students error:", err);
    res.status(500).json({
      success: false,
      error: "Öğrenci listesi getirilirken bir hata oluştu",
    });
  }
};

/**
 * @desc    Get teacher's lessons with pagination
 * @route   GET /api/teacher/lessons
 * @access  Private/Teacher
 */
export const getTeacherLessons = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { page = "1", limit = "10", status = "all" } = req.query;
    const teacherId = req.user!.id;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Durum filtresi
    const statusFilter: any = { createdBy: teacherId };
    if (status === "published") {
      statusFilter.isPublished = true;
    } else if (status === "draft") {
      statusFilter.isPublished = false;
    }

    const lessons = await Lesson.find(statusFilter)
      .populate("topic", "title slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Lesson.countDocuments(statusFilter);

    // İstatistikler
    const stats = await Promise.all([
      Lesson.countDocuments({ createdBy: teacherId, isPublished: true }),
      Lesson.countDocuments({ createdBy: teacherId, isPublished: false }),
      Lesson.aggregate<AggregationResult>([
        { $match: { createdBy: teacherId } },
        {
          $group: {
            _id: null,
            totalDuration: { $sum: "$duration" },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        lessons,
        stats: {
          published: stats[0],
          draft: stats[1],
          totalDuration: stats[2][0]?.totalDuration || 0,
        },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err: any) {
    console.error("Teacher lessons error:", err);
    res.status(500).json({
      success: false,
      error: "Ders listesi getirilirken bir hata oluştu",
    });
  }
};

/**
 * @desc    Get teacher's quizzes with statistics
 * @route   GET /api/teacher/quizzes
 * @access  Private/Teacher
 */
export const getTeacherQuizzes = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { page = "1", limit = "10" } = req.query;
    const teacherId = req.user!.id;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const quizzes = await Quiz.find({ createdBy: teacherId })
      .populate("topic", "title slug")
      .populate("lesson", "title")
      .select("title description difficulty stats isPublished createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Quiz.countDocuments({ createdBy: teacherId });

    // Quiz istatistikleri
    const quizStats = await Quiz.aggregate<AggregationResult>([
      { $match: { createdBy: teacherId } },
      {
        $group: {
          _id: null,
          totalQuizzes: { $sum: 1 },
          publishedQuizzes: {
            $sum: { $cond: ["$isPublished", 1, 0] },
          },
          totalAttempts: { $sum: "$stats.attemptCount" },
          avgScore: { $avg: "$stats.averageScore" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        quizzes,
        stats: quizStats[0] || {
          totalQuizzes: 0,
          publishedQuizzes: 0,
          totalAttempts: 0,
          avgScore: 0,
        },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err: any) {
    console.error("Teacher quizzes error:", err);
    res.status(500).json({
      success: false,
      error: "Quiz listesi getirilirken bir hata oluştu",
    });
  }
};

/**
 * @desc    Get student progress for teacher
 * @route   GET /api/teacher/student-progress/:studentId
 * @access  Private/Teacher
 */
export const getStudentProgress = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { studentId } = req.params;
    const teacherId = req.user!.id;

    const student = await User.findById(studentId)
      .select("email profile progress stats lastLogin")
      .populate("progress.completedLessons", "title topic duration")
      .populate("progress.completedQuizzes", "title score totalTime")
      .populate("progress.achievements", "name description icon")
      .lean();

    if (!student) {
      res.status(404).json({
        success: false,
        error: "Öğrenci bulunamadı",
      });
      return;
    }

    // Öğrencinin son aktiviteleri
    const recentActivities = await DailyActivity.find({ userId: studentId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Quiz performans analizi
    const quizPerformance = await Quiz.aggregate<QuizPerformance>([
      {
        $lookup: {
          from: "quizresults",
          localField: "_id",
          foreignField: "quiz",
          as: "results",
        },
      },
      {
        $unwind: "$results",
      },
      {
        $match: {
          "results.user": studentId,
          createdBy: teacherId,
        },
      },
      {
        $group: {
          _id: "$_id",
          title: { $first: "$title" },
          attempts: { $sum: 1 },
          bestScore: { $max: "$results.score" },
          lastScore: { $last: "$results.score" },
          avgScore: { $avg: "$results.score" },
        },
      },
      {
        $sort: { lastScore: -1 },
      },
    ]);

    const studentProgress: StudentProgress = {
      student,
      progress: {
        level: student.progress.level,
        totalXP: student.progress.totalXP,
        completedLessons: student.progress.completedLessons.length,
        completedQuizzes: student.progress.completedQuizzes.length,
        streak: student.progress.streak,
      },
      quizPerformance,
      recentActivities: recentActivities.map((activity: IDailyActivity) => ({
        action: activity.action,
        details: activity.details,
        timestamp: activity.createdAt,
      })),
    };

    res.status(200).json({
      success: true,
      data: studentProgress,
    });
  } catch (err: any) {
    console.error("Student progress error:", err);
    res.status(500).json({
      success: false,
      error: "Öğrenci ilerlemesi getirilirken bir hata oluştu",
    });
  }
};

export default {
  getTeacherStats,
  getTeacherStudents,
  getTeacherLessons,
  getTeacherQuizzes,
  getStudentProgress,
};
