export interface StatsOverview {
  totalViews: number;
  totalCompletions: number;
  uniqueViewers: number;
  averageRating: number;
  successRate: number;
}

export interface PopularContent {
  _id: string;
  title: string;
  slug: string;
  viewCount: number;
  popularityScore: number;
  averageRating?: number;
  successRate?: number;
}

export interface UserActivity {
  action: string;
  entityType: string;
  entityTitle: string;
  engagedAt: Date;
  metadata: any;
}
