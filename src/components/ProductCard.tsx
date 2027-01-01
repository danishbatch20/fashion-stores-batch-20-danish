import { useState } from 'react';
import type { Product, ProductSize } from '../shared/types.ts';
import { formatPkr } from '../lib/format.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProductCardProps {
  product: Product;
  onViewProduct: (slug: string) => void;
  onAddToCart: (product: Product, size: ProductSize, color: string, colorHex: string, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, size: ProductSize, color: string, colorHex: string) => void;
}

export function ProductCard({ product, onViewProduct, onAddToCart, onBuyNow }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize>(
    product.sizes.includes('M') ? 'M' : product.sizes[0] || 'M',
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const selectedColor = product.colors[selectedColorIdx] || {
    name: 'Ivory Cream',
    hex: '#EFE8DA',
  };

  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E8DFD1] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Image Container */}
      <button
        type="button"
        onClick={() => onViewProduct(product.slug)}
        className="relative w-full aspect-[3/4] overflow-hidden bg-[#F4EFE6] text-left block"
      >
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {outOfStock && (
          <div className="absolute inset-0 bg-[#141311]/55 flex items-center justify-center">
            <span className="text-[12px] tracking-[0.08em] text-white font-medium">Sold Out</span>
          </div>
        )}
      </button>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#645D53]">
          <span className="truncate">{product.category}</span>
          <span className="shrink-0 text-[#7B5F2B]">
            {product.isNewArrival
              ? 'New Arrival'
              : product.isBestSeller
                ? 'Best Seller'
                : product.sku}
          </span>
        </div>

        {/* Title & Price */}
        <div>
          <button
            type="button"
            onClick={() => onViewProduct(product.slug)}
            className="text-left w-full"
          >
            <h3 className="font-serif text-[22px] leading-snug text-[#141311] group-hover:text-[#7B5F2B] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </button>
          <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
            <span className="text-[15px] font-semibold text-[#141311]">
              {formatPkr(product.pricePkr)}
            </span>
            {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
              <span className="text-[13px] text-[#8A8275] line-through">
                {formatPkr(product.compareAtPkr)}
              </span>
            )}
          </div>
        </div>

        {/* Short description */}
        <p className="text-[13px] text-[#575148] leading-relaxed line-clamp-2">
          {product.description}
        </p>

        {/* Sizes & Colors */}
        <div className="pt-2 border-t border-[#E8DFD1]/80 flex flex-wrap items-center justify-between gap-3 mt-auto">
          <div className="flex items-center gap-1" role="group" aria-label={`Select size for ${product.name}`}>
            {(['S', 'M', 'L', 'XL'] as ProductSize[]).map((size) => {
              const available = product.sizes.includes(size);
              const active = selectedSize === size && available;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(size)}
                  className={`w-7 h-7 text-[11px] font-medium transition-colors border ${
                    active
                      ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                      : available
                        ? 'bg-transparent text-[#2B2823] border-[#D6CBB8] hover:border-[#141311]'
                        : 'bg-[#F4EFE6] text-[#B0A798] border-[#E8DFD1] line-through cursor-not-allowed'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label={`Select color for ${product.name}`}>
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                title={color.name}
                aria-label={color.name}
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-5 h-5 rounded-full p-[2px] border transition-colors ${
                  selectedColorIdx === idx ? 'border-[#141311]' : 'border-[#D6CBB8] hover:border-[#9E7E43]'
                }`}
              >
                <span
                  className="block w-full h-full rounded-full"
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="pt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product, selectedSize, selectedColor.name, selectedColor.hex, true)}
            className="py-2.5 px-3 text-[12px] font-semibold border border-[#141311] text-[#141311] hover:bg-[#141311] hover:text-[#FAF8F4] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            Add to Cart
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onBuyNow(product, selectedSize, selectedColor.name, selectedColor.hex)}
            className="py-2.5 px-3 text-[12px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#7B5F2B] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
