export type BookStatus = 'WANT_TO_READ' | 'READING' | 'COMPLETED';

export type BookSort = 'newest' | 'title' | 'author' | 'finished' | 'rating';

export type IsoDate = string;

export type IsoDateTime = string;

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: IsoDateTime;
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
}

export interface MessageResponse {
  message: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  startedOn: IsoDate | null;
  finishedOn: IsoDate | null;
  rating: number | null;
  notes: string | null;
  publishedYear: number | null;
  pageCount: number | null;
  isbn: string | null;
  categoryId: string | null;
  category: Category | null;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface BookList {
  data: Book[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DeleteBookResponse {
  message: string;
  id: string;
}

export interface BulkUpdateResult {
  message: string;
  updated: number;
}

export interface BulkDeleteResult {
  message: string;
  deleted: number;
}

export interface ImportResult {
  message: string;
  imported: number;
  skipped: number;
}

export interface BookStats {
  total: number;
  byStatus: Record<BookStatus, number>;
  byCategory: {
    categoryId: string | null;
    name: string | null;
    count: number;
  }[];
  finishedByYear: {
    year: number;
    count: number;
  }[];
}

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}
