import { Types } from "mongoose";
import { AuthenticatedRequest } from "./auth";

export interface TopicType {
  title: string;
  slug: string;
  description: string;

  // Hiyerarşi
  grade: number;
  unit: number;
  order: number;

  // İçerik
  thumbnail?: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration?: number;

  // İlişkiler
  prerequisites: Types.ObjectId[];
  relatedTopics: Types.ObjectId[];

  // Etiketler ve Kategoriler
  tags: string[];
  keywords: string[];

  // Durum
  isActive: boolean;
  isPublished: boolean;

  // Meta Bilgiler
  createdBy: Types.ObjectId;
  lastUpdatedBy: Types.ObjectId;
}

export interface ListTopicsRequest extends AuthenticatedRequest {
  query: {
    page?: string;
    limit?: string;
    search?: string;
    grade?: string;
    unit?: string;
    difficulty?: string;
    isPublished?: string;
    isActive?: string;
    sortBy?: string;
    sortOrder?: string;
  };
}

export interface GetTopicRequest extends AuthenticatedRequest {
  params: {
    id?: string;
    slug?: string;
  };
}

export interface CreateTopicRequest extends AuthenticatedRequest {
  body: {
    title: string;
    slug?: string;
    description: string;
    grade: number;
    unit: number;
    order: number;
    thumbnail?: string;
    difficulty?: "easy" | "medium" | "hard";
    estimatedDuration?: number;
    prerequisites?: string[];
    relatedTopics?: string[];
    tags?: string[];
    keywords?: string[];
  };
}

export interface UpdateTopicRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: Partial<CreateTopicRequest["body"]> & {
    isActive?: boolean;
    isPublished?: boolean;
  };
}

export interface UpdateTopicStatusRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
  body: {
    isActive?: boolean;
    isPublished?: boolean;
  };
}

export interface BulkUpdateRequest extends AuthenticatedRequest {
  body: {
    ids: string[];
    updates: Partial<UpdateTopicRequest["body"]>;
  };
}

export interface SearchSuggestionRequest extends AuthenticatedRequest {
  query: {
    q?: string;
  };
}
