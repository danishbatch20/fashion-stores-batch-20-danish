import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../shared/types.ts';
import { formatPkr } from '../lib/format.ts';
import { SafeImage } from './SafeImage.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  freeShippingThresholdPkr: number;
  flatShippingFeePkr: number;
  onClose: () => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export function CartDrawer({
  open,
  items,
  freeShippingThresholdPkr,
  flatShippingFeePkr,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onContinueShopping,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
  const shipping = items.length === 0 || subtotal >= freeShippingThresholdPkr ? 0 : flatShippingFeePkr;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, freeShippingThresholdPkr - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="absolute inset-0 bg-[#141311]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-[440px] h-full bg-[#FAF8F4] border-l border-[#E8DFD1] flex flex-col">
        <div className="px-6 py-5 border-b border-[#E8DFD1] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-[26px] leading-none text-[#141311]">Shopping Bag</h2>
            <p className="text-[12px] text-[#645D53] mt-1 tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-[#141311] hover:text-[#7B5F2B] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F4EFE6] border-b border-[#E8DFD1] text-[12px] text-[#2B2823]">
            {remainingForFree === 0 ? (
              <span>Your order qualifies for complimentary nationwide shipping.</span>
            ) : (
              <span>
                Add <strong className="tabular-nums font-semibold">{formatPkr(remainingForFree)}</strong> more for complimentary nationwide shipping.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[#9E7E43] mb-4" strokeWidth={1.2} />
              <h3 className="font-serif text-[24px] text-[#141311] mb-2">Your bag is empty</h3>
              <p className="text-[14px] text-[#645D53] max-w-[260px] mb-6">
                Explore our new arrivals, festive formals, and signature ready-to-wear ensembles.
              </p>
              <button
                type="button"
                onClick={onContinueShopping}
                className="px-6 py-3 text-[13px] font-medium bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8DFD1]">
              {items.map((item, idx) => (
                <li key={`${item.productId}-${item.size}-${item.color}`} className="py-5 first:pt-0 flex gap-4">
                  <div className="w-[84px] aspect-[3/4] shrink-0 overflow-hidden bg-[#F4EFE6]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-[19px] leading-snug text-[#141311] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#645D53] hover:text-[#9C2F24] transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-[12px] text-[#645D53] mt-1">
                        Size {item.size} <span aria-hidden="true">·</span> {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3">
                      <div className="inline-flex items-center border border-[#D6CBB8] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#141311] hover:bg-[#F4EFE6] transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-[13px] font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(idx, Math.min(item.maxStock || 20, item.quantity + 1))
                          }
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#141311] hover:bg-[#F4EFE6] transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-[14px] font-semibold text-[#141311] tabular-nums">
                        {formatPkr(item.pricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E8DFD1] bg-white px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-[13px] text-[#575148]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#141311]">{formatPkr(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[13px] text-[#575148]">
              <span>Nationwide Shipping</span>
              <span className="tabular-nums font-medium text-[#141311]">
                {shipping === 0 ? 'Complimentary' : formatPkr(shipping)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#E8DFD1] flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#141311]">Total</span>
              <span className="font-serif text-[24px] font-semibold text-[#141311] tabular-nums">
                {formatPkr(total)}
              </span>
            </div>
            <p className="text-[12px] text-[#645D53]">
              Cash on Delivery available nationwide across Pakistan.
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#2B2823] transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
