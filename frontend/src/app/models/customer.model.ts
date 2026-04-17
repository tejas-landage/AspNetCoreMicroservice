export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  status: 'Active' | 'Inactive';
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export interface CreateCustomerDto {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  status: string;
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  totalRevenue: number;
}
