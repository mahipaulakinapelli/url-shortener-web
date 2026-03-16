import { Component, inject, OnInit, OnDestroy, signal, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Chart, registerables } from 'chart.js';
import { UrlService } from '../../core/services/url.service';
import { AnalyticsResponse } from '../../core/models/url.model';
import { environment } from '../../../environments/environment';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatSelectModule,
    MatFormFieldModule, MatTableModule, MatTooltipModule
  ],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss'
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  private route = inject(ActivatedRoute);
  private urlService = inject(UrlService);
  private snack = inject(MatSnackBar);

  data = signal<AnalyticsResponse | null>(null);
  loading = signal(true);
  noId = signal(false);
  chart: Chart | null = null;
  baseUrl = environment.baseUrl;

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    if (!id) {
      this.noId.set(true);
      this.loading.set(false);
      return;
    }
    this.urlService.getAnalytics(Number(id)).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
        setTimeout(() => this.buildChart(res), 100);
      },
      error: () => {
        this.snack.open('Failed to load analytics', 'Close', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private buildChart(res: AnalyticsResponse): void {
    if (!this.chartCanvas) return;
    const labels = res.clicksByDay.map(d => d.date);
    const values = res.clicksByDay.map(d => d.clicks);

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Clicks',
          data: values,
          fill: true,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.08)',
          tension: 0.4,
          pointBackgroundColor: '#6366f1',
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f1f5f9',
            bodyColor: '#94a3b8',
            padding: 12,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 12 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { color: '#94a3b8', font: { size: 12 }, stepSize: 1 }
          }
        }
      }
    });
  }
}
