import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Product, ProductSize } from '../shared/types.ts';
import { ProductCard } from '../components/ProductCard.tsx';

interface ShopPageProps {
  products: Product[];
  initialCategory?: string;
  initialFilter?: 'all' | 'new-arrivals' | 'best-sellers' | 'featured';
  initialSearch?: string;
  onViewProduct: (slug: string) => void;
  onAddToCart: (product: Product, size: ProductSize, color: string, colorHex: string, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, size: ProductSize, color: string, colorHex: string) => void;
}

const CATEGORIES = [
  'All',
  'Ready-to-Wear',
  'Formal & Festive',
  'Couture',
  'Evening Velvet',
  'Unstitched',
];

export function ShopPage({
  products,
  initialCategory = 'All',
  initialFilter = 'all',
  initialSearch = '',
  onViewProduct,
  onAddToCart,
  onBuyNow,
}: ShopPageProps) {
  const [category, setCategory] = useState(initialCategory);
  const [collectionFilter, setCollectionFilter] = useState<'all' | 'new-arrivals' | 'best-sellers' | 'featured'>(
    initialFilter,
  );
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  const filtered = useMemo(() => {
    let list = [...products];
    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (collectionFilter === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (collectionFilter === 'best-sellers') {
      list = list.filter((p) => p.isBestSeller);
    } else if (collectionFilter === 'featured') {
      list = list.filter((p) => p.isFeatured);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.pricePkr - a.pricePkr);
    } else if (sortBy === 'newest') {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return list;
  }, [products, category, collectionFilter, searchQuery, sortBy]);

  const pageHeading =
    collectionFilter === 'new-arrivals'
      ? 'New Arrivals'
      : collectionFilter === 'best-sellers'
        ? 'Best Sellers'
        : category !== 'All'
          ? category
          : 'Collections';

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      {/* Page Title Band */}
      <div className="bg-[#F4EFE6] border-b border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-2">
            Fashion and Fashion · Catalogue
          </p>
          <h1 className="font-serif text-[40px] sm:text-[48px] leading-none text-[#141311]">
            {pageHeading}
          </h1>
          <p className="text-[14px] text-[#575148] mt-3 max-w-xl">
            Timeless silhouettes priced in Pakistani Rupees (PKR), tailored in sizes S, M, L, and XL with Cash on Delivery nationwide.
          </p>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Controls Toolbar */}
        <div className="space-y-5 pb-8 border-b border-[#E8DFD1]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Collection quick switches */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Pieces' },
                  { id: 'new-arrivals', label: 'New Arrivals' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                  { id: 'featured', label: 'Featured' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCollectionFilter(tab.id)}
                  className={`px-4 py-2 text-[12px] font-medium border transition-colors whitespace-nowrap ${
                    collectionFilter === tab.id
                      ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                      : 'bg-white text-[#575148] border-[#D6CBB8] hover:border-[#141311] hover:text-[#141311]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-4 w-4 text-[#645D53] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search outfits or SKU..."
                  className="w-full pl-9 pr-8 py-2 bg-white border border-[#D6CBB8] text-[13px] text-[#141311] placeholder:text-[#8A8275] focus:outline-none focus:border-[#141311]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#645D53] hover:text-[#141311]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 border border-[#D6CBB8] bg-white px-3 py-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#645D53] shrink-0" />
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="text-[13px] text-[#141311] bg-transparent focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Row */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`pb-1 border-b transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'border-[#9E7E43] text-[#141311] font-semibold'
                    : 'border-transparent text-[#645D53] hover:text-[#141311]'
                }`}
              >
                {cat}
              </button>
            ))}
            <span className="ml-auto text-[12px] text-[#645D53] tabular-nums">
              {filtered.length} piece{filtered.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-serif text-[28px] text-[#141311] mb-2">No matching ensembles</h2>
            <p className="text-[14px] text-[#645D53] mb-6">
              Try adjusting your category filter or clearing your search terms.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setCollectionFilter('all');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={onViewProduct}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
