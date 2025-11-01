// types/mongoose-paginate-v2.d.ts
import mongoose from "mongoose";

declare module "mongoose" {
  interface PaginateOptions {
    select?: string | object;
    sort?: string | object;
    populate?: string[] | object[] | string | object;
    lean?: boolean;
    leanWithId?: boolean;
    offset?: number;
    page?: number;
    limit?: number;
  }

  interface PaginateResult<T> {
    docs: T[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page?: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage?: number | null;
    nextPage?: number | null;
  }

  interface Model<T extends Document> {
    paginate(
      query?: any,
      options?: PaginateOptions,
      callback?: (err: any, result: PaginateResult<T>) => void
    ): Promise<PaginateResult<T>>;
  }
}
