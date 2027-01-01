export type ProductCategory =
  | 'Ready-to-Wear'
  | 'Formal & Festive'
  | 'Couture'
  | 'Evening Velvet'
  | 'Unstitched';

export type ProductSize = 'S' | 'M' | 'L' | 'XL';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: ProductCategory;
  pricePkr: number;
  compareAtPkr?: number;
  description: string;
  fabricDetails: string;
  careInstructions: string;
  imageUrl: string;
  gallery: string[];
  sizes: ProductSize[];
  colors: ProductColor[];
  stock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  pricePkr: number;
  imageUrl: string;
  size: ProductSize;
  color: string;
  colorHex: string;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  imageUrl: string;
  size: ProductSize;
  color: string;
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  region: string;
  address: string;
  phone: string;
  whatsapp: string;
  hours: string;
  isFlagship: boolean;
  isPlaceholderAddress: boolean;
  imageUrl?: string;
  note?: string;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Resolved';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface BrandSettings {
  announcementText: string;
  freeShippingThresholdPkr: number;
  flatShippingFeePkr: number;
  contactPhone: string;
  contactWhatsApp: string;
  contactEmail: string;
  headOfficeAddress: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
}

export interface AdminAuthStatus {
  configured: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
  adminEmail: string | null;
}

export interface AdminCustomerSummary {
  email: string;
  fullName: string;
  phone: string;
  city: string;
  orderCount: number;
  totalSpentPkr: number;
  lastOrderAt: string;
}

export interface PublicOrderTracking {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  city: string;
  paymentMethod: PaymentMethod;
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  items: OrderItem[];
}
