import { MapPin } from 'lucide-react';
import type { AppRoute } from '../components/Header.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface AboutPageProps {
  storeCount: number;
  onNavigate: (route: AppRoute) => void;
}

const MILESTONES = [
  {
    year: '2016',
    title: 'Founded in Karachi',
    detail:
      'Fashion and Fashion launched its first atelier in Karachi with a small seasonal edit focused on refined tailoring and pure Pakistani fabrics.',
  },
  {
    year: '2019',
    title: 'Head Office in Malir',
    detail:
      'We established our central design studio, warehousing, and head office in Malir, Karachi, uniting textile curation and customer care under one roof.',
  },
  {
    year: '2022',
    title: 'Expanding Across Pakistan',
    detail:
      'Growing demand led to physical retail boutiques extending across Karachi, Lahore, Islamabad, and Rawalpindi.',
  },
  {
    year: 'Today',
    title: 'Modern Digital Flagship',
    detail:
      'With more than five stores nationwide, our online store brings seasonal pret, festive formals, and couture straight to your doorstep.',
  },
];

export function AboutPage({ storeCount, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-[#FAF8F4]">
      {/* Banner */}
      <section className="relative w-full h-[380px] sm:h-[440px] flex items-end overflow-hidden bg-[#141311]">
        <SafeImage
          src="/src/assets/images/store_karachi_boutique_1798295552942.jpg"
          alt="Fashion and Fashion boutique showroom"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#141311]/85 via-[#141311]/40 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <p className="text-[12px] tracking-[0.1em] text-[#D8BD85] mb-2">Our Brand Story</p>
          <h1 className="font-serif text-[42px] sm:text-[54px] leading-none text-white">
            About Fashion and Fashion
          </h1>
        </div>
      </section>

      {/* Core Narrative */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B]">Established 2016 · Karachi</p>
          <h2 className="font-serif text-[34px] sm:text-[42px] leading-[1.12] text-[#141311]">
            Elegance rooted in Pakistani craft
          </h2>
          <p className="text-[16px] text-[#2B2823] leading-[1.8]">
            Fashion and Fashion was established in 2016 in Karachi, Pakistan, with a vision to bring elegance, quality, and style to women&apos;s fashion. Starting from Karachi, the brand has grown and expanded its presence with more than five stores across Pakistan. Our mission is to make every woman feel confident, beautiful, and stylish.
          </p>
          <p className="text-[15px] text-[#575148] leading-[1.8]">
            Every silhouette is conceived at our studio with careful attention to drape, breathable seasonal textiles, and balanced embroidery—so each outfit moves seamlessly from intimate gatherings to celebratory evenings.
          </p>
          <div className="pt-4 flex items-center gap-2.5 text-[14px] text-[#141311] font-medium">
            <MapPin className="h-4 w-4 text-[#9E7E43]" />
            <span>Head Office: Malir, Karachi, Pakistan</span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[3/4] overflow-hidden bg-[#F4EFE6] border border-[#E8DFD1]">
            <SafeImage
              src="/src/assets/images/product_ivory_organza_1798295551683.jpg"
              alt="Signature ivory organza ensemble by Fashion and Fashion"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Numbers Strip */}
      <section className="bg-[#F4EFE6] border-y border-[#E8DFD1]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div>
            <p className="font-serif text-[44px] leading-none text-[#141311] tabular-nums">2016</p>
            <p className="text-[13px] text-[#575148] mt-2">Year founded in Karachi, Pakistan</p>
          </div>
          <div>
            <p className="font-serif text-[44px] leading-none text-[#141311] tabular-nums">
              {storeCount}+
            </p>
            <p className="text-[13px] text-[#575148] mt-2">Physical boutiques across Pakistan</p>
          </div>
          <div>
            <p className="font-serif text-[44px] leading-none text-[#141311]">S – XL</p>
            <p className="text-[13px] text-[#575148] mt-2">Tailored ready-to-wear sizing</p>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="font-serif text-[34px] text-[#141311] mb-10 pb-4 border-b border-[#E8DFD1]">
          Our Journey
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {MILESTONES.map((item) => (
            <div key={item.year} className="space-y-2.5">
              <p className="font-serif text-[30px] text-[#9E7E43] tabular-nums leading-none">
                {item.year}
              </p>
              <h3 className="text-[15px] font-semibold text-[#141311]">{item.title}</h3>
              <p className="text-[14px] text-[#575148] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-10 border-t border-[#E8DFD1] flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', filter: 'all' })}
            className="px-6 py-3 bg-[#141311] text-[#FAF8F4] text-[13px] font-semibold hover:bg-[#2B2823] transition-colors"
          >
            Shop the Collection
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'stores' })}
            className="px-6 py-3 border border-[#141311] text-[#141311] text-[13px] font-semibold hover:bg-[#F4EFE6] transition-colors"
          >
            Visit Our Stores
          </button>
        </div>
      </section>
    </div>
  );
}
