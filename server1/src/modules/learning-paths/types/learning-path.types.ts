import { Types } from "mongoose";

export interface LearningPathStep {
  type: "lesson" | "quiz" | "topic";
  resourceId: Types.ObjectId;
  order: number;
  isOptional?: boolean;
  estimatedDuration?: number;
}

export interface LearningPathStats {
  enrolledUsers: number;
  completedUsers: number;
  averageRating: number;
}

export interface CreateLearningPathDto {
  title: string;
  description: string;
  thumbnail?: string;
  grade: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  steps: LearningPathStep[];
  totalDuration?: number;
  totalXP?: number;
}

export interface UpdateLearningPathDto extends Partial<CreateLearningPathDto> {
  lastUpdatedBy?: string;
}

export interface LearningPathFilters {
  grade?: number | number[];
  difficulty?: string | string[];
  isPublished?: boolean;
  isActive?: boolean;
  search?: string;
  createdBy?: string;
}

export interface LearningPathWithDetails {
  _id: Types.ObjectId;
  title: string;
  description: string;
  thumbnail?: string;
  grade: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  steps: Array<
    LearningPathStep & {
      resource?: {
        _id: Types.ObjectId;
        title: string;
        slug?: string;
        description?: string;
        difficulty?: string;
        estimatedDuration?: number;
        xpReward?: number;
      };
    }
  >;
  totalDuration: number;
  totalXP: number;
  completionRate: number;
  stats: LearningPathStats;
  isActive: boolean;
  isPublished: boolean;
  createdBy: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
  userProgress?: LearningPathProgress;
  engagementMetrics?: any;
}

export interface LearningPathProgress {
  learningPathId: string;
  userId: string;
  completedSteps: number;
  totalSteps: number;
  progress: number;
  completed: boolean;
  currentStep?: number;
  timeSpent: number;
  xpEarned: number;
  startedAt: Date;
  completedAt?: Date;
  lastActivity: Date;
}

export interface LearningPathEnrollment {
  learningPathId: string;
  userId: string;
  progress: LearningPathProgress;
  enrolledAt: Date;
}

export interface LearningPathRecommendation {
  learningPath: LearningPathWithDetails;
  matchScore: number;
  reasons: string[];
}

export interface LearningPathAnalytics {
  totalEnrollments: number;
  activeEnrollments: number;
  completionRate: number;
  averageCompletionTime: number;
  stepCompletionRates: Array<{
    stepIndex: number;
    stepType: string;
    completionRate: number;
    averageTimeSpent: number;
  }>;
  userSatisfaction: number;
  popularSteps: Array<{
    stepIndex: number;
    stepType: string;
    engagementScore: number;
  }>;
}
