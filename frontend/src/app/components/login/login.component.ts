import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">

      <!-- Left panel — branding -->
      <div class="brand-panel">
        <div class="brand-content">
          <div class="logo">⚡</div>
          <h1 class="brand-name">MicroStore</h1>
          <p class="brand-tagline">Microservices Management Platform</p>

          <div class="feature-list">
            <div class="feature">
              <span class="feature-icon">📦</span>
              <span>Product Catalog Management</span>
            </div>
            <div class="feature">
              <span class="feature-icon">🛒</span>
              <span>Customer Order Tracking</span>
            </div>
            <div class="feature">
              <span class="feature-icon">🔀</span>
              <span>API Gateway Architecture</span>
            </div>
            <div class="feature">
              <span class="feature-icon">📊</span>
              <span>Real-time Dashboard Analytics</span>
            </div>
            <div class="feature">
              <span class="feature-icon">👥</span>
              <span>Customer Service Management</span>
            </div>
            <div class="feature">
              <span class="feature-icon">🏭</span>
              <span>Inventory Stock Control</span>
            </div>
          </div>

          <div class="tech-badges">
            <span class="badge">ASP.NET Core 8</span>
            <span class="badge">Angular 21</span>
            <span class="badge">Ocelot</span>
          </div>
        </div>
      </div>

      <!-- Right panel — login form -->
      <div class="form-panel">
        <div class="login-card" [class.shake]="shaking">

          <div class="card-header">
            <div class="card-logo">⚡</div>
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
          </div>

          <!-- Error alert -->
          <div class="error-alert" *ngIf="errorMsg">
            <span class="error-icon">⚠</span>
            {{ errorMsg }}
          </div>

          <form (ngSubmit)="onLogin()" #loginForm="ngForm">

            <div class="field-group">
              <label for="username">Username</label>
              <div class="input-wrap" [class.focused]="userFocused" [class.has-value]="username">
                <span class="input-icon">👤</span>
                <input
                  id="username"
                  type="text"
                  [(ngModel)]="username"
                  name="username"
                  placeholder="Enter your username"
                  autocomplete="username"
                  (focus)="userFocused=true"
                  (blur)="userFocused=false"
                  required />
              </div>
            </div>

            <div class="field-group">
              <label for="password">Password</label>
              <div class="input-wrap" [class.focused]="passFocused" [class.has-value]="password">
                <span class="input-icon">🔒</span>
                <input
                  id="password"
                  [type]="showPass ? 'text' : 'password'"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  (focus)="passFocused=true"
                  (blur)="passFocused=false"
                  required />
                <button type="button" class="toggle-pass" (click)="showPass=!showPass" tabindex="-1">
                  {{ showPass ? '🙈' : '👁️' }}
                </button>
              </div>
            </div>

            <button type="submit" class="login-btn" [disabled]="loading || !username || !password">
              <span *ngIf="!loading">Sign In →</span>
              <span *ngIf="loading" class="spinner-wrap">
                <span class="btn-spinner"></span> Signing in...
              </span>
            </button>

          </form>

          <div class="login-hint">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Use <strong>Admin</strong> / <strong>Admin@123</strong> to sign in
          </div>

        </div>
      </div>

    </div>
  `,
  styles: [`
    * { box-sizing: border-box; }

    .login-page {
      display: flex;
      min-height: 100vh;
      font-family: 'Segoe UI', sans-serif;
    }

    /* ── LEFT BRAND PANEL ── */
    .brand-panel {
      flex: 1;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem;
    }
    .brand-content { max-width: 420px; }
    .logo {
      font-size: 4rem;
      margin-bottom: 0.5rem;
      filter: drop-shadow(0 0 20px rgba(108,99,255,0.6));
    }
    .brand-name {
      font-size: 3rem;
      font-weight: 800;
      background: linear-gradient(90deg, #6c63ff, #3ecf8e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0 0 0.5rem;
    }
    .brand-tagline {
      color: #a0aec0;
      font-size: 1rem;
      margin: 0 0 2.5rem;
    }
    .feature-list { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; }
    .feature {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      color: #e2e8f0;
      font-size: 0.95rem;
    }
    .feature-icon {
      width: 36px; height: 36px;
      background: rgba(108,99,255,0.2);
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }
    .tech-badges { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .badge {
      background: rgba(108,99,255,0.25);
      border: 1px solid rgba(108,99,255,0.4);
      color: #a78bfa;
      padding: 0.3rem 0.75rem;
      border-radius: 20px;
      font-size: 0.78rem;
      font-weight: 600;
    }

    /* ── RIGHT FORM PANEL ── */
    .form-panel {
      width: 480px;
      background: #f7f8fc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .login-card {
      width: 100%;
      max-width: 400px;
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 8px 40px rgba(0,0,0,0.10);
    }
    .login-card.shake { animation: shake 0.5s ease; }
    @keyframes shake {
      0%,100%{ transform: translateX(0); }
      20%    { transform: translateX(-8px); }
      40%    { transform: translateX(8px); }
      60%    { transform: translateX(-6px); }
      80%    { transform: translateX(6px); }
    }

    .card-header { margin-bottom: 1.75rem; text-align: center; }
    .card-logo { font-size: 2.5rem; margin-bottom: 0.5rem; }
    .card-header h2 { font-size: 1.75rem; font-weight: 700; color: #1a202c; margin: 0 0 0.25rem; }
    .card-header p  { color: #718096; margin: 0; font-size: 0.9rem; }

    /* error */
    .error-alert {
      display: flex; align-items: center; gap: 0.5rem;
      background: #fff5f5; border: 1px solid #feb2b2;
      color: #c53030; border-radius: 10px;
      padding: 0.75rem 1rem; margin-bottom: 1.25rem;
      font-size: 0.875rem; font-weight: 600;
      animation: fadeIn 0.25s ease;
    }
    @keyframes fadeIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:none; } }
    .error-icon { font-size: 1rem; }

    /* fields */
    .field-group { margin-bottom: 1.25rem; }
    .field-group label {
      display: block; font-size: 0.85rem; font-weight: 600;
      color: #4a5568; margin-bottom: 0.4rem;
    }
    .input-wrap {
      display: flex; align-items: center;
      border: 1.5px solid #e2e8f0; border-radius: 10px;
      background: #f7f8fc; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .input-wrap.focused {
      border-color: #6c63ff;
      box-shadow: 0 0 0 3px rgba(108,99,255,0.12);
      background: white;
    }
    .input-icon { padding: 0 0.625rem 0 0.875rem; font-size: 1rem; user-select: none; }
    .input-wrap input {
      flex: 1; border: none; outline: none; background: transparent;
      padding: 0.75rem 0.25rem; font-size: 0.95rem; color: #1a202c;
    }
    .toggle-pass {
      background: none; border: none; cursor: pointer;
      padding: 0 0.875rem; font-size: 1rem; line-height: 1;
    }

    /* button */
    .login-btn {
      width: 100%; padding: 0.875rem;
      background: linear-gradient(135deg, #6c63ff, #5a52d5);
      color: white; border: none; border-radius: 10px;
      font-size: 1rem; font-weight: 700; cursor: pointer;
      margin-top: 0.5rem; transition: opacity 0.2s, transform 0.1s;
      letter-spacing: 0.02em;
    }
    .login-btn:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
    .login-btn:active:not(:disabled) { transform: translateY(0); }
    .login-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .spinner-wrap { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
    .btn-spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.4);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.7s linear infinite; display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* hint */
    .login-hint {
      display: flex; align-items: center; gap: 0.45rem;
      margin-top: 1.25rem; padding: 0.65rem 0.875rem;
      background: #f1f5f9; border-radius: 10px;
      font-size: 0.78rem; color: #64748b;
    }
    .login-hint strong { color: #475569; }

    @media (max-width: 768px) {
      .brand-panel { display: none; }
      .form-panel  { width: 100%; }
    }
  `]
})
export class LoginComponent {
  username    = '';
  password    = '';
  errorMsg    = '';
  loading     = false;
  showPass    = false;
  shaking     = false;
  userFocused = false;
  passFocused = false;

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn()) this.router.navigate(['/dashboard']);
  }

  onLogin(): void {
    if (!this.username || !this.password) return;
    this.loading  = true;
    this.errorMsg = '';

    setTimeout(() => {
      const ok = this.auth.login(this.username.trim(), this.password);
      if (ok) {
        this.router.navigate(['/dashboard']);
      } else {
        this.loading  = false;
        this.errorMsg = 'Invalid username or password. Please try again.';
        this.shaking  = true;
        setTimeout(() => this.shaking = false, 600);
      }
    }, 700);
  }
}
