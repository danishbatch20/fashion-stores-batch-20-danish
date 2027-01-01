import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import type { BrandSettings } from '../shared/types.ts';
import { api } from '../lib/api.ts';
import { buildWhatsAppUrl, isValidHttpUrl } from '../lib/format.ts';

interface ContactPageProps {
  settings: BrandSettings;
}

export function ContactPage({ settings }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    setSubmitting(true);
    try {
      await api.submitContact({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <section className="bg-[#F4EFE6] border-b border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-2">Client Care</p>
          <h1 className="font-serif text-[40px] sm:text-[50px] leading-none text-[#141311]">
            Contact Us
          </h1>
          <p className="text-[14px] text-[#575148] mt-3 max-w-xl">
            For sizing guidance, order assistance, bridal consultations, or store inquiries, reach our Karachi team below.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Direct Channels */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-[#E8DFD1] p-7 space-y-6">
            <h2 className="font-serif text-[28px] text-[#141311]">Head Office &amp; Inquiries</h2>
            <div className="space-y-4 text-[14px] text-[#2B2823]">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#9E7E43] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311]">Head Office</p>
                  <p className="text-[#575148]">{settings.headOfficeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#9E7E43] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311]">Phone (Placeholder)</p>
                  <p className="text-[#575148] tabular-nums">{settings.contactPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#9E7E43] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311]">Email (Placeholder)</p>
                  <p className="text-[#575148]">{settings.contactEmail}</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                settings.contactWhatsApp,
                'Hello Fashion and Fashion, I have an inquiry.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#7B5F2B] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>

            <div className="pt-4 border-t border-[#E8DFD1] flex items-center gap-5 text-[13px] text-[#575148]">
              {isValidHttpUrl(settings.instagramUrl) && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#141311] underline underline-offset-4"
                >
                  Instagram
                </a>
              )}
              {isValidHttpUrl(settings.facebookUrl) && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#141311] underline underline-offset-4"
                >
                  Facebook
                </a>
              )}
              {isValidHttpUrl(settings.tiktokUrl) && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#141311] underline underline-offset-4"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#E8DFD1] p-7 sm:p-9">
          <h2 className="font-serif text-[30px] text-[#141311] mb-2">Send Us a Message</h2>
          <p className="text-[13px] text-[#645D53] mb-6">
            Messages are saved directly to our client care desk and reviewed in the Admin Dashboard.
          </p>

          {sent && (
            <div className="mb-6 p-4 bg-[#F4EFE6] border border-[#D6CBB8] flex items-start gap-3 text-[13px] text-[#141311]">
              <CheckCircle2 className="h-5 w-5 text-[#7B5F2B] shrink-0 mt-0.5" />
              <span>Thank you for reaching out. Your inquiry has been received by our Karachi team.</span>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-6 p-4 bg-[#FDF2F0] border border-[#E8BDB7] text-[13px] text-[#8E2B20]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-name" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                />
              </div>
              <div>
                <label htmlFor="cnt-email" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Email Address *
                </label>
                <input
                  id="cnt-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-phone" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  id="cnt-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                />
              </div>
              <div>
                <label htmlFor="cnt-subject" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                  Subject *
                </label>
                <input
                  id="cnt-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry, sizing, store stock..."
                  className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cnt-message" className="block text-[12px] font-medium text-[#2B2823] mb-1.5">
                Message *
              </label>
              <textarea
                id="cnt-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we assist you today?"
                className="w-full px-3.5 py-2.5 border border-[#D6CBB8] text-[14px] focus:outline-none focus:border-[#141311] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3.5 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#7B5F2B] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
