import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { Order, CreateOrderDto } from '../../models/order.model';
import { Product } from '../../models/product.model';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Orders</h1>
          <p class="subtitle">Manage customer orders</p>
        </div>
        <button class="btn btn-primary" (click)="showForm = !showForm; resetForm(); editingOrderId = null">
          {{ showForm ? '✕ Cancel' : '+ New Order' }}
        </button>
      </div>

      <!-- New / Edit Order Form -->
      <div class="card form-card" *ngIf="showForm" [class.shake]="shakeForm">
        <h3>{{ editingOrderId ? '✏️ Edit Order #' + editingOrderId : '➕ Create New Order' }}</h3>
        <form [formGroup]="orderForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="form-grid">

            <div class="form-group">
              <label>Customer Name <span class="req">*</span></label>
              <input type="text" formControlName="customerName" placeholder="Full name"
                [class.input-error]="submitted && f['customerName'].invalid" />
              <span class="field-err" *ngIf="submitted && f['customerName'].errors?.['required']">⚠ Customer name is required.</span>
            </div>

            <div class="form-group">
              <label>Customer Email <span class="req">*</span></label>
              <input type="email" formControlName="customerEmail" placeholder="email@example.com"
                [class.input-error]="submitted && f['customerEmail'].invalid" />
              <span class="field-err" *ngIf="submitted && f['customerEmail'].errors?.['required']">⚠ Customer email is required.</span>
              <span class="field-err" *ngIf="submitted && f['customerEmail'].errors?.['email']">⚠ Please enter a valid email address.</span>
            </div>

          </div>

          <div class="items-section">
            <div class="items-header">
              <label>Order Items <span class="req">*</span></label>
              <button type="button" class="btn-add-item" (click)="addItem()">+ Add Item</button>
            </div>
            <div formArrayName="items">
              <div *ngFor="let item of items.controls; let i = index" [formGroupName]="i" class="order-item-row">
                <select formControlName="productId" (change)="onProductChange(i)" class="item-select"
                  [class.input-error]="submitted && item.get('productId')?.invalid">
                  <option value="">Select product</option>
                  <option *ngFor="let p of availableProducts" [value]="p.id">{{ p.name }} — \${{ p.price }}</option>
                </select>
                <input type="number" formControlName="quantity" placeholder="Qty" min="1" class="item-qty"
                  [class.input-error]="submitted && item.get('quantity')?.invalid" />
                <span class="item-total" *ngIf="getItemTotal(i) > 0">\${{ getItemTotal(i) | number:'1.2-2' }}</span>
                <button type="button" class="btn-remove" (click)="removeItem(i)">✕</button>
              </div>
            </div>
            <div class="order-total" *ngIf="orderTotal > 0">
              <strong>Total: \${{ orderTotal | number:'1.2-2' }}</strong>
            </div>
            <div class="field-err items-err" *ngIf="itemsError">
              ⚠ Please add at least one item before placing the order.
            </div>
          </div>

          <div class="form-error-banner" *ngIf="submitted && (orderForm.invalid || itemsError)">
            ⚠️ Please fix the highlighted fields before submitting.
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="showForm=false; resetForm(); editingOrderId=null">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="submitting">
              {{ submitting ? (editingOrderId ? 'Saving...' : 'Placing...') : (editingOrderId ? 'Save Changes' : 'Place Order') }}
            </button>
          </div>
        </form>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal-overlay" *ngIf="deleteTarget !== null" (click)="cancelDelete()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-icon">🗑️</div>
          <h3 class="modal-title">Delete Order?</h3>
          <p class="modal-body">
            Are you sure you want to delete <strong>Order #{{ deleteTarget }}</strong>?
            <br>This action cannot be undone.
          </p>
          <div class="modal-actions">
            <button class="btn btn-cancel" (click)="cancelDelete()">Cancel</button>
            <button class="btn btn-danger" (click)="confirmDelete()">Yes, Delete</button>
          </div>
        </div>
      </div>

      <!-- Toast Notifications -->
      <div class="toast toast-error" *ngIf="errorMsg">
        <span class="toast-icon">✕</span>{{ errorMsg }}
      </div>
      <div class="toast toast-success" *ngIf="successMsg">
        <span class="toast-icon">✓</span>{{ successMsg }}
      </div>

      <!-- Loading + Orders List — hidden when form is open -->
      <ng-container *ngIf="!showForm">

        <!-- Status Filter Bar -->
        <div class="filter-bar">
          <button class="filter-chip" [class.active]="statusFilter === ''"         (click)="setFilter('')">All</button>
          <button class="filter-chip" [class.active]="statusFilter === 'Pending'"  (click)="setFilter('Pending')">⏳ Pending</button>
          <button class="filter-chip" [class.active]="statusFilter === 'Processing'" (click)="setFilter('Processing')">🔄 Processing</button>
          <button class="filter-chip" [class.active]="statusFilter === 'Shipped'"  (click)="setFilter('Shipped')">🚚 Shipped</button>
          <button class="filter-chip" [class.active]="statusFilter === 'Delivered'" (click)="setFilter('Delivered')">✅ Delivered</button>
          <button class="filter-chip" [class.active]="statusFilter === 'Cancelled'" (click)="setFilter('Cancelled')">❌ Cancelled</button>
          <span class="filter-count" *ngIf="filteredOrders.length !== orders.length">
            Showing {{ filteredOrders.length }} of {{ orders.length }}
          </span>
        </div>

        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading orders...</p>
        </div>

        <!-- Orders List -->
        <div class="orders-list" *ngIf="!loading">
          <div class="order-card" *ngFor="let order of filteredOrders" (click)="startEdit(order)" title="Click to edit">
          <div class="order-header">
            <div class="order-id">
              <span class="label">Order #{{ order.id }}</span>
              <span class="status-badge" [class]="'status-' + order.status.toLowerCase()">{{ order.status }}</span>
            </div>
            <div class="order-meta">
              <span>{{ order.createdAt | date:'mediumDate' }}</span>
              <span class="card-edit-hint">✏️ Click to edit</span>
            </div>
          </div>

          <div class="order-body">
            <div class="customer-info">
              <div class="info-item"><span class="info-label">Customer</span> {{ order.customerName }}</div>
              <div class="info-item"><span class="info-label">Email</span> {{ order.customerEmail }}</div>
            </div>

            <div class="order-items">
              <div class="item-row" *ngFor="let item of order.items">
                <span>{{ item.productName }}</span>
                <span class="item-detail">× {{ item.quantity }} @ \${{ item.unitPrice | number:'1.2-2' }}</span>
                <span class="item-subtotal">\${{ (item.quantity * item.unitPrice) | number:'1.2-2' }}</span>
              </div>
            </div>

            <div class="order-footer">
              <div class="order-total-amount">Total: <strong>\${{ order.totalAmount | number:'1.2-2' }}</strong></div>
              <div class="status-actions">
                <select (change)="updateStatus(order, $any($event.target).value)" [value]="order.status" class="status-select" (click)="$event.stopPropagation()">
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <button class="btn-delete" (click)="promptDelete(order.id); $event.stopPropagation()">🗑️ Delete</button>
              </div>
            </div>
          </div>
        </div>

          <div class="empty-state" *ngIf="filteredOrders.length === 0">
            <div class="empty-icon">🛒</div>
            <p *ngIf="statusFilter">No <strong>{{ statusFilter }}</strong> orders found.</p>
            <p *ngIf="!statusFilter">No orders yet. Create your first order!</p>
          </div>
        </div>

      </ng-container>
    </div>
  `,
  styles: [`
    .toast { position: fixed; top: 1.25rem; right: 1.25rem; z-index: 9999; display: flex; align-items: center; gap: 0.625rem; padding: 0.875rem 1.25rem; border-radius: 10px; font-weight: 600; font-size: 0.9rem; box-shadow: 0 8px 24px rgba(0,0,0,0.15); min-width: 260px; max-width: 420px; animation: slideIn 0.3s ease; }
    .toast-success { background: #f0fff4; color: #276749; border: 1px solid #9ae6b4; }
    .toast-error { background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; }
    .toast-icon { font-size: 1rem; font-weight: 700; flex-shrink: 0; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: currentColor; color: white; }
    .toast-success .toast-icon { background: #38a169; }
    .toast-error .toast-icon { background: #e53e3e; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 10000; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.2s ease; }
    .modal { background: white; border-radius: 20px; padding: 2rem 2.25rem; max-width: 420px; width: 90%; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.25); animation: scaleIn 0.2s ease; }
    .modal-icon { font-size: 3rem; margin-bottom: 0.75rem; }
    .modal-title { font-size: 1.375rem; font-weight: 700; color: #1a202c; margin: 0 0 0.625rem; }
    .modal-body { color: #718096; font-size: 0.9rem; line-height: 1.6; margin: 0 0 1.5rem; }
    .modal-body strong { color: #1a202c; }
    .modal-actions { display: flex; gap: 0.75rem; justify-content: center; }
    .btn-cancel { background: #edf2f7; color: #4a5568; padding: 0.625rem 1.5rem; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; transition: background 0.2s; }
    .btn-cancel:hover { background: #e2e8f0; }
    .btn-danger { background: #e53e3e; color: white; padding: 0.625rem 1.5rem; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; transition: background 0.2s; }
    .btn-danger:hover { background: #c53030; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes scaleIn { from { transform: scale(0.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    .page { padding: 2rem; max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1a202c; margin: 0; }
    .subtitle { color: #718096; margin-top: 0.25rem; }
    .card { background: white; border-radius: 16px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); margin-bottom: 1.5rem; }
    .form-card h3 { margin: 0 0 1.5rem; color: #1a202c; }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.875rem; font-weight: 600; color: #4a5568; }
    .req { color: #ef4444; font-size: 0.9rem; font-weight: 700; margin-left: 2px; }
    .form-group input, .form-group select { padding: 0.625rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 8px; font-size: 0.9rem; outline: none; transition: border-color 0.2s; }
    .form-group input:focus, .form-group select:focus { border-color: #6c63ff; }
    .input-error { border-color: #ef4444 !important; background: #fff5f5; }
    .input-error:focus { box-shadow: 0 0 0 3px rgba(239,68,68,0.15); }
    .field-err { font-size: 0.78rem; color: #ef4444; font-weight: 500; margin-top: 2px; display: block; }
    .items-err { margin-top: 0.5rem; font-size: 0.85rem; }
    .form-error-banner { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 0.625rem 0.875rem; color: #dc2626; font-size: 0.85rem; font-weight: 500; margin-bottom: 0.875rem; }
    @keyframes shake { 0%,100%{transform:translateX(0)} 15%{transform:translateX(-8px)} 30%{transform:translateX(8px)} 45%{transform:translateX(-6px)} 60%{transform:translateX(6px)} 75%{transform:translateX(-3px)} 90%{transform:translateX(3px)} }
    .shake { animation: shake .5s ease; }
    .filter-bar { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .filter-chip { padding: 0.4rem 0.9rem; border-radius: 20px; border: 1.5px solid #e2e8f0; background: white; color: #718096; font-size: 0.825rem; font-weight: 600; cursor: pointer; transition: all 0.18s; }
    .filter-chip:hover { border-color: #6c63ff; color: #6c63ff; }
    .filter-chip.active { background: #6c63ff; color: white; border-color: #6c63ff; }
    .filter-count { margin-left: auto; font-size: 0.8rem; color: #a0aec0; font-weight: 500; }
    .items-section { margin-bottom: 1.5rem; }
    .items-required-hint { margin-top: 0.625rem; padding: 0.625rem 0.875rem; background: #fff8e1; border: 1px solid #f6c90e; border-radius: 8px; color: #7c5c00; font-size: 0.875rem; font-weight: 600; animation: slideIn 0.25s ease; }
    .items-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
    .items-header label { font-size: 0.875rem; font-weight: 600; color: #4a5568; }
    .btn-add-item { background: #ebf4ff; color: #2b6cb0; border: none; padding: 0.4rem 0.75rem; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .order-item-row { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.5rem; }
    .item-select { flex: 1; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; }
    .item-qty { width: 80px; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; text-align: center; }
    .item-total { font-weight: 700; color: #6c63ff; min-width: 80px; text-align: right; }
    .btn-remove { background: #fff5f5; color: #c53030; border: none; padding: 0.4rem 0.6rem; border-radius: 6px; cursor: pointer; }
    .order-total { text-align: right; font-size: 1.1rem; color: #1a202c; padding-top: 0.75rem; border-top: 1px solid #e2e8f0; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
    .btn { padding: 0.625rem 1.25rem; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s; }
    .btn-primary { background: #6c63ff; color: white; }
    .btn-primary:hover:not(:disabled) { background: #5a52d5; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary { background: #f1f5f9; color: #475569; }
    .btn-secondary:hover { background: #e2e8f0; }
    .alert { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-weight: 500; }
    .alert-error { background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; }
    .alert-success { background: #f0fff4; color: #276749; border: 1px solid #9ae6b4; }
    .loading-state { text-align: center; padding: 3rem; color: #718096; }
    .spinner { width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: #6c63ff; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .orders-list { display: flex; flex-direction: column; gap: 1.25rem; }
    .order-card { background: white; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); overflow: hidden; cursor: pointer; transition: box-shadow 0.2s, transform 0.2s; }
    .order-card:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(108,99,255,0.18); border: 1.5px solid #6c63ff; }
    .order-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: #f7fafc; border-bottom: 1px solid #e2e8f0; }
    .order-id { display: flex; align-items: center; gap: 0.75rem; }
    .label { font-weight: 700; color: #1a202c; }
    .status-badge { padding: 0.2rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .status-pending { background: #fefcbf; color: #744210; }
    .status-processing { background: #bee3f8; color: #2c5282; }
    .status-shipped { background: #c6f6d5; color: #22543d; }
    .status-delivered { background: #9ae6b4; color: #1c4532; }
    .status-cancelled { background: #fed7d7; color: #822727; }
    .order-meta { color: #718096; font-size: 0.875rem; display: flex; align-items: center; gap: 0.75rem; }
    .card-edit-hint { font-size: 0.75rem; color: #6c63ff; font-weight: 600; opacity: 0; transition: opacity 0.2s; }
    .order-card:hover .card-edit-hint { opacity: 1; }
    .order-body { padding: 1.25rem 1.5rem; }
    .customer-info { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; margin-bottom: 1rem; }
    .info-item { font-size: 0.875rem; color: #4a5568; }
    .info-label { font-weight: 600; color: #1a202c; margin-right: 0.5rem; }
    .order-items { background: #f7fafc; border-radius: 8px; padding: 0.75rem; margin-bottom: 1rem; }
    .item-row { display: flex; justify-content: space-between; align-items: center; padding: 0.25rem 0; font-size: 0.875rem; color: #4a5568; }
    .item-detail { color: #718096; }
    .item-subtotal { font-weight: 600; color: #1a202c; }
    .order-footer { display: flex; justify-content: space-between; align-items: center; }
    .order-total-amount { font-size: 1.1rem; color: #1a202c; }
    .status-actions { display: flex; gap: 0.75rem; align-items: center; }
    .status-select { padding: 0.4rem 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; font-size: 0.875rem; }
    .btn-delete { background: #fff5f5; color: #c53030; border: none; padding: 0.4rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.875rem; }
    .empty-state { text-align: center; padding: 4rem; color: #a0aec0; background: white; border-radius: 16px; }
    .empty-icon { font-size: 3rem; margin-bottom: 0.5rem; }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  availableProducts: Product[] = [];
  loading = true;
  showForm = false;
  submitting = false;
  submitted = false;
  shakeForm = false;
  errorMsg = '';
  successMsg = '';
  itemsError = false;
  deleteTarget: number | null = null;
  editingOrderId: number | null = null;
  statusFilter = '';
  orderForm: FormGroup;

  get f() { return this.orderForm.controls; }

  get filteredOrders(): Order[] {
    if (!this.statusFilter) return this.orders;
    return this.orders.filter(o => o.status === this.statusFilter);
  }

  setFilter(status: string): void {
    this.statusFilter = status;
  }

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private fb: FormBuilder,
    private loader: LoaderService,
    private route: ActivatedRoute
  ) {
    this.orderForm = this.fb.group({
      customerName: ['', Validators.required],
      customerEmail: ['', [Validators.required, Validators.email]],
      items: this.fb.array([])
    });
  }

  get items(): FormArray { return this.orderForm.get('items') as FormArray; }

  get orderTotal(): number {
    return this.items.controls.reduce((sum, ctrl) => {
      const product = this.availableProducts.find(p => p.id === +ctrl.get('productId')?.value);
      const qty = ctrl.get('quantity')?.value || 0;
      return sum + (product ? product.price * qty : 0);
    }, 0);
  }

  getItemTotal(index: number): number {
    const ctrl = this.items.at(index);
    const product = this.availableProducts.find(p => p.id === +ctrl.get('productId')?.value);
    const qty = ctrl.get('quantity')?.value || 0;
    return product ? product.price * qty : 0;
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['status']) this.statusFilter = params['status'];
    });
    this.loadOrders();
    this.productService.getAll().subscribe({ next: (p) => this.availableProducts = p });
  }

  loadOrders(): void {
    this.loading = true;
    this.loader.show();
    this.orderService.getAll().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
        this.loader.hide();
      },
      error: () => {
        this.errorMsg = 'Failed to load orders. Make sure the services are running.';
        this.loading = false;
        this.loader.hide();
      }
    });
  }

  startEdit(order: Order): void {
    this.editingOrderId = order.id;
    this.submitted = false;
    this.resetForm();
    this.orderForm.patchValue({
      customerName: order.customerName,
      customerEmail: order.customerEmail
    });
    order.items.forEach(item => {
      this.items.push(this.fb.group({
        productId: [item.productId, Validators.required],
        productName: [item.productName],
        quantity: [item.quantity, [Validators.required, Validators.min(1)]],
        unitPrice: [item.unitPrice]
      }));
    });
    this.showForm = true;
  }

  addItem(): void {
    this.items.push(this.fb.group({
      productId: ['', Validators.required],
      productName: [''],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0]
    }));
  }

  removeItem(index: number): void { this.items.removeAt(index); }

  onProductChange(index: number): void {
    const ctrl = this.items.at(index);
    const product = this.availableProducts.find(p => p.id === +ctrl.get('productId')?.value);
    if (product) {
      ctrl.patchValue({ productName: product.name, unitPrice: product.price });
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.items.length === 0) {
      this.itemsError = true;
      this.shakeForm = true;
      setTimeout(() => { this.shakeForm = false; }, 600);
      return;
    }
    this.itemsError = false;
    if (this.orderForm.invalid) {
      this.shakeForm = true;
      setTimeout(() => { this.shakeForm = false; }, 600);
      return;
    }
    this.submitting = true;
    this.errorMsg = '';

    const dto: CreateOrderDto = this.orderForm.value;
    const request = this.editingOrderId
      ? this.orderService.update(this.editingOrderId, dto)
      : this.orderService.create(dto);

    const isEdit = !!this.editingOrderId;
    request.subscribe({
      next: () => {
        this.successMsg = isEdit ? 'Order updated successfully!' : 'Order placed successfully!';
        this.submitting = false;
        this.showForm = false;
        this.resetForm();
        this.loadOrders();
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: () => {
        this.errorMsg = isEdit ? 'Failed to update order.' : 'Failed to place order.';
        this.submitting = false;
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  updateStatus(order: Order, status: string): void {
    this.orderService.updateStatus(order.id, status).subscribe({
      next: (updated) => {
        order.status = updated.status;
        this.successMsg = `Order #${order.id} status updated to ${status}`;
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: () => {
        this.errorMsg = 'Failed to update status.';
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  promptDelete(id: number): void {
    this.deleteTarget = id;
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (this.deleteTarget === null) return;
    const id = this.deleteTarget;
    this.deleteTarget = null;
    this.orderService.delete(id).subscribe({
      next: () => {
        this.orders = this.orders.filter(o => o.id !== id);
        this.successMsg = 'Order deleted!';
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: () => {
        this.errorMsg = 'Failed to delete order.';
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  resetForm(): void {
    this.submitted = false;
    this.itemsError = false;
    this.orderForm.reset();
    while (this.items.length) this.items.removeAt(0);
  }
}
