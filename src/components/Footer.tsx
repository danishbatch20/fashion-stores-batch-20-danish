import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import type { BrandSettings } from '../shared/types.ts';
import type { AppRoute } from './Header.tsx';
import { api } from '../lib/api.ts';
import { buildWhatsAppUrl, isValidHttpUrl } from '../lib/format.ts';

interface FooterProps {
  settings: BrandSettings;
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: 'err', text: 'Please enter your email address.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.subscribeNewsletter(email.trim());
      setFeedback({
        type: 'ok',
        text: res.alreadySubscribed
          ? 'You are already subscribed to our seasonal dispatches.'
          : 'Thank you for subscribing to Fashion and Fashion.',
      });
      setEmail('');
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to subscribe right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#141311] text-[#F4EFE6] border-t border-[#2B2823]">
      {/* Newsletter Band */}
      <div className="border-b border-[#2B2823]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-[12px] tracking-[0.08em] text-[#C8A96B] mb-2">
              Private Dispatch
            </p>
            <h2 className="font-serif text-[30px] sm:text-[34px] leading-tight text-white font-medium">
              Seasonal drops and boutique previews
            </h2>
            <p className="text-[14px] text-[#BFB6A7] mt-2 leading-relaxed">
              Receive early access to new Karachi atelier releases, festive formals, and in-store appointments.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full max-w-md">
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-[#1E1C18] border border-[#3B362E] px-4 py-3 text-[14px] text-white placeholder:text-[#8E8577] focus:outline-none focus:border-[#C8A96B]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 bg-[#C8A96B] text-[#141311] px-6 py-3 text-[13px] font-semibold hover:bg-[#D8BD85] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {submitting ? 'Joining...' : 'Subscribe'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {feedback && (
              <p
                className={`mt-2.5 text-[13px] ${
                  feedback.type === 'ok' ? 'text-[#C8A96B]' : 'text-[#F09A8E]'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="font-serif text-[26px] text-white font-semibold mb-3">
            Fashion and Fashion
          </h3>
          <p className="text-[14px] text-[#BFB6A7] leading-relaxed mb-4">
            Elegance, tradition, and modern Pakistani women&apos;s fashion crafted since 2016 in Karachi.
          </p>
          <p className="text-[13px] text-[#E8DFD1]">{settings.headOfficeAddress}</p>
        </div>

        <div>
          <h4 className="text-[12px] tracking-[0.08em] text-[#C8A96B] mb-4">Shop</h4>
          <ul className="space-y-2.5 text-[14px] text-[#D6CBB8]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', filter: 'new-arrivals' })}
                className="hover:text-white transition-colors"
              >
                New Arrivals
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', filter: 'best-sellers' })}
                className="hover:text-white transition-colors"
              >
                Best Sellers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'Formal & Festive', filter: 'all' })}
                className="hover:text-white transition-colors"
              >
                Formal &amp; Festive
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'Ready-to-Wear', filter: 'all' })}
                className="hover:text-white transition-colors"
              >
                Ready-to-Wear
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'Couture', filter: 'all' })}
                className="hover:text-white transition-colors"
              >
                Couture
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[12px] tracking-[0.08em] text-[#C8A96B] mb-4">Client Care</h4>
          <ul className="space-y-2.5 text-[14px] text-[#D6CBB8]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'track-order' })}
                className="hover:text-white transition-colors"
              >
                Track Your Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'about' })}
                className="hover:text-white transition-colors"
              >
                About Our Brand
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'stores' })}
                className="hover:text-white transition-colors"
              >
                Our Stores Across Pakistan
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="hover:text-white transition-colors"
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[12px] tracking-[0.08em] text-[#C8A96B] mb-4">Connect</h4>
          <div className="space-y-2 text-[14px] text-[#D6CBB8]">
            <p>{settings.contactPhone}</p>
            <p>{settings.contactEmail}</p>
            <a
              href={buildWhatsAppUrl(
                settings.contactWhatsApp,
                'Hello Fashion and Fashion, I would like assistance with an order.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-[#C8A96B] hover:text-white underline underline-offset-4 transition-colors pt-1"
            >
              Chat on WhatsApp
            </a>
            <div className="flex items-center gap-4 pt-3 text-[13px] text-[#BFB6A7]">
              {isValidHttpUrl(settings.instagramUrl) && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {isValidHttpUrl(settings.facebookUrl) && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Facebook
                </a>
              )}
              {isValidHttpUrl(settings.tiktokUrl) && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#2B2823]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#9E9586]">
          <p>© {new Date().getFullYear()} Fashion and Fashion · Karachi, Pakistan · Est. 2016</p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'admin' })}
            className="inline-flex items-center gap-1.5 text-[#BFB6A7] hover:text-[#C8A96B] transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            Owner Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
