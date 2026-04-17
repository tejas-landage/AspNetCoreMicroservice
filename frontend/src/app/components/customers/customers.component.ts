import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { ToastService } from '../../services/toast.service';
import { LoaderService } from '../../services/loader.service';
import { Customer, CreateCustomerDto } from '../../models/customer.model';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Toast -->
    <div class="toast-container">
      <div *ngFor="let t of toastService.toasts" class="toast" [ngClass]="t.type">
        {{ t.message }}
      </div>
    </div>

    <!-- Delete Confirm Modal -->
    <div *ngIf="showDeleteModal" class="modal-overlay" (click)="cancelDelete()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-icon">🗑️</div>
        <h3>Delete Customer</h3>
        <p>Are you sure you want to delete <strong>{{ pendingDeleteName }}</strong>?<br>This action cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn-cancel" (click)="cancelDelete()">Cancel</button>
          <button class="btn-confirm-delete" (click)="confirmDelete()">Yes, Delete</button>
        </div>
      </div>
    </div>

    <div class="page-wrapper">
      <!-- Form Panel -->
      <div *ngIf="showForm" class="form-panel" [class.shake]="shakeForm">
        <h3>{{ editingCustomerId ? '✏️ Edit Customer' : '➕ Add New Customer' }}</h3>
        <form (ngSubmit)="onSubmit()" #f="ngForm" novalidate>
          <div class="form-row">
            <!-- Full Name -->
            <div class="form-group">
              <label>Full Name <span class="required-star">*</span></label>
              <input [(ngModel)]="form.name" name="name" placeholder="e.g. Alice Johnson"
                     [class.input-error]="submitted && !form.name.trim()"
                     required />
              <span class="field-error" *ngIf="submitted && !form.name.trim()">
                ⚠ Full Name is required.
              </span>
            </div>
            <!-- Email -->
            <div class="form-group">
              <label>Email <span class="required-star">*</span></label>
              <input [(ngModel)]="form.email" name="email" type="email" placeholder="alice@email.com"
                     [class.input-error]="submitted && !isValidEmail(form.email)"
                     required />
              <span class="field-error" *ngIf="submitted && !form.email.trim()">
                ⚠ Email is required.
              </span>
              <span class="field-error" *ngIf="submitted && form.email.trim() && !isValidEmail(form.email)">
                ⚠ Please enter a valid email address.
              </span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Phone</label>
              <input [(ngModel)]="form.phone" name="phone" placeholder="+1-555-0100" />
            </div>
            <div class="form-group">
              <label>Status</label>
              <select [(ngModel)]="form.status" name="status">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Address</label>
            <input [(ngModel)]="form.address" name="address" placeholder="123 Main Street" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>City</label>
              <input [(ngModel)]="form.city" name="city" placeholder="New York" />
            </div>
            <div class="form-group">
              <label>Country</label>
              <input [(ngModel)]="form.country" name="country" placeholder="USA" />
            </div>
          </div>

          <!-- Summary error banner -->
          <div class="form-error-banner" *ngIf="submitted && hasErrors()">
            ⚠️ Please fix the highlighted fields before submitting.
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="resetForm()">Cancel</button>
            <button type="submit" class="btn-primary">
              {{ editingCustomerId ? 'Update Customer' : 'Add Customer' }}
            </button>
          </div>
        </form>
      </div>

      <!-- List Panel -->
      <div *ngIf="!showForm">
        <!-- Header -->
        <div class="page-header">
          <div>
            <h2>👥 Customers</h2>
            <p class="subtitle">{{ customers.length }} registered customers</p>
          </div>
          <button class="btn-primary" (click)="startAdd()">➕ Add Customer</button>
        </div>

        <!-- Filter Bar -->
        <div class="filter-bar">
          <button class="filter-pill" [class.active]="statusFilter === ''" (click)="setFilter('')">All</button>
          <button class="filter-pill" [class.active]="statusFilter === 'Active'" (click)="setFilter('Active')">Active</button>
          <button class="filter-pill" [class.active]="statusFilter === 'Inactive'" (click)="setFilter('Inactive')">Inactive</button>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="loading-box">
          <div class="spinner"></div><p>Loading customers…</p>
        </div>

        <!-- Error -->
        <div *ngIf="error" class="error-box">⚠️ {{ error }}</div>

        <!-- Cards -->
        <div *ngIf="!loading && !error" class="cards-grid">
          <div *ngFor="let c of filteredCustomers" class="customer-card" (click)="startEdit(c)">
            <div class="card-top">
              <div class="avatar">{{ initials(c.name) }}</div>
              <div class="card-info">
                <h4>{{ c.name }}</h4>
                <p class="email">{{ c.email }}</p>
                <p class="phone">{{ c.phone }}</p>
              </div>
              <span class="badge" [ngClass]="c.status === 'Active' ? 'badge-active' : 'badge-inactive'">{{ c.status }}</span>
            </div>
            <div class="card-body">
              <div class="location">📍 {{ c.city }}, {{ c.country }}</div>
              <div class="stats-row">
                <span class="stat-item">🛒 {{ c.totalOrders }} orders</span>
                <span class="stat-item">💰 \${{ c.totalSpent | number:'1.2-2' }}</span>
              </div>
              <div class="card-footer">
                <span class="hint">✏️ Click to edit</span>
                <button class="btn-delete" (click)="promptDelete(c, $event)">🗑️ Delete</button>
              </div>
            </div>
          </div>

          <div *ngIf="filteredCustomers.length === 0" class="empty-state">
            <div class="empty-icon">👥</div>
            <p>No {{ statusFilter || '' }} customers found.</p>
            <button class="btn-primary" (click)="startAdd()">Add First Customer</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper { padding: 24px; max-width: 1200px; margin: 0 auto; }

    /* Toast */
    .toast-container { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; }
    .toast { padding: 14px 20px; border-radius: 10px; color: #fff; font-size: 14px; font-weight: 500; box-shadow: 0 4px 20px rgba(0,0,0,.2); animation: slideIn .3s ease; }
    .toast.success { background: #22c55e; }
    .toast.error   { background: #ef4444; }
    @keyframes slideIn { from { opacity:0; transform: translateX(40px); } to { opacity:1; transform: translateX(0); } }

    /* Modal */
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:9000; }
    .modal-box { background:#fff;border-radius:16px;padding:36px;max-width:420px;width:90%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3); }
    .modal-icon { font-size:48px;margin-bottom:12px; }
    .modal-box h3 { font-size:20px;margin:0 0 10px; color:#1e293b; }
    .modal-box p  { color:#64748b;line-height:1.6;margin:0 0 24px; }
    .modal-actions { display:flex;gap:12px;justify-content:center; }
    .btn-cancel { padding:10px 24px;border:2px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;cursor:pointer;font-size:14px; }
    .btn-confirm-delete { padding:10px 24px;border:none;border-radius:8px;background:#ef4444;color:#fff;cursor:pointer;font-size:14px;font-weight:600; }

    /* Page header */
    .page-header { display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px; }
    .page-header h2 { font-size:24px;font-weight:700;color:#1e293b;margin:0; }
    .subtitle { color:#64748b;margin:4px 0 0;font-size:14px; }

    /* Filter */
    .filter-bar { display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap; }
    .filter-pill { padding:8px 18px;border-radius:20px;border:2px solid #e2e8f0;background:#fff;cursor:pointer;font-size:13px;color:#475569;transition:all .2s; }
    .filter-pill.active { background:#6366f1;border-color:#6366f1;color:#fff; }

    /* Cards grid */
    .cards-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px; }
    .customer-card { background:#fff;border-radius:14px;padding:20px;box-shadow:0 2px 12px rgba(0,0,0,.06);cursor:pointer;transition:transform .2s,box-shadow .2s;border:2px solid transparent; }
    .customer-card:hover { transform:translateY(-3px);box-shadow:0 8px 28px rgba(99,102,241,.15);border-color:#6366f1; }

    .card-top { display:flex;align-items:flex-start;gap:14px;margin-bottom:14px; }
    .avatar { width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;flex-shrink:0; }
    .card-info { flex:1;min-width:0; }
    .card-info h4 { margin:0 0 4px;font-size:16px;font-weight:700;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .email { margin:0 0 2px;font-size:12px;color:#6366f1; }
    .phone { margin:0;font-size:12px;color:#94a3b8; }

    .badge { padding:4px 10px;border-radius:20px;font-size:11px;font-weight:600;flex-shrink:0; }
    .badge-active   { background:#dcfce7;color:#16a34a; }
    .badge-inactive { background:#fee2e2;color:#dc2626; }

    .card-body .location { font-size:13px;color:#64748b;margin-bottom:10px; }
    .stats-row { display:flex;gap:16px;margin-bottom:12px; }
    .stat-item { font-size:13px;color:#475569;font-weight:500; }
    .card-footer { display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;padding-top:10px; }
    .hint { font-size:11px;color:#94a3b8;font-style:italic; }
    .btn-delete { padding:6px 12px;border:none;border-radius:6px;background:#fee2e2;color:#dc2626;cursor:pointer;font-size:12px; }

    /* Loading / Error */
    .loading-box { text-align:center;padding:60px;color:#64748b; }
    .spinner { width:40px;height:40px;border:4px solid #e2e8f0;border-top-color:#6366f1;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 16px; }
    @keyframes spin { to { transform:rotate(360deg); } }
    .error-box { background:#fee2e2;color:#dc2626;padding:16px;border-radius:8px;margin:20px 0; }
    .empty-state { grid-column:1/-1;text-align:center;padding:60px;color:#64748b; }
    .empty-icon { font-size:48px;margin-bottom:12px; }

    /* Form */
    .form-panel { background:#fff;border-radius:16px;padding:32px;box-shadow:0 4px 24px rgba(0,0,0,.08); }
    .form-panel h3 { font-size:20px;font-weight:700;color:#1e293b;margin:0 0 24px; }
    .form-row { display:grid;grid-template-columns:1fr 1fr;gap:16px; }
    .form-group { display:flex;flex-direction:column;gap:6px;margin-bottom:16px; }
    .form-group label { font-size:13px;font-weight:600;color:#374151; }
    .required-star { color:#ef4444;font-size:14px;font-weight:700;margin-left:2px; }
    .form-group input, .form-group select { padding:10px 14px;border:2px solid #e5e7eb;border-radius:8px;font-size:14px;transition:border-color .2s;outline:none; }
    .form-group input:focus, .form-group select:focus { border-color:#6366f1; }
    .input-error { border-color:#ef4444 !important;background:#fff5f5; }
    .input-error:focus { border-color:#ef4444 !important;box-shadow:0 0 0 3px rgba(239,68,68,.15); }
    .field-error { font-size:12px;color:#ef4444;font-weight:500;display:flex;align-items:center;gap:4px;margin-top:2px; }
    .form-error-banner { background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:10px 14px;color:#dc2626;font-size:13px;font-weight:500;margin-bottom:14px; }
    .form-actions { display:flex;gap:12px;justify-content:flex-end;margin-top:8px; }

    /* Shake animation for invalid submit */
    @keyframes shake {
      0%,100% { transform:translateX(0); }
      15%     { transform:translateX(-8px); }
      30%     { transform:translateX(8px); }
      45%     { transform:translateX(-6px); }
      60%     { transform:translateX(6px); }
      75%     { transform:translateX(-3px); }
      90%     { transform:translateX(3px); }
    }
    .shake { animation:shake .5s ease; }

    /* Buttons */
    .btn-primary   { padding:10px 22px;background:#6366f1;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600; }
    .btn-secondary { padding:10px 22px;background:#f1f5f9;color:#475569;border:none;border-radius:8px;cursor:pointer;font-size:14px; }
  `]
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  loading = false;
  error = '';
  showForm = false;
  statusFilter = '';
  editingCustomerId: number | null = null;
  submitted = false;
  shakeForm = false;

  form: CreateCustomerDto = this.blankForm();

  showDeleteModal = false;
  pendingDeleteId: number | null = null;
  pendingDeleteName = '';

  constructor(
    private customerService: CustomerService,
    public toastService: ToastService,
    private loader: LoaderService
  ) {}

  ngOnInit() { this.loadCustomers(); }

  loadCustomers() {
    this.loading = true;
    this.error = '';
    this.loader.show();
    this.customerService.getAll().subscribe({
      next: data => { this.customers = data; this.loading = false; this.loader.hide(); },
      error: () => { this.error = 'Could not load customers. Is CustomerService running?'; this.loading = false; this.loader.hide(); }
    });
  }

  get filteredCustomers(): Customer[] {
    if (!this.statusFilter) return this.customers;
    return this.customers.filter(c => c.status === this.statusFilter);
  }

  setFilter(s: string) { this.statusFilter = s; }

  initials(name: string): string {
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  hasErrors(): boolean {
    return !this.form.name.trim() || !this.isValidEmail(this.form.email);
  }

  private triggerShake() {
    this.shakeForm = true;
    setTimeout(() => this.shakeForm = false, 600);
  }

  startAdd() { this.resetForm(); this.showForm = true; }

  startEdit(c: Customer) {
    this.editingCustomerId = c.id;
    this.submitted = false;
    this.form = { name: c.name, email: c.email, phone: c.phone, address: c.address, city: c.city, country: c.country, status: c.status };
    this.showForm = true;
  }

  resetForm() { this.form = this.blankForm(); this.editingCustomerId = null; this.showForm = false; this.submitted = false; }

  onSubmit() {
    this.submitted = true;
    if (this.hasErrors()) { this.triggerShake(); return; }

    if (this.editingCustomerId) {
      this.customerService.update(this.editingCustomerId, this.form).subscribe({
        next: updated => {
          const i = this.customers.findIndex(c => c.id === updated.id);
          if (i >= 0) this.customers[i] = updated;
          this.toastService.show('Customer updated successfully!', 'success');
          this.resetForm();
        },
        error: () => this.toastService.show('Failed to update customer.', 'error')
      });
    } else {
      this.customerService.create(this.form).subscribe({
        next: created => {
          this.customers = [...this.customers, created];
          this.toastService.show('Customer added successfully!', 'success');
          this.resetForm();
        },
        error: err => {
          const msg = err.error?.message || 'Failed to add customer.';
          this.toastService.show(msg, 'error');
        }
      });
    }
  }

  promptDelete(c: Customer, event: Event) {
    event.stopPropagation();
    this.pendingDeleteId = c.id;
    this.pendingDeleteName = c.name;
    this.showDeleteModal = true;
  }

  cancelDelete() { this.showDeleteModal = false; this.pendingDeleteId = null; }

  confirmDelete() {
    if (!this.pendingDeleteId) return;
    this.customerService.delete(this.pendingDeleteId).subscribe({
      next: () => {
        this.customers = this.customers.filter(c => c.id !== this.pendingDeleteId);
        this.toastService.show('Customer deleted.', 'success');
        this.cancelDelete();
      },
      error: () => { this.toastService.show('Failed to delete customer.', 'error'); this.cancelDelete(); }
    });
  }

  private blankForm(): CreateCustomerDto {
    return { name: '', email: '', phone: '', address: '', city: '', country: '', status: 'Active' };
  }
}
