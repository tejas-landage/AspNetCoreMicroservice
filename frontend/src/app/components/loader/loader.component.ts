import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="loading">
      <!-- Top progress bar -->
      <div class="progress-bar">
        <div class="progress-fill"></div>
      </div>

      <!-- Full-page overlay with spinner -->
      <div class="loader-overlay">
        <div class="loader-box">
          <div class="ring-spinner">
            <div></div><div></div><div></div><div></div>
          </div>
          <p class="loader-text">Loading...</p>
        </div>
      </div>
    </ng-container>
  `,
  styles: [`
    /* ── Top progress bar ── */
    .progress-bar {
      position: fixed;
      top: 0; left: 0;
      width: 100%;
      height: 3px;
      z-index: 99999;
      background: rgba(108, 99, 255, 0.2);
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #6c63ff, #3ecf8e);
      animation: progress 1.4s ease-in-out infinite;
      box-shadow: 0 0 8px rgba(108, 99, 255, 0.6);
    }
    @keyframes progress {
      0%   { width: 0%;   margin-left: 0; }
      50%  { width: 75%;  margin-left: 0; }
      100% { width: 0%;   margin-left: 100%; }
    }

    /* ── Full-page overlay ── */
    .loader-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(3px);
      z-index: 9998;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .loader-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
      background: white;
      border-radius: 20px;
      padding: 2.5rem 3rem;
      box-shadow: 0 20px 60px rgba(0,0,0,0.25);
      animation: scaleIn 0.25s ease;
    }
    @keyframes scaleIn {
      from { transform: scale(0.85); opacity: 0; }
      to   { transform: scale(1);    opacity: 1; }
    }

    /* ── Ring spinner ── */
    .ring-spinner {
      position: relative;
      width: 56px;
      height: 56px;
    }
    .ring-spinner div {
      position: absolute;
      width: 56px;
      height: 56px;
      border: 5px solid transparent;
      border-radius: 50%;
      animation: ring-spin 1.1s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }
    .ring-spinner div:nth-child(1) { border-top-color: #6c63ff; animation-delay: -0.45s; }
    .ring-spinner div:nth-child(2) { border-top-color: #3ecf8e; animation-delay: -0.3s;  }
    .ring-spinner div:nth-child(3) { border-top-color: #6c63ff; animation-delay: -0.15s; }
    .ring-spinner div:nth-child(4) { border-top-color: #3ecf8e; }
    @keyframes ring-spin {
      0%   { transform: rotate(0deg);   }
      100% { transform: rotate(360deg); }
    }

    .loader-text {
      font-size: 0.95rem;
      font-weight: 600;
      color: #718096;
      margin: 0;
      letter-spacing: 0.04em;
      font-family: 'Segoe UI', sans-serif;
    }
  `]
})
export class LoaderComponent implements OnInit {
  loading = false;

  constructor(private loaderService: LoaderService) {}

  ngOnInit(): void {
    this.loaderService.loading$.subscribe(state => this.loading = state);
  }
}
