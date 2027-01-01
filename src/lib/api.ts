import type {
  AdminAuthStatus,
  AdminCustomerSummary,
  BrandSettings,
  ContactInquiry,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  PublicOrderTracking,
  StoreLocation,
} from '../shared/types.ts';

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `Request failed (${res.status}). Please try again.`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  bootstrap() {
    return requestJson<{
      settings: BrandSettings;
      stores: StoreLocation[];
      products: Product[];
    }>('/api/bootstrap');
  },

  placeOrder(payload: {
    customer: {
      fullName: string;
      phone: string;
      email: string;
      address: string;
      city: string;
      postalCode: string;
      notes?: string;
    };
    items: Array<{
      productId: string;
      size: string;
      color: string;
      quantity: number;
    }>;
    paymentMethod: PaymentMethod;
  }) {
    return requestJson<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  trackOrder(orderNumber: string, phone: string) {
    const params = new URLSearchParams({ orderNumber, phone });
    return requestJson<{ order: PublicOrderTracking }>(`/api/orders/track?${params.toString()}`);
  },

  submitContact(payload: {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) {
    return requestJson<{ ok: boolean; id: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  subscribeNewsletter(email: string) {
    return requestJson<{ ok: boolean; alreadySubscribed: boolean }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Admin auth
  getAdminAuthStatus(token: string | null) {
    return requestJson<AdminAuthStatus>('/api/admin/auth-status', {}, token);
  },

  setupAdmin(email: string, password: string) {
    return requestJson<{ token: string; adminEmail: string; expiresAt: number }>(
      '/api/admin/setup',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    );
  },

  loginAdmin(password: string) {
    return requestJson<{ token: string; adminEmail: string; expiresAt: number }>(
      '/api/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ password }),
      },
    );
  },

  logoutAdmin(token: string) {
    return requestJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }, token);
  },

  // Protected admin dashboard
  getAdminDashboard(token: string) {
    return requestJson<{
      stats: {
        totalRevenuePkr: number;
        totalOrders: number;
        pendingOrdersCount: number;
        totalProducts: number;
        lowStockCount: number;
        totalCustomers: number;
        unreadInquiries: number;
        subscriberCount: number;
      };
      products: Product[];
      orders: Order[];
      customers: AdminCustomerSummary[];
      stores: StoreLocation[];
      inquiries: ContactInquiry[];
      subscribers: NewsletterSubscriber[];
      settings: BrandSettings;
    }>('/api/admin/dashboard', {}, token);
  },

  uploadImage(token: string, dataUrl: string) {
    return requestJson<{ url: string }>(
      '/api/admin/upload',
      {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      },
      token,
    );
  },

  createProduct(token: string, payload: Partial<Product>) {
    return requestJson<{ product: Product }>(
      '/api/admin/products',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  updateProduct(token: string, id: string, payload: Partial<Product>) {
    return requestJson<{ product: Product }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  deleteProduct(token: string, id: string) {
    return requestJson<{ ok: boolean }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      token,
    );
  },

  updateOrderStatus(token: string, id: string, status: OrderStatus) {
    return requestJson<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      token,
    );
  },

  updateStore(token: string, id: string, payload: Partial<StoreLocation>) {
    return requestJson<{ store: StoreLocation }>(
      `/api/admin/stores/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  updateInquiryStatus(token: string, id: string, status: 'New' | 'Reviewed' | 'Resolved') {
    return requestJson<{ inquiry: ContactInquiry }>(
      `/api/admin/inquiries/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      token,
    );
  },

  updateSettings(token: string, payload: Partial<BrandSettings>) {
    return requestJson<{ settings: BrandSettings }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token,
    );
  },
};
