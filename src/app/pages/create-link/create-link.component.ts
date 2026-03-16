import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { UrlService } from '../../core/services/url.service';
import { UrlResponse } from '../../core/models/url.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-create-link',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatDatepickerModule,
    MatNativeDateModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatDividerModule
  ],
  templateUrl: './create-link.component.html',
  styleUrl: './create-link.component.scss'
})
export class CreateLinkComponent {
  private fb = inject(FormBuilder);
  private urlService = inject(UrlService);
  private snack = inject(MatSnackBar);
  private router = inject(Router);

  form = this.fb.group({
    longUrl:     ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    customAlias: ['', [Validators.pattern(/^[a-zA-Z0-9_-]{3,20}$/)]],
    expiresAt:   [null as Date | null]
  });

  loading = false;
  created: UrlResponse | null = null;
  baseUrl = environment.baseUrl;
  minDate = new Date();

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const val = this.form.value;
    const payload: any = { longUrl: val.longUrl };
    if (val.customAlias) payload.customAlias = val.customAlias;
    // Backend expects LocalDateTime (no timezone). Slice off the 'Z' / ms to get "yyyy-MM-ddTHH:mm:ss"
    if (val.expiresAt)   payload.expiresAt = (val.expiresAt as Date).toISOString().slice(0, 19);

    this.urlService.create(payload).subscribe({
      next: (res) => {
        this.created = res;
        this.loading = false;
      },
      error: (err) => {
        this.snack.open(err.error?.message ?? 'Failed to create link', 'Close', { duration: 4000 });
        this.loading = false;
      }
    });
  }

  copyCreated(): void {
    if (!this.created) return;
    navigator.clipboard.writeText(this.created.shortUrl).then(() => {
      this.snack.open('Copied!', '', { duration: 2000 });
    });
  }

  createAnother(): void {
    this.created = null;
    this.form.reset();
  }
}