import { ArrowRight, MapPin } from 'lucide-react';
import type { Product, ProductSize, StoreLocation } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface HomePageProps {
  products: Product[];
  stores: StoreLocation[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, size: ProductSize, color: string, colorHex: string, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, size: ProductSize, color: string, colorHex: string) => void;
}

const TESTIMONIALS = [
  {
    name: 'Ayesha Siddiqui',
    city: 'Clifton, Karachi',
    note: 'The Noor ivory organza suit arrived cleanly pressed with delicate threadwork that looked even richer in person than online.',
  },
  {
    name: 'Hira Mahmood',
    city: 'Gulberg, Lahore',
    note: 'Ordered two ready-to-wear ensembles on Cash on Delivery for a family dinner. Sizing was exact and delivery reached Lahore in three days.',
  },
  {
    name: 'Sana Farooq',
    city: 'F-7, Islamabad',
    note: 'I have shopped from Fashion and Fashion since 2019. Their velvet formal finishing and customer care never disappoint.',
  },
];

const FEATURED_COLLECTIONS = [
  {
    title: 'Formal & Festive',
    subtitle: 'Hand-finished organza and silk silhouettes',
    image: '/src/assets/images/product_ivory_organza_1798295551683.jpg',
    category: 'Formal & Festive',
  },
  {
    title: 'Evening Velvet',
    subtitle: 'Deep obsidian tones with antique gold tilla',
    image: '/src/assets/images/product_black_velvet_1798295552622.jpg',
    category: 'Evening Velvet',
  },
  {
    title: 'Ready-to-Wear Pret',
    subtitle: 'Breathable cotton lawn crafted for daily grace',
    image: '/src/assets/images/product_lawn_pret_kurta_1798295554395.jpg',
    category: 'Ready-to-Wear',
  },
];

