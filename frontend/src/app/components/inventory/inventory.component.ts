import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../services/inventory.service';
import { ToastService } from '../../services/toast.service';
import { LoaderService } from '../../services/loader.service';
import { InventoryItem, AdjustStockDto } from '../../models/inventory.model';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Toast -->
    <div class="toast-container">
      <div *ngFor="let t of toastService.toasts" class="toast" [ngClass]="t.type">{{ t.message }}</div>
    </div>

    <!-- Adjust Stock Modal -->
    <div *ngIf="adjustingItem" class="modal-overlay" (click)="closeAdjust()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <h3>📦 Adjust Stock</h3>
        <p class="adjust-product">{{ adjustingItem.productName }}</p>
        <p class="current-stock">Current Stock: <strong>{{ adjustingItem.currentStock }}</strong> units</p>
        <div class="adjust-form">
          <div class="form-group">
            <label>Adjustment (+ restock / - deduct)</label>
            <input type="number" [(ngModel)]="adjustDto.adjustment" placeholder="e.g. 50 or -10" />
          </div>
          <div class="form-group">
            <label>Reason</label>
            <select [(ngModel)]="adjustDto.reason">
              <option value="Restock">Restock</option>
              <option value="Sale">Sale</option>
              <option value="Return">Return</option>
              <option value="Damage">Damage / Write-off</option>
              <option value="Audit">Audit Correction</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" (click)="closeAdjust()">Cancel</button>
          <button class="btn-primary" (click)="submitAdjust()">Apply</button>
        </div>
      </div>
    </div>

    <div class="page-wrapper">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2>🏭 Inventory</h2>
          <p class="subtitle">{{ items.length }} products tracked across warehouses</p>
        </div>
        <div class="header-actions">
          <div class="alert-badge" *ngIf="lowStockCount > 0">
            ⚠️ {{ lowStockCount }} low / out of stock
          </div>
        </div>
      </div>

      <!-- Stats Bar -->
      <div class="stats-strip" *ngIf="!loading && !error">
        <div class="strip-card instock">
          <span class="strip-num">{{ inStockCount }}</span>
          <span class="strip-label">In Stock</span>
        </div>
        <div class="strip-card lowstock">
          <span class="strip-num">{{ lowStockOnlyCount }}</span>
          <span class="strip-label">Low Stock</span>
        </div>
        <div class="strip-card outstock">
          <span class="strip-num">{{ outOfStockCount }}</span>
          <span class="strip-label">Out of Stock</span>
        </div>
        <div class="strip-card value">
          <span class="strip-num">\${{ totalValue | number:'1.0-0' }}</span>
          <span class="strip-label">Total Value</span>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="filter-bar">
        <button class="filter-pill" [class.active]="statusFilter === ''" (click)="setFilter('')">All</button>
        <button class="filter-pill instock-pill" [class.active]="statusFilter === 'InStock'"    (click)="setFilter('InStock')">In Stock</button>
        <button class="filter-pill low-pill"     [class.active]="statusFilter === 'LowStock'"   (click)="setFilter('LowStock')">Low Stock</button>
        <button class="filter-pill out-pill"     [class.active]="statusFilter === 'OutOfStock'" (click)="setFilter('OutOfStock')">Out of Stock</button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="loading-box">
        <div class="spinner"></div><p>Loading inventory…</p>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="error-box">⚠️ {{ error }}</div>

      <!-- Cards -->
      <div *ngIf="!loading && !error" class="cards-grid">
        <div *ngFor="let item of filteredItems" class="inv-card" [ngClass]="item.stockStatus">
          <div class="card-header-row">
            <div class="cat-badge">{{ item.category }}</div>
            <span class="status-badge" [ngClass]="statusClass(item.stockStatus)">{{ statusLabel(item.stockStatus) }}</span>
          </div>
          <h4>{{ item.productName }}</h4>
          <p class="warehouse">🏭 {{ item.warehouse }}</p>

          <div class="stock-bar-wrap">
            <div class="stock-bar">
              <div class="stock-fill" [ngClass]="statusClass(item.stockStatus)"
                [style.width.%]="stockPercent(item)"></div>
            </div>
            <span class="stock-label">{{ item.currentStock }} / {{ item.maxStock }}</span>
          </div>

          <div class="card-meta">
            <span>Min: {{ item.minStock }}</span>
            <span>Cost: \${{ item.unitCost | number:'1.2-2' }}</span>
            <span>Updated: {{ item.lastUpdated | date:'MM/dd' }}</span>
          </div>

          <button class="btn-adjust" (click)="openAdjust(item)">⚖️ Adjust Stock</button>
        </div>

        <div *ngIf="filteredItems.length === 0" class="empty-state">
          <div class="empty-icon">📦</div>
          <p>No {{ statusFilter || '' }} items found.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper { padding: 24px; max-width: 1200px; margin: 0 auto; }

    /* Toast */
    .toast-container { position:fixed;top:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px; }
    .toast { padding:14px 20px;border-radius:10px;color:#fff;font-size:14px;font-weight:500;box-shadow:0 4px 20px rgba(0,0,0,.2);animation:slideIn .3s ease; }
    .toast.success { background:#22c55e; }
    .toast.error   { background:#ef4444; }
    @keyframes slideIn { from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }

    /* Modal */
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:9000; }
    .modal-box { background:#fff;border-radius:16px;padding:32px;max-width:440px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,.3); }
    .modal-box h3 { margin:0 0 6px;font-size:20px;color:#1e293b; }
    .adjust-product { font-size:15px;font-weight:600;color:#6366f1;margin:0 0 6px; }
    .current-stock { font-size:14px;color:#64748b;margin:0 0 20px; }
    .adjust-form .form-group { margin-bottom:16px; }
    .adjust-form label { display:block;font-size:13px;font-weight:600;color:#374151;margin-bottom:6px; }
    .adjust-form input, .adjust-form select { width:100%;padding:10px 14px;border:2px solid #e5e7eb;border-radius:8px;font-size:14px;box-sizing:border-box; }
    .modal-actions { display:flex;gap:12px;justify-content:flex-end;margin-top:8px; }
    .btn-cancel { padding:10px 20px;border:2px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;cursor:pointer; }

    /* Page header */
    .page-header { display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px; }
    .page-header h2 { font-size:24px;font-weight:700;color:#1e293b;margin:0; }
    .subtitle { color:#64748b;font-size:14px;margin:4px 0 0; }
    .header-actions { display:flex;align-items:center;gap:12px; }
    .alert-badge { background:#fef3c7;color:#d97706;border:1px solid #fde68a;padding:8px 14px;border-radius:20px;font-size:13px;font-weight:600; }

    /* Stats strip */
    .stats-strip { display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px; }
    .strip-card { background:#fff;border-radius:12px;padding:16px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.06); }
    .strip-num { display:block;font-size:24px;font-weight:800;margin-bottom:4px; }
    .strip-label { font-size:12px;color:#64748b; }
    .strip-card.instock .strip-num  { color:#16a34a; }
    .strip-card.lowstock .strip-num { color:#d97706; }
    .strip-card.outstock .strip-num { color:#dc2626; }
    .strip-card.value .strip-num    { color:#6366f1; }

    /* Filter */
    .filter-bar { display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap; }
    .filter-pill { padding:8px 18px;border-radius:20px;border:2px solid #e2e8f0;background:#fff;cursor:pointer;font-size:13px;color:#475569;transition:all .2s; }
    .filter-pill.active { border-color:#6366f1;color:#6366f1; background:#eef2ff; }
    .filter-pill.instock-pill.active { border-color:#16a34a;color:#16a34a;background:#dcfce7; }
    .filter-pill.low-pill.active     { border-color:#d97706;color:#d97706;background:#fef9c3; }
    .filter-pill.out-pill.active     { border-color:#dc2626;color:#dc2626;background:#fee2e2; }

    /* Cards */
    .cards-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px; }
    .inv-card { background:#fff;border-radius:14px;padding:20px;box-shadow:0 2px 12px rgba(0,0,0,.06);transition:transform .2s,box-shadow .2s;border-left:4px solid #e2e8f0; }
    .inv-card.InStock    { border-left-color:#22c55e; }
    .inv-card.LowStock   { border-left-color:#f59e0b; }
    .inv-card.OutOfStock { border-left-color:#ef4444; }
    .inv-card:hover { transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.1); }

    .card-header-row { display:flex;justify-content:space-between;align-items:center;margin-bottom:10px; }
    .cat-badge { font-size:11px;padding:3px 10px;border-radius:20px;background:#f1f5f9;color:#475569;font-weight:600; }
    .status-badge { font-size:11px;padding:3px 10px;border-radius:20px;font-weight:600; }
    .badge-instock  { background:#dcfce7;color:#16a34a; }
    .badge-lowstock { background:#fef3c7;color:#d97706; }
    .badge-outstock { background:#fee2e2;color:#dc2626; }

    .inv-card h4 { font-size:15px;font-weight:700;color:#1e293b;margin:0 0 6px;line-height:1.4; }
    .warehouse { font-size:12px;color:#94a3b8;margin:0 0 14px; }

    .stock-bar-wrap { margin-bottom:10px; }
    .stock-bar { height:8px;border-radius:4px;background:#f1f5f9;overflow:hidden;margin-bottom:4px; }
    .stock-fill { height:100%;border-radius:4px;transition:width .5s; }
    .stock-fill.badge-instock  { background:#22c55e; }
    .stock-fill.badge-lowstock { background:#f59e0b; }
    .stock-fill.badge-outstock { background:#ef4444; }
    .stock-label { font-size:12px;color:#64748b; }

    .card-meta { display:flex;gap:12px;font-size:11px;color:#94a3b8;margin-bottom:14px;flex-wrap:wrap; }
    .btn-adjust { width:100%;padding:9px;border:none;border-radius:8px;background:#eef2ff;color:#6366f1;cursor:pointer;font-size:13px;font-weight:600; }
    .btn-adjust:hover { background:#6366f1;color:#fff; }

    /* Loading / Error / Empty */
    .loading-box { text-align:center;padding:60px;color:#64748b; }
    .spinner { width:40px;height:40px;border:4px solid #e2e8f0;border-top-color:#6366f1;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 16px; }
    @keyframes spin { to { transform:rotate(360deg); } }
    .error-box { background:#fee2e2;color:#dc2626;padding:16px;border-radius:8px; }
    .empty-state { grid-column:1/-1;text-align:center;padding:60px;color:#64748b; }
    .empty-icon { font-size:48px;margin-bottom:12px; }

    .btn-primary { padding:10px 22px;background:#6366f1;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600; }

    @media(max-width:640px) { .stats-strip { grid-template-columns:1fr 1fr; } }
  `]
})
export class InventoryComponent implements OnInit {
  items: InventoryItem[] = [];
  loading = false;
  error = '';
  statusFilter = '';

  adjustingItem: InventoryItem | null = null;
  adjustDto: AdjustStockDto = { adjustment: 0, reason: 'Restock' };

  constructor(
    private inventoryService: InventoryService,
    public toastService: ToastService,
    private loader: LoaderService
  ) {}

  ngOnInit() { this.loadItems(); }

  loadItems() {
    this.loading = true;
    this.error = '';
    this.loader.show();
    this.inventoryService.getAll().subscribe({
      next: data => { this.items = data; this.loading = false; this.loader.hide(); },
      error: () => { this.error = 'Could not load inventory. Is InventoryService running?'; this.loading = false; this.loader.hide(); }
    });
  }

  get filteredItems(): InventoryItem[] {
    if (!this.statusFilter) return this.items;
    return this.items.filter(i => i.stockStatus === this.statusFilter);
  }

  get inStockCount()       { return this.items.filter(i => i.stockStatus === 'InStock').length; }
  get lowStockOnlyCount()  { return this.items.filter(i => i.stockStatus === 'LowStock').length; }
  get outOfStockCount()    { return this.items.filter(i => i.stockStatus === 'OutOfStock').length; }
  get lowStockCount()      { return this.lowStockOnlyCount + this.outOfStockCount; }
  get totalValue()         { return this.items.reduce((s, i) => s + i.currentStock * i.unitCost, 0); }

  setFilter(s: string) { this.statusFilter = s; }

  stockPercent(item: InventoryItem): number {
    if (item.maxStock === 0) return 0;
    return Math.min(100, (item.currentStock / item.maxStock) * 100);
  }

  statusClass(s: string): string {
    return s === 'InStock' ? 'badge-instock' : s === 'LowStock' ? 'badge-lowstock' : 'badge-outstock';
  }

  statusLabel(s: string): string {
    return s === 'InStock' ? '✅ In Stock' : s === 'LowStock' ? '⚠️ Low Stock' : '❌ Out of Stock';
  }

  openAdjust(item: InventoryItem) {
    this.adjustingItem = item;
    this.adjustDto = { adjustment: 0, reason: 'Restock' };
  }

  closeAdjust() { this.adjustingItem = null; }

  submitAdjust() {
    if (!this.adjustingItem || this.adjustDto.adjustment === 0) return;
    this.inventoryService.adjustStock(this.adjustingItem.id, this.adjustDto).subscribe({
      next: updated => {
        const i = this.items.findIndex(x => x.id === updated.id);
        if (i >= 0) this.items[i] = updated;
        this.toastService.show(
          `Stock adjusted: ${updated.productName} is now ${updated.currentStock} units (${updated.stockStatus})`,
          'success'
        );
        this.closeAdjust();
      },
      error: () => { this.toastService.show('Failed to adjust stock.', 'error'); this.closeAdjust(); }
    });
  }
}
