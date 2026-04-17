import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <span class="brand-icon">⚡</span>
        <span class="brand-text">MicroStore</span>
      </div>

      <!-- Nav links (desktop / hamburger on mobile) -->
      <ul class="navbar-links" [class.open]="menuOpen">
        <li><a routerLink="/dashboard"  routerLinkActive="active" (click)="menuOpen=false">Dashboard</a></li>
        <li><a routerLink="/products"   routerLinkActive="active" (click)="menuOpen=false">Products</a></li>
        <li><a routerLink="/orders"     routerLinkActive="active" (click)="menuOpen=false">Orders</a></li>
        <li><a routerLink="/customers"  routerLinkActive="active" (click)="menuOpen=false">Customers</a></li>
        <li><a routerLink="/inventory"  routerLinkActive="active" (click)="menuOpen=false">Inventory</a></li>
      </ul>

      <div class="navbar-user">
        <div class="user-avatar">{{ initial }}</div>
        <span class="user-name">{{ username }}</span>
        <button class="logout-btn" (click)="logout()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>

        <!-- Hamburger button — mobile only -->
        <button class="hamburger" (click)="menuOpen = !menuOpen" [class.is-open]="menuOpen" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>

    <!-- Mobile backdrop -->
    <div class="nav-backdrop" *ngIf="menuOpen" (click)="menuOpen=false"></div>
  `,
  styles: [`
    /* ─── Navbar base ─── */
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      padding: 0 2rem;
      height: 64px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.35);
      position: sticky;
      top: 0;
      z-index: 1000;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }

    .navbar-brand {
      display: flex; align-items: center; gap: 0.5rem;
      font-size: 1.4rem; font-weight: 700; color: #fff;
      text-decoration: none; min-width: 140px; flex-shrink: 0;
    }
    .brand-icon { font-size: 1.6rem; }
    .brand-text {
      background: linear-gradient(90deg, #6c63ff, #3ecf8e);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }

    .navbar-links {
      display: flex; list-style: none; gap: 0.5rem; margin: 0; padding: 0;
    }
    .navbar-links a {
      color: #a0aec0; text-decoration: none;
      padding: 0.5rem 1rem; border-radius: 8px;
      font-weight: 500; font-size: 0.95rem; transition: all 0.2s; white-space: nowrap;
    }
    .navbar-links a:hover  { color: #fff; background: rgba(255,255,255,0.1); }
    .navbar-links a.active { color: #fff; background: rgba(108,99,255,0.35); }

    .navbar-user {
      display: flex; align-items: center; gap: 0.75rem;
      min-width: 140px; justify-content: flex-end;
    }
    .user-avatar {
      width: 34px; height: 34px;
      background: linear-gradient(135deg, #6c63ff, #3ecf8e);
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      font-weight: 700; color: white; font-size: 0.9rem; flex-shrink: 0;
    }
    .user-name { color: #e2e8f0; font-size: 0.875rem; font-weight: 600; }
    .logout-btn {
      display: flex; align-items: center; gap: 0.3rem;
      background: rgba(229,62,62,0.15); border: 1px solid rgba(229,62,62,0.35);
      color: #fc8181; padding: 0.35rem 0.875rem; border-radius: 8px;
      cursor: pointer; font-size: 0.825rem; font-weight: 600; transition: all 0.2s;
    }
    .logout-btn:hover { background: rgba(229,62,62,0.3); color: #fff; }

    /* Hamburger — hidden on desktop */
    .hamburger {
      display: none; flex-direction: column; justify-content: center;
      gap: 5px; background: none; border: none; cursor: pointer; padding: 6px;
    }
    .hamburger span {
      display: block; width: 22px; height: 2px;
      background: #a0aec0; border-radius: 2px; transition: all 0.3s;
    }
    .hamburger.is-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .hamburger.is-open span:nth-child(2) { opacity: 0; width: 0; }
    .hamburger.is-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

    /* Mobile backdrop */
    .nav-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 998;
    }

    /* ─── Tablet (≤ 900px): hide username label ─── */
    @media (max-width: 900px) {
      .navbar { padding: 0 1.25rem; }
      .user-name { display: none; }
      .navbar-links a { padding: 0.5rem 0.7rem; font-size: 0.875rem; }
    }

    /* ─── Mobile (≤ 700px): hamburger menu ─── */
    @media (max-width: 700px) {
      .navbar { padding: 0 1rem; height: 60px; }
      .hamburger { display: flex; }

      /* Hide inline links; show as dropdown when .open */
      .navbar-links {
        display: none;
        flex-direction: column;
        position: fixed;
        top: 60px; left: 0; right: 0;
        background: #16213e;
        z-index: 999;
        padding: 0.5rem 0;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        gap: 0;
      }
      .navbar-links.open { display: flex; }
      .navbar-links li { width: 100%; }
      .navbar-links a {
        display: block; padding: 0.85rem 1.5rem;
        border-radius: 0; font-size: 1rem;
        border-bottom: 1px solid rgba(255,255,255,0.07);
      }
    }

    /* ─── Very small (≤ 400px): tighten logout ─── */
    @media (max-width: 400px) {
      .logout-btn span { display: none; }
    }
  `]
})
export class NavComponent {
  username = '';
  initial  = '';
  menuOpen = false;

  constructor(private auth: AuthService) {
    this.username = this.auth.getUsername();
    this.initial  = this.username.charAt(0).toUpperCase();
  }

  logout(): void { this.auth.logout(); }
}
