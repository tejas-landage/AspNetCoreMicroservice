import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product, CreateProductDto } from '../../models/product.model';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Products</h1>
          <p class="subtitle">Manage your product catalog</p>
        </div>
        <button class="btn btn-primary" (click)="showForm = !showForm; resetForm()">
          {{ showForm ? '✕ Cancel' : '+ Add Product' }}
        </button>
      </div>

      <!-- Add/Edit Form -->
      <div class="card form-card" *ngIf="showForm" [class.shake]="shakeForm">
        <h3>{{ editingId ? '✏️ Edit Product' : '➕ New Product' }}</h3>
        <form [formGroup]="productForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="form-grid">

            <div class="form-group">
              <label>Name <span class="req">*</span></label>
              <input type="text" formControlName="name" placeholder="Product name"
                [class.input-error]="submitted && f['name'].invalid" />
              <span class="field-err" *ngIf="submitted && f['name'].errors?.['required']">⚠ Product name is required.</span>
            </div>

            <div class="form-group">
              <label>Category <span class="req">*</span></label>
              <select formControlName="category" [class.input-error]="submitted && f['category'].invalid">
                <option value="">Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Software">Software</option>
                <option value="Furniture">Furniture</option>
                <option value="Sports">Sports</option>
                <option value="Books">Books</option>
              </select>
              <span class="field-err" *ngIf="submitted && f['category'].errors?.['required']">⚠ Please select a category.</span>
            </div>

            <div class="form-group">
              <label>Price ($) <span class="req">*</span></label>
              <input type="number" formControlName="price" placeholder="0.00" step="0.01"
                [class.input-error]="submitted && f['price'].invalid" />
              <span class="field-err" *ngIf="submitted && f['price'].errors?.['required']">⚠ Price is required.</span>
              <span class="field-err" *ngIf="submitted && f['price'].errors?.['min']">⚠ Price must be greater than 0.</span>
            </div>

            <div class="form-group">
              <label>Stock <span class="req">*</span></label>
              <input type="number" formControlName="stock" placeholder="0"
                [class.input-error]="submitted && f['stock'].invalid" />
              <span class="field-err" *ngIf="submitted && f['stock'].errors?.['required']">⚠ Stock quantity is required.</span>
              <span class="field-err" *ngIf="submitted && f['stock'].errors?.['min']">⚠ Stock cannot be negative.</span>
            </div>

            <div class="form-group full-width">
              <label>Description <span class="req">*</span></label>
              <textarea formControlName="description" placeholder="Product description" rows="3"
                [class.input-error]="submitted && f['description'].invalid"></textarea>
              <span class="field-err" *ngIf="submitted && f['description'].errors?.['required']">⚠ Description is required.</span>
            </div>
          </div>

          <div class="form-error-banner" *ngIf="submitted && productForm.invalid">
            ⚠️ Please fix the highlighted fields before submitting.
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="showForm=false; resetForm()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="submitting">
              {{ submitting ? 'Saving...' : (editingId ? 'Update Product' : 'Create Product') }}
            </button>
          </div>
        </form>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal-overlay" *ngIf="deleteTarget" (click)="cancelDelete()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-icon">🗑️</div>
          <h3 class="modal-title">Delete Product?</h3>
          <p class="modal-body">
            Are you sure you want to delete <strong>{{ deleteTarget.name }}</strong>?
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

      <!-- Filter Bar + Product List — hidden when form is open -->
      <ng-container *ngIf="!showForm">

        <div class="filter-bar">
          <input type="text" [(ngModel)]="searchText" placeholder="🔍 Search products..." class="search-input" />
          <select [(ngModel)]="categoryFilter" class="filter-select">
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
            <option value="Software">Software</option>
            <option value="Clothing">Clothing</option>
            <option value="Books">Books</option>
          </select>
        </div>

        <!-- Loading -->
        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading products...</p>
        </div>

        <!-- Products Grid -->
        <div class="products-grid" *ngIf="!loading">
          <div class="product-card" *ngFor="let product of filteredProducts" (click)="startEdit(product)" title="Click to edit">
            <div class="product-header">
              <span class="category-badge">{{ product.category }}</span>
              <div class="product-actions">
                <button class="icon-btn delete" (click)="promptDelete(product); $event.stopPropagation()" title="Delete">🗑️</button>
              </div>
            </div>
            <h3 class="product-name">{{ product.name }}</h3>
            <p class="product-desc">{{ product.description }}</p>
            <div class="product-footer">
              <span class="price">\${{ product.price | number:'1.2-2' }}</span>
              <span class="stock" [class.low-stock]="product.stock < 20">
                {{ product.stock }} in stock
              </span>
            </div>
            <div class="edit-hint">✏️ Click to edit</div>
          </div>

          <div class="empty-state" *ngIf="filteredProducts.length === 0">
            <div class="empty-icon">📦</div>
            <p>No products found</p>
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
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group.full-width { grid-column: 1 / -1; }
    .form-group label { font-size: 0.875rem; font-weight: 600; color: #4a5568; }
    .req { color: #ef4444; font-size: 0.9rem; font-weight: 700; margin-left: 2px; }
    .form-group input, .form-group select, .form-group textarea {
      padding: 0.625rem 0.875rem; border: 1.5px solid #e2e8f0; border-radius: 8px;
      font-size: 0.9rem; transition: border-color 0.2s; outline: none;
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #6c63ff; }
    .input-error { border-color: #ef4444 !important; background: #fff5f5; }
    .input-error:focus { box-shadow: 0 0 0 3px rgba(239,68,68,0.15); }
    .field-err { font-size: 0.78rem; color: #ef4444; font-weight: 500; margin-top: 2px; }
    .form-error-banner { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 0.625rem 0.875rem; color: #dc2626; font-size: 0.85rem; font-weight: 500; margin-bottom: 0.875rem; }
    .form-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.75rem; }
    .btn { padding: 0.625rem 1.25rem; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s; }
    .btn-primary { background: #6c63ff; color: white; }
    .btn-primary:hover:not(:disabled) { background: #5a52d5; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary { background: #f1f5f9; color: #475569; }
    .btn-secondary:hover { background: #e2e8f0; }
    @keyframes shake { 0%,100%{transform:translateX(0)} 15%{transform:translateX(-8px)} 30%{transform:translateX(8px)} 45%{transform:translateX(-6px)} 60%{transform:translateX(6px)} 75%{transform:translateX(-3px)} 90%{transform:translateX(3px)} }
    .shake { animation: shake .5s ease; }
    .alert { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-weight: 500; }
    .alert-error { background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; }
    .alert-success { background: #f0fff4; color: #276749; border: 1px solid #9ae6b4; }
    .filter-bar { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
    .search-input { flex: 1; padding: 0.625rem 1rem; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; font-size: 0.9rem; }
    .search-input:focus { border-color: #6c63ff; }
    .filter-select { padding: 0.625rem 1rem; border: 1px solid #e2e8f0; border-radius: 8px; outline: none; }
    .loading-state { text-align: center; padding: 3rem; color: #718096; }
    .spinner { width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: #6c63ff; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
    .product-card { background: white; border-radius: 16px; padding: 1.25rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; position: relative; }
    .product-card:hover { transform: translateY(-3px); box-shadow: 0 6px 24px rgba(108,99,255,0.18); border: 1.5px solid #6c63ff; }
    .edit-hint { position: absolute; bottom: 0.75rem; right: 1rem; font-size: 0.75rem; color: #6c63ff; opacity: 0; transition: opacity 0.2s; font-weight: 600; }
    .product-card:hover .edit-hint { opacity: 1; }
    .product-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
    .category-badge { padding: 0.2rem 0.6rem; background: #ebf4ff; color: #2b6cb0; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
    .product-actions { display: flex; gap: 0.25rem; }
    .icon-btn { background: none; border: none; cursor: pointer; padding: 0.25rem; border-radius: 4px; font-size: 1rem; transition: background 0.2s; }
    .icon-btn:hover { background: #f7fafc; }
    .product-name { font-size: 1rem; font-weight: 700; color: #1a202c; margin: 0 0 0.5rem; }
    .product-desc { font-size: 0.85rem; color: #718096; margin: 0 0 1rem; line-height: 1.5; }
    .product-footer { display: flex; justify-content: space-between; align-items: center; }
    .price { font-size: 1.25rem; font-weight: 700; color: #6c63ff; }
    .stock { font-size: 0.8rem; color: #48bb78; font-weight: 600; }
    .stock.low-stock { color: #e53e3e; }
    .empty-state { grid-column: 1 / -1; text-align: center; padding: 4rem; color: #a0aec0; }
    .empty-icon { font-size: 3rem; margin-bottom: 0.5rem; }
  `]
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  showForm = false;
  submitting = false;
  submitted = false;
  shakeForm = false;
  editingId: number | null = null;
  errorMsg = '';
  successMsg = '';
  searchText = '';
  categoryFilter = '';
  deleteTarget: { id: number; name: string } | null = null;
  productForm: FormGroup;

  get f() { return this.productForm.controls; }

  constructor(private productService: ProductService, private fb: FormBuilder, private loader: LoaderService) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required]
    });
  }

  get filteredProducts(): Product[] {
    return this.products.filter(p => {
      const matchesSearch = !this.searchText ||
        p.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
        p.description.toLowerCase().includes(this.searchText.toLowerCase());
      const matchesCategory = !this.categoryFilter || p.category === this.categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }

  ngOnInit(): void { this.loadProducts(); }

  loadProducts(): void {
    this.loading = true;
    this.loader.show();
    this.productService.getAll().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
        this.loader.hide();
      },
      error: () => {
        this.errorMsg = 'Failed to load products. Make sure the services are running.';
        this.loading = false;
        this.loader.hide();
      }
    });
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.productForm.invalid) {
      this.shakeForm = true;
      setTimeout(() => this.shakeForm = false, 600);
      return;
    }
    this.submitting = true;
    this.errorMsg = '';
    this.successMsg = '';

    const dto: CreateProductDto = this.productForm.value;
    const request = this.editingId
      ? this.productService.update(this.editingId, dto)
      : this.productService.create(dto);

    request.subscribe({
      next: () => {
        this.successMsg = this.editingId ? 'Product updated!' : 'Product created!';
        this.submitting = false;
        this.showForm = false;
        this.resetForm();
        this.loadProducts();
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: () => {
        this.errorMsg = 'Failed to save product.';
        this.submitting = false;
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  startEdit(product: Product): void {
    this.editingId = product.id;
    this.submitted = false;
    this.productForm.patchValue(product);
    this.showForm = true;
  }

  promptDelete(product: Product): void {
    this.deleteTarget = { id: product.id, name: product.name };
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    const id = this.deleteTarget.id;
    this.deleteTarget = null;
    this.productService.delete(id).subscribe({
      next: () => {
        this.successMsg = 'Product deleted!';
        this.products = this.products.filter(p => p.id !== id);
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: () => {
        this.errorMsg = 'Failed to delete product.';
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.submitted = false;
    this.productForm.reset({ price: 0, stock: 0 });
  }
}