export function HomePage({ products, stores, onNavigate, onAddToCart, onBuyNow }: HomePageProps) {
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 3);

  return (
    <div className="bg-[#FAF8F4]">
      {/* Hero Banner */}
      <section className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-end overflow-hidden bg-[#141311]">
        <SafeImage
          src="/src/assets/images/hero_fashion_campaign_1798295553150.jpg"
          alt="Fashion and Fashion Karachi campaign wearing embroidered ivory silk"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-[center_22%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#141311]/88 via-[#141311]/45 to-[#141311]/15"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20 pt-24">
          <div className="max-w-2xl">
            <p className="text-[12px] tracking-[0.12em] text-[#D8BD85] mb-3 font-medium">
              Karachi, Pakistan · Established 2016
            </p>
            <h1 className="font-serif text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] text-white font-medium">
              Discover Your Style with Fashion and Fashion
            </h1>
            <p className="mt-4 text-[16px] sm:text-[18px] text-[#EDE6DA] leading-relaxed max-w-xl">
              Elegance, Tradition and Modern Fashion Since 2016
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
                className="inline-flex items-center gap-2.5 bg-[#FAF8F4] text-[#141311] px-7 py-3.5 text-[13px] font-semibold hover:bg-[#C8A96B] transition-colors whitespace-nowrap"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', filter: 'new-arrivals' })}
                className="inline-flex items-center gap-2 border border-[#FAF8F4]/70 text-[#FAF8F4] px-6 py-3.5 text-[13px] font-medium hover:bg-[#FAF8F4]/12 transition-colors whitespace-nowrap"
              >
                View New Arrivals
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E8DFD1]">
          <div>
            <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-1.5">Curated Edits</p>
            <h2 className="font-serif text-[32px] sm:text-[38px] leading-tight text-[#141311]">
              Featured Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#141311] hover:text-[#7B5F2B] transition-colors self-start sm:self-auto"
          >
            Browse full catalogue
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {FEATURED_COLLECTIONS.map((col) => (
            <button
              key={col.title}
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: col.category, filter: 'all' })}
              className="group text-left bg-white border border-[#E8DFD1] overflow-hidden flex flex-col"
            >
              <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#F4EFE6]">
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-[25px] text-[#141311] leading-snug group-hover:text-[#7B5F2B] transition-colors">
                    {col.title}
                  </h3>
                  <p className="text-[13px] text-[#575148] mt-1">{col.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#9E7E43] shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="bg-[#F4EFE6] border-y border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-1.5">Most Requested</p>
              <h2 className="font-serif text-[32px] sm:text-[38px] leading-tight text-[#141311]">
                Best-Selling Ensembles
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', filter: 'best-sellers' })}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#141311] hover:text-[#7B5F2B] transition-colors self-start sm:self-auto"
            >
              See all best sellers
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E8DFD1]">
          <div>
            <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-1.5">Seasonal Release</p>
            <h2 className="font-serif text-[32px] sm:text-[38px] leading-tight text-[#141311]">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', filter: 'new-arrivals' })}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#141311] hover:text-[#7B5F2B] transition-colors self-start sm:self-auto"
          >
            View all new arrivals
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {newArrivals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={(slug) => onNavigate({ page: 'product', slug })}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      </section>

      {/* Brand Story & Store Presence Split */}
      <section className="bg-white border-y border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-full overflow-hidden bg-[#F4EFE6]">
            <SafeImage
              src="/src/assets/images/store_karachi_boutique_1798295552942.jpg"
              alt="Fashion and Fashion boutique interior in Karachi"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-2">
              Our Heritage · Since 2016
            </p>
            <h2 className="font-serif text-[34px] sm:text-[40px] leading-[1.12] text-[#141311] mb-5">
              Crafted in Karachi, worn across Pakistan
            </h2>
            <p className="text-[15px] text-[#575148] leading-[1.75] mb-6 max-w-xl">
              Fashion and Fashion was established in 2016 in Karachi, Pakistan, with a vision to
              bring elegance, quality, and style to women&apos;s fashion. Starting from Karachi, the
              brand has grown and expanded its presence with more than five stores across Pakistan.
              Our mission is to make every woman feel confident, beautiful, and stylish.
            </p>

            <div className="grid grid-cols-3 gap-6 py-6 border-y border-[#E8DFD1] mb-8">
              <div>
                <p className="font-serif text-[30px] text-[#141311] leading-none tabular-nums">2016</p>
                <p className="text-[12px] text-[#645D53] mt-1.5">Founded in Karachi</p>
              </div>
              <div>
                <p className="font-serif text-[30px] text-[#141311] leading-none tabular-nums">
                  {stores.length}
                </p>
                <p className="text-[12px] text-[#645D53] mt-1.5">Retail stores</p>
              </div>
              <div>
                <p className="font-serif text-[30px] text-[#141311] leading-none">COD</p>
                <p className="text-[12px] text-[#645D53] mt-1.5">Nationwide delivery</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-[14px] text-[#2B2823] mb-7">
              <MapPin className="h-4 w-4 text-[#9E7E43] shrink-0 mt-0.5" />
              <span>Head Office: Malir, Karachi, Pakistan</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'stores' })}
                className="px-6 py-3 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors"
              >
                Explore Our Stores
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'about' })}
                className="px-6 py-3 text-[13px] font-semibold border border-[#141311] text-[#141311] hover:bg-[#F4EFE6] transition-colors"
              >
                Read Our Story
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mb-10 pb-5 border-b border-[#E8DFD1]">
          <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-1.5">Client Words</p>
          <h2 className="font-serif text-[32px] sm:text-[38px] leading-tight text-[#141311]">
            Trusted by women across Pakistan
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.name}
              className="bg-white border border-[#E8DFD1] p-7 flex flex-col justify-between gap-6"
            >
              <blockquote className="font-serif text-[21px] leading-[1.45] text-[#2B2823]">
                &ldquo;{item.note}&rdquo;
              </blockquote>
              <figcaption className="pt-4 border-t border-[#E8DFD1] text-[13px]">
                <span className="font-semibold text-[#141311] block">{item.name}</span>
                <span className="text-[#645D53]">{item.city}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
