import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: string; filter?: 'all' | 'new-arrivals' | 'best-sellers' | 'featured'; search?: string }
  | { page: 'product'; slug: string }
  | { page: 'checkout' }
  | { page: 'track-order' }
  | { page: 'about' }
  | { page: 'stores' }
  | { page: 'contact' }
  | { page: 'admin' };

interface HeaderProps {
  route: AppRoute;
  announcementText: string;
  cartCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onSearchSubmit: (query: string) => void;
}

export function Header({
  route,
  announcementText,
  cartCount,
  onNavigate,
  onOpenCart,
  onSearchSubmit,
}: HeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const navItems: Array<{ label: string; target: AppRoute; active: boolean }> = [
    { label: 'Home', target: { page: 'home' }, active: route.page === 'home' },
    {
      label: 'New Arrivals',
      target: { page: 'shop', filter: 'new-arrivals' },
      active: route.page === 'shop' && route.filter === 'new-arrivals',
    },
    {
      label: 'Collections',
      target: { page: 'shop', filter: 'all' },
      active: route.page === 'shop' && (!route.filter || route.filter === 'all'),
    },
    {
      label: 'Best Sellers',
      target: { page: 'shop', filter: 'best-sellers' },
      active: route.page === 'shop' && route.filter === 'best-sellers',
    },
    { label: 'About Us', target: { page: 'about' }, active: route.page === 'about' },
    { label: 'Our Stores', target: { page: 'stores' }, active: route.page === 'stores' },
    { label: 'Contact Us', target: { page: 'contact' }, active: route.page === 'contact' },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    onNavigate(target);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchValue.trim());
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {!bannerDismissed && announcementText && (
        <div className="bg-[#141311] text-[#F4EFE6] text-[12px] leading-none">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <div className="w-5 shrink-0 hidden sm:block" aria-hidden="true" />
            <p className="truncate text-center tracking-[0.02em] font-normal">
              {announcementText}
            </p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 text-[#C8A96B] hover:text-white transition-colors shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="xl:hidden p-2 -ml-2 text-[#141311] hover:text-[#7B5F2B] transition-colors"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => handleNav({ page: 'home' })}
              className="font-serif text-[22px] sm:text-[25px] font-semibold tracking-[0.01em] text-[#141311] whitespace-nowrap shrink-0 hover:text-[#7B5F2B] transition-colors"
            >
              Fashion and Fashion
            </button>
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden xl:flex items-center gap-6 text-[13px] font-medium text-[#575148]"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  item.active
                    ? 'border-[#9E7E43] text-[#141311]'
                    : 'border-transparent hover:text-[#141311] hover:border-[#D6CBB8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              className="p-2 text-[#141311] hover:text-[#7B5F2B] transition-colors"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#141311] border border-[#D6CBB8] hover:border-[#141311] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
              <span>Bag</span>
              <span className="tabular-nums text-[#7B5F2B] font-semibold">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E8DFD1] bg-[#FFFFFF]">
            <form
              onSubmit={handleSearch}
              className="max-w-[720px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-3"
            >
              <Search className="h-4 w-4 text-[#645D53] shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search organza, velvet, lawn pret, or SKU..."
                className="w-full text-[14px] text-[#141311] placeholder:text-[#8A8275] bg-transparent focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-2 text-[12px] font-medium bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#645D53] hover:text-[#141311]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="absolute inset-0 bg-[#141311]/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-full max-w-[320px] h-full bg-[#FAF8F4] flex flex-col border-r border-[#E8DFD1]">
            <div className="px-6 h-16 flex items-center justify-between border-b border-[#E8DFD1]">
              <span className="font-serif text-[22px] font-semibold text-[#141311]">
                Fashion and Fashion
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[#141311]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`text-left py-3 text-[15px] border-b border-[#E8DFD1]/70 transition-colors ${
                    item.active ? 'text-[#7B5F2B] font-semibold' : 'text-[#141311]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav({ page: 'track-order' })}
                className="text-left py-3 text-[15px] border-b border-[#E8DFD1]/70 text-[#575148]"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => handleNav({ page: 'admin' })}
                className="text-left py-3 text-[15px] text-[#575148]"
              >
                Owner Admin
              </button>
            </nav>
            <div className="px-6 py-5 bg-[#F4EFE6] text-[12px] text-[#575148]">
              <p className="font-medium text-[#141311] mb-1">Malir, Karachi HQ</p>
              <p>Established 2016 · Over 5 stores across Pakistan</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
