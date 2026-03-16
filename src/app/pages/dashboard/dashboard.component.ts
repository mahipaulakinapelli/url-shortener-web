import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { UrlService } from '../../core/services/url.service';
import { UrlResponse } from '../../core/models/url.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatChipsModule, MatTooltipModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule,
    MatMenuModule, MatBadgeModule, MatDividerModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private urlService = inject(UrlService);
  private snack = inject(MatSnackBar);
  private router = inject(Router);

  urls = signal<UrlResponse[]>([]);
  loading = signal(true);
  displayedColumns = ['shortUrl', 'longUrl', 'clicks', 'status', 'created', 'actions'];
  baseUrl = environment.baseUrl;

  get totalClicks(): number {
    return this.urls().reduce((sum, u) => sum + u.clickCount, 0);
  }

  get activeCount(): number {
    return this.urls().filter(u => u.active).length;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.urlService.getAll().subscribe({
      next: (data) => {
        this.urls.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.snack.open('Failed to load URLs', 'Close', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  copyUrl(shortCode: string): void {
    const url = `${this.baseUrl}/${shortCode}`;
    navigator.clipboard.writeText(url).then(() => {
      this.snack.open('Copied to clipboard!', '', { duration: 2000 });
    });
  }

  deleteUrl(id: number): void {
    if (!confirm('Delete this short URL?')) return;
    this.urlService.delete(id).subscribe({
      next: () => {
        this.urls.update(list => list.filter(u => u.id !== id));
        this.snack.open('URL deleted', '', { duration: 2000 });
      },
      error: () => this.snack.open('Delete failed', 'Close', { duration: 3000 })
    });
  }

  viewAnalytics(id: number): void {
    this.router.navigate(['/analytics'], { queryParams: { id } });
  }

  openInNew(shortCode: string): void {
    window.open(`${this.baseUrl}/${shortCode}`, '_blank');
  }

  isExpired(url: UrlResponse): boolean {
    return !!url.expiresAt && new Date(url.expiresAt) < new Date();
  }
}