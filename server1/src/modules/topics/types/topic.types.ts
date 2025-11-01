import { Types } from "mongoose";

export interface ITopic {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  grade: number;
  unit: number;
  order: number;
  thumbnail?: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration?: number;
  prerequisites: Types.ObjectId[];
  relatedTopics: Types.ObjectId[];
  tags: string[];
  keywords: string[];
  isActive: boolean;
  isPublished: boolean;
  createdBy: Types.ObjectId;
  lastUpdatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTopicDto {
  title: string;
  description: string;
  grade: number;
  unit: number;
  order: number;
  thumbnail?: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration?: number;
  prerequisites?: string[];
  relatedTopics?: string[];
  tags?: string[];
  keywords?: string[];
}

export interface UpdateTopicDto {
  title?: string;
  slug?: string;
  description?: string;
  grade?: number;
  unit?: number;
  order?: number;
  thumbnail?: string;
  difficulty?: "easy" | "medium" | "hard";
  estimatedDuration?: number;
  prerequisites?: string[];
  relatedTopics?: string[];
  tags?: string[];
  keywords?: string[];
  isActive?: boolean;
  isPublished?: boolean;
  lastUpdatedBy: string;
}

export interface TopicFilters {
  grade?: number | number[];
  unit?: number | number[];
  difficulty?: string | string[];
  isPublished?: boolean;
  isActive?: boolean;
  search?: string;
  tags?: string[];
}

export interface TopicStats {
  totalLessons: number;
  completedLessons: number;
  totalQuizzes: number;
  completedQuizzes: number;
  progress: number;
  timeSpent: number;
  averageScore?: number;
}

export interface TopicWithStats extends ITopic {
  stats?: TopicStats;
  prerequisitesDetails?: ITopic[];
  relatedTopicsDetails?: ITopic[];
}
