import { Types } from "mongoose";

export interface CreateLessonDto {
  title: string;
  description: string;
  topic: string;
  order: number;
  content?: {
    theory?: {
      introduction?: string;
      mainContent?: string;
      summary?: string;
      keyPoints?: string[];
    };
    media?: {
      images?: Array<{
        url: string;
        caption?: string;
        alt?: string;
      }>;
      videos?: Array<{
        url: string;
        title?: string;
        duration?: number;
        thumbnail?: string;
      }>;
      animations?: Array<{
        url: string;
        title?: string;
        description?: string;
      }>;
      simulations?: Array<{
        url: string;
        title?: string;
        description?: string;
        interactionLevel?: "low" | "medium" | "high";
      }>;
    };
    formulas?: Array<{
      name: string;
      formula: string;
      description?: string;
      variables?: Array<{
        symbol: string;
        name: string;
        unit?: string;
      }>;
    }>;
    examples?: Array<{
      title: string;
      problem: string;
      solution: string;
      difficulty?: "easy" | "medium" | "hard";
      steps?: string[];
    }>;
    diagrams?: Array<{
      title: string;
      description?: string;
      dotCode: string;
      renderOptions?: {
        engine?: string;
        format?: string;
      };
    }>;
  };
  learningObjectives?: string[];
  assessmentCriteria?: string[];
  difficulty?: "easy" | "medium" | "hard";
  estimatedDuration: number;
  xpReward?: number;
}

export interface UpdateLessonDto extends Partial<CreateLessonDto> {
  lastUpdatedBy: string;
}

export interface LessonFilters {
  topic?: string | string[];
  difficulty?: string | string[];
  isPublished?: boolean;
  isActive?: boolean;
  search?: string;
  hasMedia?: boolean;
  hasFormulas?: boolean;
  hasExamples?: boolean;
}

export interface LessonStats {
  viewCount: number;
  completionCount: number;
  averageRating: number;
  averageCompletionTime: number;
  completionRate: number;
  popularityScore?: number;
  engagementMetrics?: any;
}

export interface RatingAnalytics {
  average: number;
  total: number;
  distribution: {
    1: { count: number; percentage: number };
    2: { count: number; percentage: number };
    3: { count: number; percentage: number };
    4: { count: number; percentage: number };
    5: { count: number; percentage: number };
  };
}

export interface ILesson {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  topic: Types.ObjectId;
  order: number;
  content: any;
  learningObjectives: string[];
  assessmentCriteria: string[];
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration: number;
  xpReward: number;
  stats: {
    viewCount: number;
    completionCount: number;
    averageRating: number;
    averageCompletionTime: number;
  };
  isActive: boolean;
  isPublished: boolean;
  createdBy: Types.ObjectId;
  lastUpdatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface LessonWithDetails
  extends Omit<ILesson, "topic" | "createdBy" | "lastUpdatedBy"> {
  topic: {
    _id: Types.ObjectId;
    title: string;
    slug: string;
    grade: number;
    unit: number;
  };
  createdBy: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  lastUpdatedBy: {
    _id: Types.ObjectId;
    profile: {
      firstName: string;
      lastName: string;
    };
  };
  stats: LessonStats;
  ratingAnalytics?: RatingAnalytics;
}

export interface LessonProgress {
  completed: boolean;
  progress: number;
  timeSpent: number;
  lastActivity: Date;
  currentStep?: number;
  totalSteps?: number;
  quizScore?: number;
}

export interface LessonAnalytics {
  timeSeriesData: any[];
  engagementMetrics: any;
  ratingAnalytics?: RatingAnalytics;
}

export interface LessonEngagementReport {
  lesson: {
    title: string;
    topic: any;
    difficulty: string;
    estimatedDuration: number;
  };
  analytics: LessonAnalytics;
  popularSections: any;
  recommendations: Array<{
    type: string;
    message: string;
    priority: "low" | "medium" | "high";
  }>;
}
