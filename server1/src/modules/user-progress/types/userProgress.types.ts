// types/userProgress.types.ts
import { Types } from "mongoose";

export interface UserProgressData {
  user: Types.ObjectId | string;
  totalXP: number;
  level: number;
  completedLessons: Types.ObjectId[];
  completedQuizzes: Types.ObjectId[];
  achievements: Types.ObjectId[];
  streak: number;
  lastActivityDate: Date;
}

export interface UserProgressResponse {
  _id: string;
  user: {
    _id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  totalXP: number;
  level: number;
  completedLessons: Array<{
    _id: string;
    title: string;
    slug: string;
  }>;
  completedQuizzes: Array<{
    _id: string;
    title: string;
    slug: string;
  }>;
  achievements: Array<{
    _id: string;
    name: string;
    icon: string;
    description: string;
  }>;
  streak: number;
  lastActivityDate: Date;
  nextLevelXP: number;
  progressToNextLevel: number;
}

export interface UpdateProgressParams {
  action: "lesson_complete" | "quiz_complete" | "quiz_attempt" | "daily_login";
  entityId?: string;
  xpEarned?: number;
  timeSpent?: number;
  score?: number;
  passed?: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  totalXP: number;
  level: number;
  streak: number;
  completedLessons: number;
  completedQuizzes: number;
}

export interface ProgressStats {
  totalStudyTime: number;
  averageScore: number;
  completionRate: number;
  favoriteTopics: string[];
  weeklyProgress: {
    date: string;
    xpEarned: number;
    lessonsCompleted: number;
  }[];
}
