import { ArrowLeft, CheckCircle2, Lock, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import type { CartItem, Order } from '../shared/types.ts';
import type { AppRoute } from '../components/Header.tsx';
import { api } from '../lib/api.ts';
import { PAKISTAN_CITIES, formatPkr, formatShortDate } from '../lib/format.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface CheckoutPageProps {
  items: CartItem[];
  freeShippingThresholdPkr: number;
  flatShippingFeePkr: number;
  onOrderComplete: (order: Order) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({
  items,
  freeShippingThresholdPkr,
  flatShippingFeePkr,
  onOrderComplete,
  onNavigate,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Karachi');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.quantity, 0);
  const shipping = items.length === 0 || subtotal >= freeShippingThresholdPkr ? 0 : flatShippingFeePkr;
  const total = subtotal + shipping;

  const validateClient = (): string | null => {
    if (fullName.trim().length < 3) return 'Please enter your full name.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 14) {
      return 'Please enter a valid mobile number (e.g. 0300-1234567).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (address.trim().length < 8) {
      return 'Please enter your complete delivery address including house/street details.';
    }
    if (city.trim().length < 2) {
      return 'Please select or enter your city.';
    }
    if (!/^[A-Za-z0-9\s-]{4,12}$/.test(postalCode.trim())) {
      return 'Please enter a valid postal code (e.g. 75080).';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationErr = validateClient();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    try {
      const { order } = await api.placeOrder({
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          notes: notes.trim() || undefined,
        },
        items: items.map((item) => ({
          productId: item.productId,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        paymentMethod: 'Cash on Delivery',
      });
      setConfirmedOrder(order);
      onOrderComplete(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not complete your order right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#FAF8F4] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white border border-[#E8DFD1] p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#7B5F2B] mb-4">
            <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
            <span className="text-[12px] tracking-[0.08em] font-semibold">Order Confirmed</span>
          </div>
          <h1 className="font-serif text-[36px] sm:text-[42px] leading-tight text-[#141311]">
            Thank you, {confirmedOrder.customer.fullName.split(' ')[0]}
          </h1>
          <p className="text-[14px] text-[#575148] mt-3 leading-relaxed">
            Your order has been saved in our system and is awaiting confirmation from our Karachi dispatch team. Please keep your order number for tracking.
          </p>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-[#E8DFD1] text-[13px]">
            <div>
              <p className="text-[#645D53] text-[12px]">Order Number</p>
              <p className="font-semibold text-[#141311] tabular-nums mt-0.5">
                {confirmedOrder.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-[#645D53] text-[12px]">Date</p>
              <p className="font-medium text-[#141311] mt-0.5">
                {formatShortDate(confirmedOrder.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-[#645D53] text-[12px]">Payment</p>
              <p className="font-medium text-[#141311] mt-0.5">{confirmedOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-[#645D53] text-[12px]">Status</p>
              <p className="font-medium text-[#7B5F2B] mt-0.5">{confirmedOrder.status}</p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-[12px] font-semibold tracking-[0.06em] text-[#645D53] mb-3">
              Items Ordered
            </h2>
            <ul className="divide-y divide-[#E8DFD1]">
              {confirmedOrder.items.map((item, idx) => (
                <li key={`${item.productId}-${idx}`} className="py-3 flex items-center justify-between gap-4 text-[14px]">
                  <div>
                    <p className="font-medium text-[#141311]">{item.name}</p>
                    <p className="text-[12px] text-[#645D53]">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[#141311]">
                    {formatPkr(item.lineTotalPkr)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8DFD1] space-y-2 text-[14px]">
            <div className="flex justify-between text-[#575148]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPkr(confirmedOrder.subtotalPkr)}</span>
            </div>
            <div className="flex justify-between text-[#575148]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {confirmedOrder.shippingPkr === 0
                  ? 'Complimentary'
                  : formatPkr(confirmedOrder.shippingPkr)}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-[16px] font-semibold text-[#141311]">
              <span>Total Due on Delivery</span>
              <span className="font-serif text-[26px] tabular-nums">
                {formatPkr(confirmedOrder.totalPkr)}
              </span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#F4EFE6] text-[13px] text-[#2B2823]">
            <p className="font-semibold mb-1">Delivery Address</p>
            <p>
              {confirmedOrder.customer.address}, {confirmedOrder.customer.city}{' '}
              {confirmedOrder.customer.postalCode}
            </p>
            <p className="text-[#575148] mt-1">
              Phone: {confirmedOrder.customer.phone} · Email: {confirmedOrder.customer.email}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
              className="px-6 py-3 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'track-order' })}
              className="px-6 py-3 text-[13px] font-semibold border border-[#141311] text-[#141311] hover:bg-[#F4EFE6] transition-colors"
            >
              Track Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#FAF8F4] py-24 px-4 text-center">
        <ShoppingBag className="h-10 w-10 text-[#9E7E43] mx-auto mb-4" strokeWidth={1.25} />
        <h1 className="font-serif text-[34px] text-[#141311] mb-2">Your bag is empty</h1>
        <p className="text-[14px] text-[#645D53] mb-6">
          Add an ensemble to your shopping bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
          className="px-7 py-3 text-[13px] font-semibold bg-[#141311] text-[#FAF8F4] hover:bg-[#2B2823] transition-colors"
        >
          Explore Collections
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1220px] mx-auto">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
          className="inline-flex items-center gap-2 text-[13px] text-[#575148] hover:text-[#141311] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </button>

        <h1 className="font-serif text-[38px] sm:text-[44px] leading-none text-[#141311] mb-10">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Delivery Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#E8DFD1] p-6 sm:p-8 space-y-6"
            noValidate
          >
            <div>
              <h2 className="font-serif text-[26px] text-[#141311] mb-1">Delivery Details</h2>
              <p className="text-[13px] text-[#645D53]">
                All fields are verified before order placement. Prices are finalized by our server.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-4 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ayesha Siddiqui"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-address" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  id="chk-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Apartment number, street, block, area, nearby landmark"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311] resize-none"
                />
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  City *
                </label>
                <input
                  id="chk-city"
                  list="pakistan-cities"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Karachi"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
                <datalist id="pakistan-cities">
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="chk-postal" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Postal Code *
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="75080"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-notes" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Order Notes (Optional)
                </label>
                <input
                  id="chk-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window or instructions"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] text-[#141311] focus:outline-none focus:border-[#141311]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="pt-4 border-t border-[#E8DFD1] space-y-3">
              <h2 className="font-serif text-[26px] text-[#141311]">Payment Method</h2>
              <label className="flex items-start gap-3 p-4 border border-[#141311] bg-[#FAF8F4] cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked
                  readOnly
                  className="mt-1 accent-[#141311]"
                />
                <div>
                  <span className="text-[14px] font-semibold text-[#141311] block">
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-[12px] text-[#575148]">
                    Pay in Pakistani Rupees when your parcel arrives at your doorstep anywhere in Pakistan.
                  </span>
                </div>
              </label>
              <div className="flex items-center justify-between p-4 border border-[#E8DFD1] bg-[#F4EFE6]/60 text-[#8A8275] text-[13px]">
                <span>Bank Transfer &amp; Card Payments</span>
                <span className="text-[12px]">Coming Soon</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#141311] text-[#FAF8F4] text-[14px] font-semibold hover:bg-[#7B5F2B] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Placing Your Order...' : `Confirm Order — ${formatPkr(total)}`}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E8DFD1] p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="font-serif text-[26px] text-[#141311] pb-4 border-b border-[#E8DFD1]">
              Order Summary
            </h2>
            <ul className="divide-y divide-[#E8DFD1] max-h-[380px] overflow-y-auto">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="py-4 flex items-center gap-4"
                >
                  <div className="w-16 aspect-[3/4] shrink-0 overflow-hidden bg-[#F4EFE6]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-[18px] text-[#141311] truncate">{item.name}</p>
                    <p className="text-[12px] text-[#645D53]">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#141311] tabular-nums shrink-0">
                    {formatPkr(item.pricePkr * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 pt-4 border-t border-[#E8DFD1] space-y-2.5 text-[14px]">
              <div className="flex justify-between text-[#575148]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#141311]">
                  {formatPkr(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#575148]">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-[#141311]">
                  {shipping === 0 ? 'Complimentary' : formatPkr(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E8DFD1] items-baseline">
                <span className="font-semibold text-[#141311]">Total</span>
                <span className="font-serif text-[28px] font-semibold text-[#141311] tabular-nums">
                  {formatPkr(total)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
