export type EntityType = "topic" | "lesson" | "quiz";
export type TimeRange = "day" | "week" | "month" | "all";
export type ActivityType = "view" | "complete" | "attempt" | "review";
export type EngagementAction =
  | "view"
  | "complete"
  | "attempt"
  | "review"
  | "share";

export interface TrackViewParams {
  entityType: EntityType;
  entityId: string;
  req: any;
}

export interface TrackCompletionParams {
  entityType: "lesson" | "quiz";
  entityId: string;
  req: any;
  timeSpent?: number;
  score?: number;
}

export interface QuizAttemptParams {
  quizId: string;
  req: any;
  score: number;
  passed: boolean;
  timeSpent: number;
}

export interface UserProgressData {
  currentWeek: any;
  progress: {
    studyTime: number;
    xp: number;
  };
  streak: number;
}

export interface LearningPatterns {
  preferredDays: string[];
  averageSessionLength: number;
  consistencyScore: number;
}
