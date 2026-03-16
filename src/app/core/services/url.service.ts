import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AnalyticsResponse, CreateUrlRequest, PagedResponse, UrlResponse } from '../models/url.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UrlService {
  private base = `${environment.apiUrl}/urls`;

  constructor(private http: HttpClient) {}

  // Backend returns Spring's Page<UrlResponse>; extract the content array
  getAll(): Observable<UrlResponse[]> {
    return this.http.get<PagedResponse<UrlResponse>>(`${this.base}?size=100&sort=createdAt,desc`)
      .pipe(map(page => page.content));
  }

  create(payload: CreateUrlRequest): Observable<UrlResponse> {
    return this.http.post<UrlResponse>(this.base, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getAnalytics(id: number): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.base}/${id}/analytics`);
  }

  // Endpoint is PATCH /api/urls/{id}/toggle (no request body)
  toggleActive(id: number): Observable<UrlResponse> {
    return this.http.patch<UrlResponse>(`${this.base}/${id}/toggle`, {});
  }
}