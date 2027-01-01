import { useCallback, useEffect, useState } from 'react';
import type { BrandSettings, CartItem, Order, Product, ProductSize, StoreLocation } from './shared/types.ts';
import { api } from './lib/api.ts';
import { Header, type AppRoute } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { TrackOrderPage } from './pages/TrackOrderPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { StoresPage } from './pages/StoresPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

const CART_STORAGE_KEY = 'faf_shopping_bag_v1';

const DEFAULT_SETTINGS: BrandSettings = {
  announcementText:
    'Complimentary nationwide shipping on orders over PKR 15,000 · Cash on Delivery across Pakistan',
  freeShippingThresholdPkr: 15000,
  flatShippingFeePkr: 350,
  contactPhone: '+92 300 0000000',
  contactWhatsApp: '+923000000000',
  contactEmail: 'care@fashionandfashion.pk',
  headOfficeAddress: 'Head Office, Malir, Karachi, Pakistan',
  instagramUrl: 'https://instagram.com/fashionandfashionpk',
  facebookUrl: 'https://facebook.com/fashionandfashionpk',
  tiktokUrl: 'https://tiktok.com/@fashionandfashionpk',
};

function parseRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  if (raw === '/' || raw === '') return { page: 'home' };
  if (raw.startsWith('/new-arrivals')) return { page: 'shop', filter: 'new-arrivals' };
  if (raw.startsWith('/best-sellers')) return { page: 'shop', filter: 'best-sellers' };
  if (raw.startsWith('/collections') || raw.startsWith('/shop')) return { page: 'shop', filter: 'all' };
  if (raw.startsWith('/product/')) {
    return { page: 'product', slug: decodeURIComponent(raw.slice('/product/'.length)) };
  }
  if (raw === '/checkout') return { page: 'checkout' };
  if (raw === '/track-order') return { page: 'track-order' };
  if (raw === '/about') return { page: 'about' };
  if (raw === '/stores') return { page: 'stores' };
  if (raw === '/contact') return { page: 'contact' };
  if (raw === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function hashForRoute(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop':
      if (route.filter === 'new-arrivals') return '#/new-arrivals';
      if (route.filter === 'best-sellers') return '#/best-sellers';
      return '#/collections';
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'checkout':
      return '#/checkout';
    case 'track-order':
      return '#/track-order';
    case 'about':
      return '#/about';
    case 'stores':
      return '#/stores';
    case 'contact':
      return '#/contact';
    case 'admin':
      return '#/admin';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [settings, setSettings] = useState<BrandSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as CartItem[];
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState(false);

  // Admin Bearer session kept strictly in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const loadStorefront = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await api.bootstrap();
      setProducts(data.products);
      setStores(data.stores);
      setSettings(data.settings);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load store catalogue. Please refresh the page.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const nextHash = hashForRoute(next);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      size: ProductSize,
      color: string,
      colorHex: string,
      openDrawer = true,
      qty = 1,
    ) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id && item.size === size && item.color === color,
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock || 20, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], quantity: nextQty, maxStock: product.stock };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            pricePkr: product.pricePkr,
            imageUrl: product.imageUrl,
            size,
            color,
            colorHex,
            quantity: Math.min(product.stock || qty, qty),
            maxStock: product.stock,
          },
        ];
      });
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [],
  );

  const buyNow = useCallback(
    (product: Product, size: ProductSize, color: string, colorHex: string, qty = 1) => {
      addToCart(product, size, color, colorHex, false, qty);
      setCartOpen(false);
      navigate({ page: 'checkout' });
    },
    [addToCart, navigate],
  );

  const updateCartQty = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeCartItem(index);
      return;
    }
    setCart((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, quantity } : item)),
    );
  };

  const removeCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleOrderComplete = (_order: Order) => {
    setCart([]);
    void loadStorefront();
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const activeProduct =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug) || products[0]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#141311]">
      <Header
        route={route}
        announcementText={settings.announcementText}
        cartCount={totalBagCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onSearchSubmit={(query) => navigate({ page: 'shop', filter: 'all', search: query })}
      />

      <main className="flex-1">
        {loadError && (
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div role="alert" className="p-4 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20] flex items-center justify-between gap-4">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void loadStorefront()}
                className="underline font-semibold whitespace-nowrap"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {loading && route.page !== 'admin' ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4">
            <p className="font-serif text-[28px] text-[#141311]">Fashion and Fashion</p>
            <p className="text-[13px] text-[#645D53]">Loading seasonal collection...</p>
          </div>
        ) : (
          <>
            {route.page === 'home' && (
              <HomePage
                products={products}
                stores={stores}
                onNavigate={navigate}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
              />
            )}

            {route.page === 'shop' && (
              <ShopPage
                key={`${route.category || 'All'}-${route.filter || 'all'}-${route.search || ''}`}
                products={products}
                initialCategory={route.category || 'All'}
                initialFilter={route.filter || 'all'}
                initialSearch={route.search || ''}
                onViewProduct={(slug) => navigate({ page: 'product', slug })}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
              />
            )}

            {route.page === 'product' && activeProduct && (
              <ProductDetailPage
                key={activeProduct.id}
                product={activeProduct}
                relatedProducts={products.filter((p) => p.id !== activeProduct.id)}
                freeShippingThresholdPkr={settings.freeShippingThresholdPkr}
                onBack={() => navigate({ page: 'shop', filter: 'all' })}
                onViewProduct={(slug) => navigate({ page: 'product', slug })}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
              />
            )}

            {route.page === 'checkout' && (
              <CheckoutPage
                items={cart}
                freeShippingThresholdPkr={settings.freeShippingThresholdPkr}
                flatShippingFeePkr={settings.flatShippingFeePkr}
                onOrderComplete={handleOrderComplete}
                onNavigate={navigate}
              />
            )}

            {route.page === 'track-order' && <TrackOrderPage />}

            {route.page === 'about' && (
              <AboutPage storeCount={stores.length || 6} onNavigate={navigate} />
            )}

            {route.page === 'stores' && <StoresPage stores={stores} />}

            {route.page === 'contact' && <ContactPage settings={settings} />}

            {route.page === 'admin' && (
              <AdminDashboardPage
                adminToken={adminToken}
                onTokenChange={setAdminToken}
                onDataUpdated={() => void loadStorefront()}
              />
            )}
          </>
        )}
      </main>

      <Footer settings={settings} onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        freeShippingThresholdPkr={settings.freeShippingThresholdPkr}
        flatShippingFeePkr={settings.flatShippingFeePkr}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateCartQty}
        onRemoveItem={removeCartItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate({ page: 'checkout' });
        }}
        onContinueShopping={() => {
          setCartOpen(false);
          navigate({ page: 'shop', filter: 'all' });
        }}
      />
    </div>
  );
}
