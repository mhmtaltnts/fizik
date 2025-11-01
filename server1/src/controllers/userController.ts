import { Request, Response } from "express";
import User, { IUser } from "../models/User";
import bcrypt from "bcryptjs";
import { AuthenticatedRequest } from "../types/auth";

// Helper function for error responses
const errorResponse = (
  res: Response,
  status: number,
  message: string
): Response => {
  return res.status(status).json({ success: false, error: message });
};

// Interfaces for requests
interface GetUserProfileRequest extends AuthenticatedRequest {}

interface GetUserStatsRequest extends AuthenticatedRequest {}

interface UpdateUserProfileRequest extends AuthenticatedRequest {
  body: {
    profile?: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
      dateOfBirth?: Date;
      school?: string;
      grade?: number;
      city?: string;
      bio?: string;
    };
    preferences?: {
      notifications?: {
        email?: boolean;
        push?: boolean;
        reminders?: boolean;
      };
    };
  };
}

interface UpdatePasswordRequest extends AuthenticatedRequest {
  body: {
    currentPassword: string;
    newPassword: string;
  };
}

interface UpdateUserRoleRequest extends AuthenticatedRequest {
  body: {
    id: string;
    newRole: "student" | "teacher" | "admin" | "moderator";
  };
}

interface GetUsersRequest extends AuthenticatedRequest {
  query: {
    page?: string;
    limit?: string;
    search?: string;
  };
}

interface GetUserByIdRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

interface UpdateUserRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: {
    profile?: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
      dateOfBirth?: Date;
      school?: string;
      grade?: number;
      city?: string;
      bio?: string;
    };
    role?: "student" | "teacher" | "admin" | "moderator";
    isActive?: boolean;
  };
}

interface DeleteUserRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

// Helper functions
const calculateNextLevelXP = (currentLevel: number): number => {
  return currentLevel ** 2 * 100;
};

const getTopTopics = (
  topicMap: { [key: string]: number },
  count: number
): string[] => {
  return Object.entries(topicMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([topic]) => topic);
};

const calculateWeeklyActivity = (lessons: any[]): number[] => {
  // Son 4 haftalık aktiviteyi hesapla
  const weeklyData = Array(4).fill(0);
  lessons.forEach((lesson) => {
    const weekDiff = Math.floor(
      (new Date().getTime() - new Date(lesson.createdAt).getTime()) /
        (1000 * 60 * 60 * 24 * 7)
    );
    if (weekDiff < 4) weeklyData[weekDiff]++;
  });
  return weeklyData.reverse();
};

// @desc    Get user profile
// @route   GET /api/users/me
// @access  Private
export const getUserProfile = async (
  req: GetUserProfileRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id)
      .select("-password -__v")
      .populate("progress.completedLessons", "title topic")
      .populate("progress.completedQuizzes", "title score")
      .populate("progress.achievements", "name description icon");

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    res.status(200).json({ success: true, user });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Get comprehensive user statistics
// @route   GET /api/users/me/stats
// @access  Private
export const getUserStats = async (
  req: GetUserStatsRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id)
      .populate("progress.completedQuizzes", "score")
      .populate("progress.completedLessons", "topic duration")
      .populate("progress.achievements", "name icon");

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    // Quiz istatistikleri
    const quizScores = user.progress.completedQuizzes.map((q: any) => q.score);
    const averageScore =
      quizScores.length > 0
        ? quizScores.reduce((a: number, b: number) => a + b, 0) /
          quizScores.length
        : user.stats.averageQuizScore;

    // Ders analizleri
    const lessonTopics = user.progress.completedLessons.reduce(
      (acc: { [key: string]: number }, lesson: any) => {
        acc[lesson.topic] = (acc[lesson.topic] || 0) + 1;
        return acc;
      },
      {}
    );

    const stats = {
      progress: {
        level: user.progress.level,
        xp: user.progress.totalXP,
        nextLevelXP: calculateNextLevelXP(user.progress.level),
        completion: {
          lessons: user.progress.completedLessons.length,
          quizzes: user.progress.completedQuizzes.length,
          achievements: user.progress.achievements.length,
        },
        streak: user.progress.streak,
      },
      performance: {
        averageQuizScore: averageScore.toFixed(1),
        totalStudyHours: (user.stats.totalStudyTime / 60).toFixed(1),
        lastActive: user.progress.lastActivityDate,
      },
      topics: {
        favorite: getTopTopics(lessonTopics, 3),
        weak: user.stats.weakTopics || [],
      },
      activity: {
        accountAge: Math.floor(
          (new Date().getTime() - new Date(user.createdAt).getTime()) /
            (1000 * 60 * 60 * 24)
        ),
        weeklyActivity: calculateWeeklyActivity(user.progress.completedLessons),
      },
    };

    res.status(200).json({ success: true, stats });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
