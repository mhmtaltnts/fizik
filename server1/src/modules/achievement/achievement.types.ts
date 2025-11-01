import { Types } from "mongoose";

export interface IAchievement {
  _id: Types.ObjectId;
  name: string;
  description: string;
  icon: string;
  criteria: {
    type:
      | "quiz_score"
      | "lesson_complete"
      | "streak"
      | "total_xp"
      | "topic_master";
    value: number;
    target?: string;
  };
  rewards: {
    xp: number;
    badge?: string;
    title?: string;
  };
  category: "beginner" | "intermediate" | "advanced" | "special";
  isActive: boolean;
  rarity: "common" | "rare" | "epic" | "legendary";
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserAchievement {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  achievement: Types.ObjectId;
  earnedAt: Date;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserProgress {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  totalXP: number;
  level: number;
  completedLessons: Types.ObjectId[];
  completedQuizzes: Types.ObjectId[];
  achievements: Types.ObjectId[];
  streak: number;
  lastActivityDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AchievementProgress {
  achievement: IAchievement;
  earned: boolean;
  earnedAt?: Date;
  progress: number;
  currentValue: number;
  targetValue: number;
}

export interface UserStats {
  totalXP: number;
  level: number;
  completedLessons: number;
  completedQuizzes: number;
  achievements: number;
  streak: number;
  rank?: number;
}

export interface CreateAchievementDto {
  name: string;
  description: string;
  icon: string;
  criteria: {
    type:
      | "quiz_score"
      | "lesson_complete"
      | "streak"
      | "total_xp"
      | "topic_master";
    value: number;
    target?: string;
  };
  rewards: {
    xp: number;
    badge?: string;
    title?: string;
  };
  category: "beginner" | "intermediate" | "advanced" | "special";
  rarity: "common" | "rare" | "epic" | "legendary";
}

// YENİ TANIMLAMALAR
export interface UpdateProgressParams {
  xp?: number;
  completedLesson?: string;
  completedQuiz?: string;
  streak?: number;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar?: string;
  totalXP: number;
  level: number;
  completedLessons: number;
  completedQuizzes: number;
  achievements: number;
  streak: number;
}
