import { ArrowLeft, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductSize } from '../shared/types.ts';
import { formatPkr } from '../lib/format.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  freeShippingThresholdPkr: number;
  onBack: () => void;
  onViewProduct: (slug: string) => void;
  onAddToCart: (
    product: Product,
    size: ProductSize,
    color: string,
    colorHex: string,
    openDrawer?: boolean,
    quantity?: number,
  ) => void;
  onBuyNow: (
    product: Product,
    size: ProductSize,
    color: string,
    colorHex: string,
    quantity?: number,
  ) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  freeShippingThresholdPkr,
  onBack,
  onViewProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const gallery = product.gallery?.length ? product.gallery : [product.imageUrl];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedSize, setSelectedSize] = useState<ProductSize>(
    product.sizes.includes('M') ? 'M' : product.sizes[0] || 'M',
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const selectedColor = product.colors[selectedColorIdx] || {
    name: 'Ivory Cream',
    hex: '#EFE8DA',
  };
  const outOfStock = product.stock <= 0;

  return (
    <div className="bg-[#FAF8F4]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[13px] text-[#575148] hover:text-[#141311] mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collections
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="w-full aspect-[3/4] max-h-[760px] overflow-hidden bg-[#F4EFE6] border border-[#E8DFD1]">
              <SafeImage
                src={activeImage}
                alt={product.name}
                loading="eager"
                className="w-full h-full object-cover object-top"
              />
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((imgUrl) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-20 aspect-[3/4] shrink-0 overflow-hidden border transition-colors ${
                      activeImage === imgUrl ? 'border-[#141311]' : 'border-[#E8DFD1] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${product.name} preview`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-white border border-[#E8DFD1] p-6 sm:p-8">
            <div className="flex items-center justify-between text-[12px] text-[#645D53]">
              <span>{product.category}</span>
              <span className="tabular-nums">SKU: {product.sku}</span>
            </div>

            <div>
              <h1 className="font-serif text-[34px] sm:text-[38px] leading-[1.1] text-[#141311]">
                {product.name}
              </h1>
              <div className="mt-3 flex items-baseline gap-3 tabular-nums">
                <span className="text-[22px] font-semibold text-[#141311]">
                  {formatPkr(product.pricePkr)}
                </span>
                {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
                  <span className="text-[15px] text-[#8A8275] line-through">
                    {formatPkr(product.compareAtPkr)}
                  </span>
                )}
              </div>
              <p className="text-[12px] mt-1.5 text-[#7B5F2B]">
                {outOfStock
                  ? 'Currently out of stock'
                  : product.stock <= 6
                    ? `Only ${product.stock} pieces left in inventory`
                    : 'In stock · Ready to dispatch'}
              </p>
            </div>

            <p className="text-[14px] text-[#575148] leading-[1.7]">{product.description}</p>

            {/* Size Selector */}
            <div>
              <p className="text-[12px] font-semibold text-[#141311] mb-2.5">
                Select Size <span className="text-[#7B5F2B] font-normal">· {selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {(['S', 'M', 'L', 'XL'] as ProductSize[]).map((size) => {
                  const available = product.sizes.includes(size);
                  const active = selectedSize === size && available;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[56px] py-2.5 px-4 text-[13px] font-medium border transition-colors ${
                        active
                          ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                          : available
                            ? 'bg-transparent text-[#141311] border-[#D6CBB8] hover:border-[#141311]'
                            : 'bg-[#F4EFE6] text-[#B0A798] border-[#E8DFD1] line-through cursor-not-allowed'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Selector */}
            <div>
              <p className="text-[12px] font-semibold text-[#141311] mb-2.5">
                Color <span className="text-[#645D53] font-normal">· {selectedColor.name}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 border text-[12px] transition-colors ${
                      selectedColorIdx === idx
                        ? 'border-[#141311] text-[#141311] font-medium'
                        : 'border-[#D6CBB8] text-[#575148] hover:border-[#9E7E43]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#141311]/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <p className="text-[12px] font-semibold text-[#141311] mb-2.5">Quantity</p>
              <div className="inline-flex items-center border border-[#D6CBB8]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#F4EFE6] transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-[14px] font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), Math.min(20, q + 1)))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#F4EFE6] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  onAddToCart(product, selectedSize, selectedColor.name, selectedColor.hex, true, quantity)
                }
                className="w-full py-3.5 text-[13px] font-semibold border border-[#141311] text-[#141311] hover:bg-[#141311] hover:text-[#FAF8F4] transition-colors disabled:opacity-45"
              >
                Add to Cart
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  onBuyNow(product, selectedSize, selectedColor.name, selectedColor.hex, quantity)
                }
                className="w-full py-3.5 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#7B5F2B] transition-colors disabled:opacity-45"
              >
                Buy Now — Cash on Delivery
              </button>
            </div>

            {/* Service Notes */}
            <div className="pt-4 border-t border-[#E8DFD1] space-y-3 text-[13px] text-[#575148]">
              <div className="flex items-start gap-2.5">
                <Truck className="h-4 w-4 text-[#9E7E43] shrink-0 mt-0.5" />
                <span>
                  Complimentary shipping over {formatPkr(freeShippingThresholdPkr)}. Nationwide dispatch in 2–5 working days.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#9E7E43] shrink-0 mt-0.5" />
                <span>Cash on Delivery available across all major cities in Pakistan.</span>
              </div>
            </div>

            {/* Fabric & Care */}
            <div className="pt-4 border-t border-[#E8DFD1] space-y-3 text-[13px]">
              <div>
                <h2 className="font-semibold text-[#141311] mb-1">Fabric Details</h2>
                <p className="text-[#575148] leading-relaxed">{product.fabricDetails}</p>
              </div>
              <div>
                <h2 className="font-semibold text-[#141311] mb-1">Care Instructions</h2>
                <p className="text-[#575148] leading-relaxed">{product.careInstructions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E8DFD1]">
            <h2 className="font-serif text-[32px] text-[#141311] mb-8">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {relatedProducts.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewProduct(item.slug)}
                  className="text-left group bg-white border border-[#E8DFD1] overflow-hidden"
                >
                  <div className="aspect-[3/4] bg-[#F4EFE6] overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[12px] text-[#645D53]">{item.category}</p>
                    <h3 className="font-serif text-[22px] text-[#141311] mt-1">{item.name}</h3>
                    <p className="text-[14px] font-semibold text-[#141311] mt-1 tabular-nums">
                      {formatPkr(item.pricePkr)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
