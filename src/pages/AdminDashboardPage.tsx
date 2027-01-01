import {
  Edit3,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  AdminAuthStatus,
  AdminCustomerSummary,
  BrandSettings,
  ContactInquiry,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductColor,
  ProductSize,
  StoreLocation,
} from '../shared/types.ts';
import { api } from '../lib/api.ts';
import { formatPkr, formatShortDate } from '../lib/format.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface AdminDashboardPageProps {
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onDataUpdated: () => void;
}

type AdminTab = 'orders' | 'products' | 'customers' | 'stores' | 'messages' | 'settings';

const CATEGORIES: ProductCategory[] = [
  'Ready-to-Wear',
  'Formal & Festive',
  'Couture',
  'Evening Velvet',
  'Unstitched',
];

const ALL_SIZES: ProductSize[] = ['S', 'M', 'L', 'XL'];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

interface ProductDraft {
  id?: string;
  name: string;
  sku: string;
  category: ProductCategory;
  pricePkr: string;
  compareAtPkr: string;
  stock: string;
  description: string;
  fabricDetails: string;
  careInstructions: string;
  imageUrl: string;
  sizes: ProductSize[];
  colors: ProductColor[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  active: boolean;
}

const emptyDraft = (): ProductDraft => ({
  name: '',
  sku: '',
  category: 'Ready-to-Wear',
  pricePkr: '',
  compareAtPkr: '',
  stock: '10',
  description: '',
  fabricDetails: '',
  careInstructions: 'Dry clean recommended.',
  imageUrl: '',
  sizes: ['S', 'M', 'L', 'XL'],
  colors: [{ name: 'Ivory Cream', hex: '#EFE8DA' }],
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
  active: true,
});

export function AdminDashboardPage({
  adminToken,
  onTokenChange,
  onDataUpdated,
}: AdminDashboardPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [setupEmail, setSetupEmail] = useState('owner@fashionandfashion.pk');
  const [setupPassword, setSetupPassword] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [tab, setTab] = useState<AdminTab>('orders');
  const [loadingDash, setLoadingDash] = useState(false);
  const [dashError, setDashError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [stats, setStats] = useState({
    totalRevenuePkr: 0,
    totalOrders: 0,
    pendingOrdersCount: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalCustomers: 0,
    unreadInquiries: 0,
    subscriberCount: 0,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerSummary[]>([]);
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<BrandSettings | null>(null);

  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyDraft());
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#141311');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingStore, setEditingStore] = useState<StoreLocation | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3500);
  };

  const loadDashboard = useCallback(
    async (token: string) => {
      setLoadingDash(true);
      setDashError(null);
      try {
        const data = await api.getAdminDashboard(token);
        setStats(data.stats);
        setProducts(data.products);
        setOrders(data.orders);
        setCustomers(data.customers);
        setStores(data.stores);
        setInquiries(data.inquiries);
        setSubscribers(data.subscribers);
        setSettingsDraft(data.settings);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to load dashboard.';
        setDashError(message);
        if (message.toLowerCase().includes('unauthorized')) {
          onTokenChange(null);
        }
      } finally {
        setLoadingDash(false);
      }
    },
    [onTokenChange],
  );

  const checkStatus = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const status = await api.getAdminAuthStatus(adminToken);
      setAuthStatus(status);
      if (status.authenticated && adminToken) {
        await loadDashboard(adminToken);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to verify admin access.');
    } finally {
      setAuthLoading(false);
    }
  }, [adminToken, loadDashboard]);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res = await api.setupAdmin(setupEmail.trim(), setupPassword);
      onTokenChange(res.token);
      setSetupPassword('');
      showToast('Admin password configured and signed in.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res = await api.loginAdmin(loginPassword);
      onTokenChange(res.token);
      setLoginPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await api.logoutAdmin(adminToken).catch(() => undefined);
    }
    onTokenChange(null);
  };

  const openNewProduct = () => {
    setProductDraft(emptyDraft());
    setDashError(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setProductDraft({
      id: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      pricePkr: String(product.pricePkr),
      compareAtPkr: product.compareAtPkr ? String(product.compareAtPkr) : '',
      stock: String(product.stock),
      description: product.description,
      fabricDetails: product.fabricDetails,
      careInstructions: product.careInstructions,
      imageUrl: product.imageUrl,
      sizes: [...product.sizes],
      colors: [...product.colors],
      isFeatured: product.isFeatured,
      isBestSeller: product.isBestSeller,
      isNewArrival: product.isNewArrival,
      active: product.active,
    });
    setDashError(null);
    setProductModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setDashError('Please choose a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDashError('Image must be smaller than 5 MB.');
      return;
    }

    setUploadingImage(true);
    setDashError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });
      const { url } = await api.uploadImage(adminToken, dataUrl);
      setProductDraft((prev) => ({ ...prev, imageUrl: url }));
      showToast('Image uploaded successfully.');
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingProduct(true);
    setDashError(null);

    const payload = {
      name: productDraft.name.trim(),
      sku: productDraft.sku.trim(),
      category: productDraft.category,
      pricePkr: Number(productDraft.pricePkr),
      compareAtPkr: productDraft.compareAtPkr ? Number(productDraft.compareAtPkr) : undefined,
      stock: Number(productDraft.stock),
      description: productDraft.description.trim(),
      fabricDetails: productDraft.fabricDetails.trim(),
      careInstructions: productDraft.careInstructions.trim(),
      imageUrl: productDraft.imageUrl.trim(),
      sizes: productDraft.sizes,
      colors: productDraft.colors,
      isFeatured: productDraft.isFeatured,
      isBestSeller: productDraft.isBestSeller,
      isNewArrival: productDraft.isNewArrival,
      active: productDraft.active,
    };

    try {
      if (productDraft.id) {
        await api.updateProduct(adminToken, productDraft.id, payload);
        showToast('Product updated.');
      } else {
        await api.createProduct(adminToken, payload);
        showToast('New product added to catalogue.');
      }
      setProductModalOpen(false);
      await loadDashboard(adminToken);
      onDataUpdated();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    setDashError(null);
    try {
      await api.deleteProduct(adminToken, id);
      setConfirmDeleteId(null);
      showToast('Product removed.');
      await loadDashboard(adminToken);
      onDataUpdated();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    setDashError(null);
    try {
      await api.updateOrderStatus(adminToken, orderId, status);
      showToast(`Order marked as ${status}.`);
      await loadDashboard(adminToken);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Failed to update order status.');
    }
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingStore) return;
    setDashError(null);
    try {
      await api.updateStore(adminToken, editingStore.id, editingStore);
      setEditingStore(null);
      showToast('Store location updated.');
      await loadDashboard(adminToken);
      onDataUpdated();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to update store.');
    }
  };

  const handleInquiryStatus = async (id: string, status: 'New' | 'Reviewed' | 'Resolved') => {
    if (!adminToken) return;
    try {
      await api.updateInquiryStatus(adminToken, id, status);
      await loadDashboard(adminToken);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to update inquiry.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !settingsDraft) return;
    setDashError(null);
    try {
      await api.updateSettings(adminToken, settingsDraft);
      showToast('Store settings saved.');
      await loadDashboard(adminToken);
      onDataUpdated();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  const visibleOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  if (authLoading) {
    return (
      <div className="bg-[#FAF8F4] min-h-[70vh] flex items-center justify-center px-4">
        <p className="text-[14px] text-[#645D53]">Verifying admin access...</p>
      </div>
    );
  }

  // First-Run Setup or Sign-In Screen
  if (!adminToken || !authStatus?.authenticated) {
    return (
      <div className="bg-[#FAF8F4] min-h-[75vh] py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-[#E8DFD1] p-8 sm:p-10">
          <div className="flex items-center gap-2 text-[#7B5F2B] mb-3">
            <Lock className="h-4 w-4" />
            <span className="text-[12px] tracking-[0.08em] font-semibold">Protected Workspace</span>
          </div>

          {!authStatus?.configured ? (
            <>
              <h1 className="font-serif text-[34px] leading-tight text-[#141311] mb-2">
                Set Up Owner Admin
              </h1>
              <p className="text-[13px] text-[#575148] leading-relaxed mb-6">
                Create the initial password for the Fashion and Fashion dashboard. It is hashed securely on the server and locks setup immediately once saved.
              </p>
              {authError && (
                <div role="alert" className="mb-4 p-3 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]">
                  {authError}
                </div>
              )}
              <form onSubmit={handleSetup} className="space-y-4">
                <div>
                  <label htmlFor="adm-setup-email" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                    Owner Email
                  </label>
                  <input
                    id="adm-setup-email"
                    type="email"
                    required
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                  />
                </div>
                <div>
                  <label htmlFor="adm-setup-pw" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                    Choose Admin Password (min 8 characters)
                  </label>
                  <input
                    id="adm-setup-pw"
                    type="password"
                    required
                    minLength={8}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="w-full py-3 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#7B5F2B] transition-colors disabled:opacity-60"
                >
                  {submittingAuth ? 'Securing Dashboard...' : 'Save Admin Password & Enter'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-serif text-[34px] leading-tight text-[#141311] mb-2">
                Owner Admin Sign In
              </h1>
              <p className="text-[13px] text-[#575148] leading-relaxed mb-6">
                {authStatus.usingEnvPasscode
                  ? 'Enter your configured server admin passcode to manage products, inventory, and orders.'
                  : 'Enter your admin password to manage Fashion and Fashion products, orders, and stores.'}
              </p>
              {authError && (
                <div role="alert" className="mb-4 p-3 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]">
                  {authError}
                </div>
              )}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="adm-login-pw" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                    {authStatus.usingEnvPasscode ? 'Admin Passcode' : 'Admin Password'}
                  </label>
                  <input
                    id="adm-login-pw"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="w-full py-3 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#7B5F2B] transition-colors disabled:opacity-60"
                >
                  {submittingAuth ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-[80vh] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1360px] mx-auto space-y-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E8DFD1]">
          <div>
            <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-1">
              Fashion and Fashion · Owner Dashboard
            </p>
            <h1 className="font-serif text-[36px] sm:text-[42px] leading-none text-[#141311]">
              Store Management
            </h1>
            <p className="text-[13px] text-[#645D53] mt-1.5">
              Signed in as {authStatus.adminEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadDashboard(adminToken)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium border border-[#D6CBB8] bg-white hover:border-[#141311] transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingDash ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#7B5F2B] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium border border-[#D6CBB8] bg-white text-[#575148] hover:text-[#141311] hover:border-[#141311] transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {toast && (
          <div className="p-3.5 bg-[#141311] text-[#FAF8F4] text-[13px]">{toast}</div>
        )}
        {dashError && (
          <div role="alert" className="p-4 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]">
            {dashError}
          </div>
        )}

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E8DFD1] p-5">
            <p className="text-[12px] text-[#645D53]">Confirmed Revenue</p>
            <p className="font-serif text-[28px] text-[#141311] tabular-nums mt-1 leading-tight">
              {formatPkr(stats.totalRevenuePkr)}
            </p>
          </div>
          <div className="bg-white border border-[#E8DFD1] p-5">
            <p className="text-[12px] text-[#645D53]">Active Orders</p>
            <p className="font-serif text-[28px] text-[#141311] tabular-nums mt-1 leading-tight">
              {stats.pendingOrdersCount}{' '}
              <span className="text-[13px] font-sans text-[#645D53]">/ {stats.totalOrders} total</span>
            </p>
          </div>
          <div className="bg-white border border-[#E8DFD1] p-5">
            <p className="text-[12px] text-[#645D53]">Catalogue &amp; Stock Alerts</p>
            <p className="font-serif text-[28px] text-[#141311] tabular-nums mt-1 leading-tight">
              {stats.totalProducts}{' '}
              <span className="text-[13px] font-sans text-[#7B5F2B]">
                · {stats.lowStockCount} low
              </span>
            </p>
          </div>
          <div className="bg-white border border-[#E8DFD1] p-5">
            <p className="text-[12px] text-[#645D53]">Customers &amp; Inquiries</p>
            <p className="font-serif text-[28px] text-[#141311] tabular-nums mt-1 leading-tight">
              {stats.totalCustomers}{' '}
              <span className="text-[13px] font-sans text-[#645D53]">
                · {stats.unreadInquiries} new msg
              </span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E8DFD1] pb-3">
          {(
            [
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'products', label: `Products & Inventory (${products.length})` },
              { id: 'customers', label: `Customers (${customers.length})` },
              { id: 'stores', label: `Stores (${stores.length})` },
              { id: 'messages', label: `Messages (${inquiries.length})` },
              { id: 'settings', label: 'Brand Settings' },
            ] as Array<{ id: AdminTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-[13px] font-medium border transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                  : 'bg-white text-[#575148] border-[#D6CBB8] hover:border-[#141311] hover:text-[#141311]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab: Orders */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderStatusFilter(status)}
                  className={`px-3 py-1.5 text-[12px] border transition-colors ${
                    orderStatusFilter === status
                      ? 'bg-[#F4EFE6] border-[#9E7E43] text-[#141311] font-semibold'
                      : 'bg-white border-[#E8DFD1] text-[#645D53] hover:text-[#141311]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {visibleOrders.length === 0 ? (
              <div className="bg-white border border-[#E8DFD1] p-12 text-center">
                <p className="font-serif text-[26px] text-[#141311] mb-1">No orders yet</p>
                <p className="text-[13px] text-[#645D53]">
                  Customer orders placed through checkout will appear here immediately with complete delivery info.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-[#E8DFD1] p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD1]">
                      <div>
                        <p className="font-serif text-[24px] leading-none text-[#141311] tabular-nums">
                          {order.orderNumber}
                        </p>
                        <p className="text-[12px] text-[#645D53] mt-1">
                          {formatShortDate(order.createdAt)} · {order.paymentMethod}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <span className="font-semibold text-[16px] text-[#141311] tabular-nums">
                          {formatPkr(order.totalPkr)}
                        </span>
                        <select
                          aria-label={`Order status for ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) =>
                            void handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="px-3 py-2 border border-[#D6CBB8] bg-[#FAF8F4] text-[13px] font-medium text-[#141311] focus:outline-none focus:border-[#141311]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px]">
                      <div>
                        <p className="font-semibold text-[#141311] mb-1">Customer &amp; Delivery</p>
                        <p className="text-[#2B2823]">{order.customer.fullName}</p>
                        <p className="text-[#575148]">
                          {order.customer.phone} · {order.customer.email}
                        </p>
                        <p className="text-[#575148] mt-1">
                          {order.customer.address}, {order.customer.city} {order.customer.postalCode}
                        </p>
                        {order.customer.notes && (
                          <p className="text-[#7B5F2B] mt-1">Note: {order.customer.notes}</p>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-[#141311] mb-1">Ordered Pieces</p>
                        <ul className="space-y-1.5">
                          {order.items.map((item, idx) => (
                            <li key={`${item.productId}-${idx}`} className="flex justify-between gap-2 text-[#2B2823]">
                              <span>
                                {item.name} ({item.size}, {item.color} × {item.quantity})
                              </span>
                              <span className="tabular-nums font-medium shrink-0">
                                {formatPkr(item.lineTotalPkr)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Products & Inventory */}
        {tab === 'products' && (
          <div className="bg-white border border-[#E8DFD1] overflow-x-auto">
            <table className="w-full text-left text-[13px] min-w-[780px]">
              <thead className="bg-[#F4EFE6] border-b border-[#E8DFD1] text-[#575148]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Piece</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">Price (PKR)</th>
                  <th className="py-3.5 px-4 font-semibold">Sizes</th>
                  <th className="py-3.5 px-4 font-semibold">Stock</th>
                  <th className="py-3.5 px-4 font-semibold">Visibility</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD1]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 aspect-[3/4] shrink-0 overflow-hidden bg-[#F4EFE6]">
                          <SafeImage
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-[#141311]">{p.name}</p>
                          <p className="text-[12px] text-[#645D53] tabular-nums">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#575148]">{p.category}</td>
                    <td className="py-3 px-4 font-semibold text-[#141311] tabular-nums">
                      {formatPkr(p.pricePkr)}
                    </td>
                    <td className="py-3 px-4 text-[#575148]">{p.sizes.join(', ')}</td>
                    <td className="py-3 px-4 tabular-nums">
                      <span className={p.stock <= 8 ? 'text-[#8E2B20] font-semibold' : 'text-[#141311]'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#575148]">
                      {p.active ? 'Published' : 'Hidden'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] border border-[#D6CBB8] hover:border-[#141311] mr-2"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {confirmDeleteId === p.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            className="px-2.5 py-1.5 text-[12px] bg-[#8E2B20] text-white font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 text-[12px] border border-[#D6CBB8]"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex items-center p-1.5 text-[#645D53] hover:text-[#8E2B20] border border-transparent hover:border-[#E8BDB7]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab: Customers */}
        {tab === 'customers' && (
          <div className="bg-white border border-[#E8DFD1] overflow-x-auto">
            {customers.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-serif text-[26px] text-[#141311] mb-1">No customer records yet</p>
                <p className="text-[13px] text-[#645D53]">
                  Customers will be listed automatically once orders are placed.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-[13px] min-w-[680px]">
                <thead className="bg-[#F4EFE6] border-b border-[#E8DFD1] text-[#575148]">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Customer</th>
                    <th className="py-3.5 px-4 font-semibold">Phone</th>
                    <th className="py-3.5 px-4 font-semibold">City</th>
                    <th className="py-3.5 px-4 font-semibold">Orders</th>
                    <th className="py-3.5 px-4 font-semibold">Total Spent</th>
                    <th className="py-3.5 px-4 font-semibold">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD1]">
                  {customers.map((c) => (
                    <tr key={c.email}>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#141311]">{c.fullName}</p>
                        <p className="text-[12px] text-[#645D53]">{c.email}</p>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums">{c.phone}</td>
                      <td className="py-3.5 px-4">{c.city}</td>
                      <td className="py-3.5 px-4 tabular-nums">{c.orderCount}</td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums">
                        {formatPkr(c.totalSpentPkr)}
                      </td>
                      <td className="py-3.5 px-4 text-[#575148]">{formatShortDate(c.lastOrderAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab: Stores */}
        {tab === 'stores' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {stores.map((store) => (
              <div key={store.id} className="bg-white border border-[#E8DFD1] p-6 space-y-2.5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] text-[#7B5F2B]">
                      {store.city}, {store.region}
                      {store.isFlagship ? ' · Head Office' : ''}
                    </p>
                    <h3 className="font-serif text-[24px] text-[#141311] leading-snug">
                      {store.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingStore({ ...store })}
                    className="px-3 py-1.5 text-[12px] border border-[#D6CBB8] hover:border-[#141311] shrink-0"
                  >
                    Edit
                  </button>
                </div>
                <p className="text-[13px] text-[#575148]">{store.address}</p>
                <p className="text-[13px] text-[#2B2823] tabular-nums">
                  {store.phone} · {store.hours}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Messages & Newsletter */}
        {tab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-serif text-[26px] text-[#141311]">Contact Inquiries</h2>
              {inquiries.length === 0 ? (
                <div className="bg-white border border-[#E8DFD1] p-10 text-center text-[13px] text-[#645D53]">
                  No inquiries received yet.
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="bg-white border border-[#E8DFD1] p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[14px] text-[#141311]">{inq.subject}</p>
                        <p className="text-[12px] text-[#645D53]">
                          {inq.fullName} · {inq.email}
                          {inq.phone ? ` · ${inq.phone}` : ''} · {formatShortDate(inq.createdAt)}
                        </p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          void handleInquiryStatus(
                            inq.id,
                            e.target.value as 'New' | 'Reviewed' | 'Resolved',
                          )
                        }
                        className="px-2.5 py-1.5 text-[12px] border border-[#D6CBB8] bg-[#FAF8F4]"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="text-[13px] text-[#2B2823] leading-relaxed">{inq.message}</p>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-serif text-[26px] text-[#141311]">
                Newsletter ({subscribers.length})
              </h2>
              <div className="bg-white border border-[#E8DFD1] p-5">
                {subscribers.length === 0 ? (
                  <p className="text-[13px] text-[#645D53]">No subscribers yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E8DFD1] text-[13px]">
                    {subscribers.map((sub) => (
                      <li key={sub.id} className="py-2 flex justify-between gap-2">
                        <span className="truncate text-[#141311]">{sub.email}</span>
                        <span className="text-[11px] text-[#645D53] shrink-0">
                          {formatShortDate(sub.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Brand Settings */}
        {tab === 'settings' && settingsDraft && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl bg-white border border-[#E8DFD1] p-7 space-y-4"
          >
            <h2 className="font-serif text-[28px] text-[#141311]">Storefront Settings</h2>
            <div>
              <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                Announcement Bar Text
              </label>
              <input
                type="text"
                value={settingsDraft.announcementText}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                  Free Shipping Threshold (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settingsDraft.freeShippingThresholdPkr}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      freeShippingThresholdPkr: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                  Flat Shipping Fee (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settingsDraft.flatShippingFeePkr}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      flatShippingFeePkr: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={settingsDraft.contactPhone}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settingsDraft.contactWhatsApp}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, contactWhatsApp: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={settingsDraft.contactEmail}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                Head Office Address
              </label>
              <input
                type="text"
                value={settingsDraft.headOfficeAddress}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, headOfficeAddress: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px]"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-3 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#7B5F2B] transition-colors"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141311]/55">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E8DFD1] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD1] mb-6">
              <h2 className="font-serif text-[30px] text-[#141311]">
                {productDraft.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close modal"
                className="p-2 text-[#575148] hover:text-[#141311]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productDraft.name}
                    onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })}
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">SKU</label>
                  <input
                    type="text"
                    value={productDraft.sku}
                    onChange={(e) => setProductDraft({ ...productDraft, sku: e.target.value })}
                    placeholder="FAF-107"
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Category *
                  </label>
                  <select
                    value={productDraft.category}
                    onChange={(e) =>
                      setProductDraft({
                        ...productDraft,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px] bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={productDraft.pricePkr}
                    onChange={(e) => setProductDraft({ ...productDraft, pricePkr: e.target.value })}
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[14px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={productDraft.stock}
                    onChange={(e) => setProductDraft({ ...productDraft, stock: e.target.value })}
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[14px] tabular-nums"
                  />
                </div>
              </div>

              {/* Image Upload + URL */}
              <div className="p-4 bg-[#FAF8F4] border border-[#E8DFD1] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="text-[12px] font-semibold text-[#141311]">
                    Product Photograph *
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#141311] text-[#FAF8F4] text-[12px] font-medium cursor-pointer hover:bg-[#7B5F2B] transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleImageFile(e)}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={productDraft.imageUrl}
                  onChange={(e) => setProductDraft({ ...productDraft, imageUrl: e.target.value })}
                  placeholder="/uploads/... or https://..."
                  className="w-full px-3 py-2 border border-[#D6CBB8] bg-white text-[13px]"
                />
                {productDraft.imageUrl && (
                  <div className="w-20 aspect-[3/4] overflow-hidden border border-[#E8DFD1]">
                    <SafeImage
                      src={productDraft.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div>
                <p className="text-[12px] font-medium text-[#2B2823] mb-1.5">Available Sizes *</p>
                <div className="flex gap-2">
                  {ALL_SIZES.map((sz) => {
                    const active = productDraft.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setProductDraft((prev) => ({
                            ...prev,
                            sizes: active
                              ? prev.sizes.filter((s) => s !== sz)
                              : [...prev.sizes, sz],
                          }))
                        }
                        className={`px-4 py-1.5 text-[12px] font-medium border ${
                          active
                            ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                            : 'bg-white text-[#575148] border-[#D6CBB8]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div>
                <p className="text-[12px] font-medium text-[#2B2823] mb-1.5">Available Colors</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {productDraft.colors.map((c, idx) => (
                    <span
                      key={`${c.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D6CBB8] text-[12px] bg-[#FAF8F4]"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#141311]/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() =>
                          setProductDraft((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label={`Remove ${c.name}`}
                        className="text-[#645D53] hover:text-[#8E2B20]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Color name (e.g. Ivory Gold)"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-[#D6CBB8] text-[13px]"
                  />
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-10 h-9 border border-[#D6CBB8] p-0.5 bg-white cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newColorName.trim()) return;
                      setProductDraft((prev) => ({
                        ...prev,
                        colors: [...prev.colors, { name: newColorName.trim(), hex: newColorHex }],
                      }));
                      setNewColorName('');
                    }}
                    className="px-3 py-1.5 text-[12px] border border-[#141311] hover:bg-[#141311] hover:text-white transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productDraft.description}
                  onChange={(e) =>
                    setProductDraft({ ...productDraft, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[14px] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Fabric Details
                  </label>
                  <input
                    type="text"
                    value={productDraft.fabricDetails}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, fabricDetails: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#2B2823] mb-1">
                    Compare-At Price (PKR, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={productDraft.compareAtPkr}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, compareAtPkr: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-[#D6CBB8] text-[13px] tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-[13px] text-[#2B2823]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.isNewArrival}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, isNewArrival: e.target.checked })
                    }
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.isBestSeller}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, isBestSeller: e.target.checked })
                    }
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.isFeatured}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, isFeatured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.active}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, active: e.target.checked })
                    }
                  />
                  Published on Storefront
                </label>
              </div>

              <div className="pt-4 border-t border-[#E8DFD1] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 text-[13px] border border-[#D6CBB8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#7B5F2B] transition-colors disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Store Modal */}
      {editingStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141311]/55">
          <div className="w-full max-w-lg bg-white border border-[#E8DFD1] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD1] mb-5">
              <h2 className="font-serif text-[28px] text-[#141311]">Edit Store Location</h2>
              <button
                type="button"
                onClick={() => setEditingStore(null)}
                aria-label="Close modal"
                className="p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStore} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-medium mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={editingStore.name}
                  onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editingStore.city}
                    onChange={(e) => setEditingStore({ ...editingStore, city: e.target.value })}
                    className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium mb-1">Region</label>
                  <input
                    type="text"
                    required
                    value={editingStore.region}
                    onChange={(e) => setEditingStore({ ...editingStore, region: e.target.value })}
                    className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Address</label>
                <textarea
                  rows={2}
                  required
                  value={editingStore.address}
                  onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px] resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={editingStore.phone}
                    onChange={(e) => setEditingStore({ ...editingStore, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium mb-1">WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={editingStore.whatsapp}
                    onChange={(e) => setEditingStore({ ...editingStore, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Opening Hours</label>
                <input
                  type="text"
                  required
                  value={editingStore.hours}
                  onChange={(e) => setEditingStore({ ...editingStore, hours: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D6CBB8] text-[14px]"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingStore(null)}
                  className="px-4 py-2 text-[13px] border border-[#D6CBB8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#7B5F2B]"
                >
                  Save Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
