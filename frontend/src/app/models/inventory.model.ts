export interface InventoryItem {
  id: number;
  productId: number;
  productName: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  warehouse: string;
  stockStatus: 'InStock' | 'LowStock' | 'OutOfStock';
  unitCost: number;
  lastUpdated: string;
}

export interface AdjustStockDto {
  adjustment: number;
  reason: string;
}

export interface CreateInventoryItemDto {
  productId: number;
  productName: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  warehouse: string;
  unitCost: number;
}

export interface InventoryStats {
  totalItems: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
  totalValue: number;
}