export const updateUserProfile = async (
  req: UpdateUserProfileRequest,
  res: Response
): Promise<void> => {
  const { profile, preferences } = req.body;

  try {
    const user = await User.findByIdAndUpdate(
      req.user!.id,
      {
        $set: {
          ...(profile && { profile }),
          ...(preferences && { preferences }),
        },
      },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    res.status(200).json({ success: true, user });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Update user password
// @route   PUT /api/users/me/password
// @access  Private
export const updatePassword = async (
  req: UpdatePasswordRequest,
  res: Response
): Promise<void> => {
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user!.id).select("+password");
    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password!);
    if (!isMatch) {
      errorResponse(res, 401, "Current password is incorrect");
      return;
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/users/role
// @access  Private/Admin
export const updateUserRole = async (
  req: UpdateUserRoleRequest,
  res: Response
): Promise<void> => {
  const { id, newRole } = req.body;
  console.log("Veriler", id, newRole);

  try {
    // Check if user is admin
    if (req.user!.role !== "admin") {
      errorResponse(res, 403, "Not authorized");
      return;
    }

    const user = await User.findById(id);
    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    user.role = newRole;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Role updated successfully" });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (
  req: GetUsersRequest,
  res: Response
): Promise<void> => {
  try {
    // Check if user is admin
    if (req.user!.role !== "admin") {
      errorResponse(res, 403, "Not authorized");
      return;
    }

    const { page = "1", limit = "10", search = "" } = req.query;
    console.log(req.user!.role);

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

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      select: "-password -__v",
    };

    // Type assertion ile paginate metodunu kullan
    const users = (await (User as any).paginate(searchFilter, options)) as any;

    res.status(200).json({
      success: true,
      data: users.docs,
      totalCount: users.totalDocs,
      totalPages: users.totalPages,
      currentPage: users.page,
    });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Get user by ID (Admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUserById = async (
  req: GetUserByIdRequest,
  res: Response
): Promise<void> => {
  try {
    // Check if user is admin
    if (req.user!.role !== "admin") {
      errorResponse(res, 403, "Not authorized");
      return;
    }

    const user = await User.findById(req.params.id)
      .select("-password -__v")
      .populate("progress.completedLessons", "title topic")
      .populate("progress.completedQuizzes", "title score")
      .populate("progress.achievements", "name description icon");

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    res.status(200).json({ success: true, user });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Update user (Admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (
  req: UpdateUserRequest,
  res: Response
): Promise<void> => {
  try {
    // Check if user is admin
    if (req.user!.role !== "admin") {
      errorResponse(res, 403, "Not authorized");
      return;
    }

    console.log("Gelen veri:", req.body);
    console.log("Kullanıcı ID:", req.params.id);

    const { profile, role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        ...(profile && { profile }),
        ...(role && { role }),
        ...(isActive !== undefined && { isActive }),
      },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    res.status(200).json({ success: true, user });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (
  req: DeleteUserRequest,
  res: Response
): Promise<void> => {
  try {
    // Check if user is admin
    if (req.user!.role !== "admin") {
      errorResponse(res, 403, "Not authorized");
      return;
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      errorResponse(res, 404, "User not found");
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err: any) {
    console.error(err.message);
    errorResponse(res, 500, "Server error");
  }
};
