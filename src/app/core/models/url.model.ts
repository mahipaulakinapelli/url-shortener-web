export interface CreateUrlRequest {
  longUrl: string;
  customAlias?: string;
  expiresAt?: string;
}

export interface UrlResponse {
  id: number;
  shortCode: string;
  shortUrl: string;
  longUrl: string;
  clickCount: number;
  active: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface AnalyticsResponse {
  shortCode: string;
  longUrl: string;
  totalClicks: number;
  clicksByDay: { date: string; clicks: number }[];
  lastClickedAt?: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}