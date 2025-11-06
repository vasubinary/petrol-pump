// Core Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'operator' | 'manager';
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pump {
  id: string;
  number: number;
  fuelType: 'petrol' | 'diesel' | 'cng';
  status: 'active' | 'inactive' | 'maintenance';
  fuelLevel: number;
  location: string;
  lastMaintenance?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  loyaltyPoints: number;
  totalTransactions: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  customerId: string;
  pumpId: string;
  fuelType: string;
  quantity: number;
  price: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'upi';
  status: 'completed' | 'pending' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalRevenue: number;
  totalTransactions: number;
  activePumps: number;
  totalCustomers: number;
  todayRevenue: number;
  todayTransactions: number;
  averageTransactionValue: number;
  fuelLevels: PumpStatus[];
}

export interface PumpStatus {
  pump: number;
  level: number;
  status: 'Good' | 'Low' | 'Critical';
  // name?: string;
  // fuelType?: string;
  // fuelTypes?: string[];
  // location?: string;
  // supervisor?: string;
}

export interface NavigationItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  description: string;
  badge?: number;
}

export interface QuickAction {
  name: string;
  icon: string;
  color: string;
  href?: string;
  onClick?: () => void;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  vehicleNumber: string;
}

export interface PumpForm {
  number: number;
  fuelType: 'petrol' | 'diesel' | 'cng';
  location: string;
}

export interface TransactionForm {
  customerId: string;
  pumpId: string;
  fuelType: string;
  quantity: number;
  price: number;
  paymentMethod: 'cash' | 'card' | 'upi';
}

// Chart Data Types
export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}

export interface RevenueChartData {
  date: string;
  revenue: number;
  transactions: number;
}

export interface FuelLevelData {
  pump: number;
  level: number;
  status: string;
  lastUpdated: Date;
}

// Notification Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: Date;
}

// Settings Types
export interface SystemSettings {
  companyName: string;
  companyLogo?: string;
  currency: string;
  timezone: string;
  fuelPrices: {
    petrol: number;
    diesel: number;
    cng: number;
  };
  loyaltyPoints: {
    pointsPerRupee: number;
    minimumRedeemPoints: number;
  };
}

// Filter and Search Types
export interface FilterOptions {
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: string;
  fuelType?: string;
  paymentMethod?: string;
}

export interface SearchParams {
  query: string;
  filters: FilterOptions;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
