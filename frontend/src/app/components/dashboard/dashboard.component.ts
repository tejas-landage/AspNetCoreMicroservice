import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { CustomerService } from '../../services/customer.service';
import { InventoryService } from '../../services/inventory.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">

      <!-- ── Hero Banner ── -->
      <div class="hero">
        <div class="hero-text">
          <h1>Welcome back, <span class="hero-name">Admin</span> 👋</h1>
          <p>Here's what's happening across your microservices today.</p>
        </div>
        <div class="hero-badge">
          <span class="dot"></span> All services running
        </div>
      </div>

      <!-- ── Stat Cards ── -->
      <div class="stats-grid">

        <a class="stat-card" routerLink="/products" style="--c1:#6c63ff;--c2:#8b5cf6">
          <div class="card-bg"></div>
          <div class="card-icon">📦</div>
          <div class="card-body">
            <div class="card-value">{{ productCount }}</div>
            <div class="card-label">Total Products</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/orders" style="--c1:#10b981;--c2:#059669">
          <div class="card-bg"></div>
          <div class="card-icon">🛒</div>
          <div class="card-body">
            <div class="card-value">{{ orderCount }}</div>
            <div class="card-label">Total Orders</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/orders" style="--c1:#f59e0b;--c2:#d97706">
          <div class="card-bg"></div>
          <div class="card-icon">💰</div>
          <div class="card-body">
            <div class="card-value">{{ totalRevenue | currency:'USD':'symbol':'1.0-0' }}</div>
            <div class="card-label">Total Revenue</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/orders" [queryParams]="{status:'Pending'}" style="--c1:#ef4444;--c2:#dc2626">
          <div class="card-bg"></div>
          <div class="card-icon">⏳</div>
          <div class="card-body">
            <div class="card-value">{{ pendingOrders }}</div>
            <div class="card-label">Pending Orders</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/customers" style="--c1:#8b5cf6;--c2:#7c3aed">
          <div class="card-bg"></div>
          <div class="card-icon">👥</div>
          <div class="card-body">
            <div class="card-value">{{ customerCount }}</div>
            <div class="card-label">Customers</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/inventory" style="--c1:#06b6d4;--c2:#0891b2">
          <div class="card-bg"></div>
          <div class="card-icon">🏭</div>
          <div class="card-body">
            <div class="card-value">{{ lowStockCount }}</div>
            <div class="card-label">Low / Out of Stock</div>
          </div>
          <div class="card-arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>
        </a>

      </div>

      <!-- ── Bottom Row ── -->
      <div class="bottom-grid">

        <!-- Architecture -->
        <div class="panel arch-panel">
          <div class="panel-header">
            <span class="panel-title-icon">🔧</span>
            <h3>Architecture</h3>
          </div>
          <div class="arch-list">
            <div class="arch-row">
              <div class="arch-dot" style="background:#3b82f6"></div>
              <div class="arch-info">
                <span class="arch-name">API Gateway</span>
                <span class="arch-port">Ocelot — Port 5100</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
            <div class="arch-row">
              <div class="arch-dot" style="background:#6c63ff"></div>
              <div class="arch-info">
                <span class="arch-name">Product Service</span>
                <span class="arch-port">ASP.NET Core — Port 5001</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
            <div class="arch-row">
              <div class="arch-dot" style="background:#10b981"></div>
              <div class="arch-info">
                <span class="arch-name">Order Service</span>
                <span class="arch-port">ASP.NET Core — Port 5002</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
            <div class="arch-row">
              <div class="arch-dot" style="background:#8b5cf6"></div>
              <div class="arch-info">
                <span class="arch-name">Customer Service</span>
                <span class="arch-port">ASP.NET Core — Port 5003</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
            <div class="arch-row">
              <div class="arch-dot" style="background:#06b6d4"></div>
              <div class="arch-info">
                <span class="arch-name">Inventory Service</span>
                <span class="arch-port">ASP.NET Core — Port 5004</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
            <div class="arch-row">
              <div class="arch-dot" style="background:#f59e0b"></div>
              <div class="arch-info">
                <span class="arch-name">Angular Frontend</span>
                <span class="arch-port">Angular 21 — Port 4200</span>
              </div>
              <span class="arch-status online">Online</span>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="panel actions-panel">
          <div class="panel-header">
            <span class="panel-title-icon">🚀</span>
            <h3>Quick Actions</h3>
          </div>

          <p class="actions-sub">Navigate to a section</p>
          <div class="nav-actions">
            <a routerLink="/products"  class="nav-act" style="--ac:#6c63ff">
              <span class="nav-act-icon">📦</span>
              <span>Products</span>
            </a>
            <a routerLink="/orders"    class="nav-act" style="--ac:#10b981">
              <span class="nav-act-icon">🛒</span>
              <span>Orders</span>
            </a>
            <a routerLink="/customers" class="nav-act" style="--ac:#8b5cf6">
              <span class="nav-act-icon">👥</span>
              <span>Customers</span>
            </a>
            <a routerLink="/inventory" class="nav-act" style="--ac:#06b6d4">
              <span class="nav-act-icon">🏭</span>
              <span>Inventory</span>
            </a>
          </div>

          <p class="actions-sub" style="margin-top:1rem">Open Swagger / API Docs</p>
          <div class="swagger-actions">
            <a href="http://localhost:5001/swagger" target="_blank" class="sw-btn">
              <span>📦</span> Products API
            </a>
            <a href="http://localhost:5002/swagger" target="_blank" class="sw-btn">
              <span>🛒</span> Orders API
            </a>
            <a href="http://localhost:5003/swagger" target="_blank" class="sw-btn">
              <span>👥</span> Customer API
            </a>
            <a href="http://localhost:5004/swagger" target="_blank" class="sw-btn">
              <span>🏭</span> Inventory API
            </a>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    /* ── Layout ── */
    .dashboard {
      padding: 2rem 2.5rem;
      width: 100%;
      box-sizing: border-box;
      min-height: calc(100vh - 64px);
      background: #f0f4f8;
    }

    /* ── Hero ── */
    .hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      border-radius: 20px;
      padding: 1.75rem 2rem;
      margin-bottom: 1.75rem;
      box-shadow: 0 8px 32px rgba(26,26,46,0.25);
    }
    .hero-text h1 {
      font-size: 1.6rem; font-weight: 700; color: #fff; margin: 0 0 0.35rem;
    }
    .hero-name {
      background: linear-gradient(90deg, #6c63ff, #3ecf8e);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .hero-text p { color: #94a3b8; font-size: 0.9rem; margin: 0; }
    .hero-badge {
      display: flex; align-items: center; gap: 0.5rem;
      background: rgba(16,185,129,0.15);
      border: 1px solid rgba(16,185,129,0.35);
      color: #34d399; padding: 0.5rem 1.1rem;
      border-radius: 30px; font-size: 0.8rem; font-weight: 600;
      white-space: nowrap;
    }
    .dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 3px rgba(52,211,153,.3);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%,100% { box-shadow: 0 0 0 3px rgba(52,211,153,.3); }
      50%      { box-shadow: 0 0 0 6px rgba(52,211,153,.1); }
    }

    /* ── Stat Cards ── */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 1.25rem;
      margin-bottom: 1.75rem;
    }

    .stat-card {
      position: relative; overflow: hidden;
      background: #fff;
      border-radius: 18px;
      padding: 1.4rem 1.25rem;
      display: flex; flex-direction: column; gap: 0.5rem;
      box-shadow: 0 2px 16px rgba(0,0,0,0.07);
      text-decoration: none; cursor: pointer;
      transition: transform 0.22s cubic-bezier(.34,1.56,.64,1), box-shadow 0.22s;
      border-top: 3px solid var(--c1);
    }
    .stat-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 16px 40px rgba(0,0,0,0.13);
    }

    /* Decorative blurred circle in corner */
    .card-bg {
      position: absolute; top: -20px; right: -20px;
      width: 90px; height: 90px; border-radius: 50%;
      background: linear-gradient(135deg, var(--c1), var(--c2));
      opacity: 0.1;
      transition: opacity 0.22s;
    }
    .stat-card:hover .card-bg { opacity: 0.18; }

    .card-icon { font-size: 2rem; line-height: 1; }
    .card-body { flex: 1; }
    .card-value {
      font-size: 1.75rem; font-weight: 800;
      color: #1a202c; line-height: 1.1;
      background: linear-gradient(135deg, var(--c1), var(--c2));
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .card-label { font-size: 0.78rem; color: #94a3b8; font-weight: 500; margin-top: 3px; }

    .card-arrow {
      color: var(--c1); opacity: 0;
      transition: opacity 0.2s, transform 0.2s; align-self: flex-end;
    }
    .stat-card:hover .card-arrow { opacity: 1; transform: translateX(4px); }

    /* ── Bottom panels ── */
    .bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
    }

    .panel {
      background: #fff;
      border-radius: 18px;
      box-shadow: 0 2px 16px rgba(0,0,0,0.07);
      overflow: hidden;
    }

    .panel-header {
      display: flex; align-items: center; gap: 0.6rem;
      padding: 1.1rem 1.5rem;
      background: linear-gradient(135deg, #1a1a2e, #0f3460);
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .panel-title-icon { font-size: 1.1rem; }
    .panel-header h3 { margin: 0; color: #fff; font-size: 0.95rem; font-weight: 600; }

    /* Architecture list */
    .arch-list { padding: 0.75rem 1rem; display: flex; flex-direction: column; }
    .arch-row {
      display: flex; align-items: center; gap: 0.875rem;
      padding: 0.6rem 0.5rem; border-radius: 10px;
      transition: background 0.18s;
    }
    .arch-row:hover { background: #f8fafc; }
    .arch-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .arch-info { flex: 1; display: flex; flex-direction: column; gap: 1px; }
    .arch-name { font-size: 0.875rem; font-weight: 600; color: #1e293b; }
    .arch-port { font-size: 0.75rem; color: #94a3b8; }
    .arch-status {
      font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.6rem;
      border-radius: 20px; flex-shrink: 0;
    }
    .arch-status.online { background: #dcfce7; color: #15803d; }

    /* Quick actions panel */
    .actions-panel .panel-header ~ * { padding: 0 1.25rem; }
    .actions-sub {
      font-size: 0.75rem; font-weight: 600; color: #94a3b8;
      text-transform: uppercase; letter-spacing: 0.06em;
      padding: 1rem 1.25rem 0.4rem; margin: 0;
    }

    .nav-actions {
      display: grid; grid-template-columns: repeat(4,1fr);
      gap: 0.6rem; padding: 0 1.25rem;
    }
    .nav-act {
      display: flex; flex-direction: column; align-items: center; gap: 0.4rem;
      padding: 0.85rem 0.5rem; border-radius: 14px;
      background: color-mix(in srgb, var(--ac) 10%, white);
      border: 1.5px solid color-mix(in srgb, var(--ac) 20%, transparent);
      text-decoration: none; font-size: 0.78rem; font-weight: 600;
      color: var(--ac); transition: all 0.2s; text-align: center;
    }
    .nav-act:hover {
      background: var(--ac); color: #fff;
      transform: translateY(-3px);
      box-shadow: 0 6px 20px color-mix(in srgb, var(--ac) 35%, transparent);
    }
    .nav-act-icon { font-size: 1.5rem; line-height: 1; }

    .swagger-actions {
      display: grid; grid-template-columns: repeat(4,1fr);
      gap: 0.6rem; padding: 0 1.25rem 1.25rem;
    }
    .sw-btn {
      display: flex; flex-direction: column; align-items: center; gap: 0.3rem;
      padding: 0.65rem 0.4rem; border-radius: 12px;
      background: #f8fafc; border: 1.5px solid #e2e8f0;
      text-decoration: none; font-size: 0.72rem; font-weight: 600;
      color: #475569; transition: all 0.2s; text-align: center;
    }
    .sw-btn span { font-size: 1.2rem; }
    .sw-btn:hover {
      background: #1e293b; color: #fff; border-color: #1e293b;
      transform: translateY(-2px); box-shadow: 0 4px 14px rgba(0,0,0,0.15);
    }

    /* ── Responsive ── */
    @media (max-width: 1200px) {
      .stats-grid { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 900px) {
      .dashboard { padding: 1.25rem; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 1rem; }
      .bottom-grid { grid-template-columns: 1fr; }
      .nav-actions, .swagger-actions { grid-template-columns: repeat(4,1fr); }
      .hero { flex-direction: column; align-items: flex-start; gap: 1rem; }
    }
    @media (max-width: 560px) {
      .dashboard { padding: 0.875rem; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
      .hero { padding: 1.25rem; }
      .hero-text h1 { font-size: 1.2rem; }
      .nav-actions { grid-template-columns: repeat(2,1fr); }
      .swagger-actions { grid-template-columns: repeat(2,1fr); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  productCount  = 0;
  orderCount    = 0;
  totalRevenue  = 0;
  pendingOrders = 0;
  customerCount = 0;
  lowStockCount = 0;

  constructor(
    private productService:   ProductService,
    private orderService:     OrderService,
    private customerService:  CustomerService,
    private inventoryService: InventoryService
  ) {}

  ngOnInit(): void {
    this.productService.getAll().subscribe({
      next: p => { this.productCount = p.length; },
      error: () => {}
    });
    this.orderService.getAll().subscribe({
      next: o => {
        this.orderCount    = o.length;
        this.totalRevenue  = o.reduce((s, x) => s + x.totalAmount, 0);
        this.pendingOrders = o.filter(x => x.status === 'Pending').length;
      },
      error: () => {}
    });
    this.customerService.getAll().subscribe({
      next: c => { this.customerCount = c.length; },
      error: () => {}
    });
    this.inventoryService.getAll().subscribe({
      next: i => { this.lowStockCount = i.filter(x => x.stockStatus !== 'InStock').length; },
      error: () => {}
    });
  }
}
