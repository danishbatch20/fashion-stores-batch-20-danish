import { Package, Search } from 'lucide-react';
import { useState } from 'react';
import type { PublicOrderTracking } from '../shared/types.ts';
import { api } from '../lib/api.ts';
import { formatPkr, formatShortDate } from '../lib/format.ts';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicOrderTracking | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!orderNumber.trim() || !phone.trim()) {
      setError('Please enter both your order number and the mobile number used at checkout.');
      return;
    }
    setLoading(true);
    try {
      const { order } = await api.trackOrder(orderNumber.trim(), phone.trim());
      setResult(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to find that order. Please double-check your details.',
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = result ? STATUS_STEPS.indexOf(result.status) : -1;

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-2">Client Care</p>
        <h1 className="font-serif text-[40px] sm:text-[46px] leading-tight text-[#141311]">
          Track Your Order
        </h1>
        <p className="text-[14px] text-[#575148] mt-2 mb-8">
          Enter your order number (for example, FAF-2026-1001) and the mobile number used during checkout to verify live order status.
        </p>

        <form onSubmit={handleTrack} className="bg-white border border-[#E8DFD1] p-6 sm:p-8 space-y-4">
          {error && (
            <div role="alert" className="p-3.5 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="trk-num" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                Order Number
              </label>
              <input
                id="trk-num"
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="FAF-2026-1001"
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
              />
            </div>
            <div>
              <label htmlFor="trk-phone" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                Mobile Number
              </label>
              <input
                id="trk-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#2B2823] transition-colors disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {result && (
          <div className="mt-8 bg-white border border-[#E8DFD1] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8DFD1]">
              <div>
                <p className="text-[12px] text-[#645D53]">Order Reference</p>
                <h2 className="font-serif text-[28px] text-[#141311] tabular-nums">
                  {result.orderNumber}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-[12px] text-[#645D53]">Current Status</p>
                <p className="text-[15px] font-semibold text-[#7B5F2B]">{result.status}</p>
              </div>
            </div>

            {result.status !== 'Cancelled' ? (
              <div className="grid grid-cols-5 gap-2 text-center">
                {STATUS_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div key={step} className="space-y-2">
                      <div
                        className={`h-1.5 w-full ${completed ? 'bg-[#9E7E43]' : 'bg-[#E8DFD1]'}`}
                      />
                      <p
                        className={`text-[11px] sm:text-[12px] ${
                          completed ? 'text-[#141311] font-semibold' : 'text-[#8A8275]'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 bg-[#FDF2F0] text-[13px] text-[#8E2B20]">
                This order was cancelled. Please contact our client care team for any assistance.
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[13px] pt-2">
              <div>
                <p className="text-[#645D53]">Placed On</p>
                <p className="text-[#141311] font-medium mt-0.5">{formatShortDate(result.createdAt)}</p>
              </div>
              <div>
                <p className="text-[#645D53]">Destination City</p>
                <p className="text-[#141311] font-medium mt-0.5">{result.city}</p>
              </div>
              <div>
                <p className="text-[#645D53]">Order Total</p>
                <p className="text-[#141311] font-semibold tabular-nums mt-0.5">
                  {formatPkr(result.totalPkr)}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DFD1]">
              <h3 className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#645D53] mb-3">
                <Package className="h-4 w-4 text-[#9E7E43]" />
                Items in Parcel
              </h3>
              <ul className="divide-y divide-[#E8DFD1]">
                {result.items.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="py-2.5 flex justify-between gap-4 text-[14px]">
                    <span className="text-[#141311]">
                      {item.name} <span className="text-[#645D53] text-[12px]">({item.size}, {item.color} × {item.quantity})</span>
                    </span>
                    <span className="tabular-nums font-medium">{formatPkr(item.lineTotalPkr)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
