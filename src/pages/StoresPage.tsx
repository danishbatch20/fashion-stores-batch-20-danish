import { Clock, MapPin, Phone } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { StoreLocation } from '../shared/types.ts';
import { buildWhatsAppUrl } from '../lib/format.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface StoresPageProps {
  stores: StoreLocation[];
}

export function StoresPage({ stores }: StoresPageProps) {
  const cities = useMemo(() => ['All Cities', ...Array.from(new Set(stores.map((s) => s.city)))], [stores]);
  const [selectedCity, setSelectedCity] = useState('All Cities');

  const visibleStores = useMemo(
    () => (selectedCity === 'All Cities' ? stores : stores.filter((s) => s.city === selectedCity)),
    [stores, selectedCity],
  );

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <section className="bg-[#F4EFE6] border-b border-[#E8DFD1]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-[12px] tracking-[0.08em] text-[#7B5F2B] mb-2">
            Retail Presence · {stores.length} Locations
          </p>
          <h1 className="font-serif text-[40px] sm:text-[50px] leading-none text-[#141311]">
            Our Stores Across Pakistan
          </h1>
          <p className="text-[14px] text-[#575148] mt-3 max-w-2xl leading-relaxed">
            Visit Fashion and Fashion in person to explore seasonal fabrics, embroidered formals, and private styling consultations. Store details marked as placeholder can be updated directly from the Owner Admin Dashboard.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* City filter tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-8 border-b border-[#E8DFD1]">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 text-[12px] font-medium border transition-colors ${
                selectedCity === city
                  ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                  : 'bg-white text-[#575148] border-[#D6CBB8] hover:border-[#141311] hover:text-[#141311]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Store Cards */}
        <div className="pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {visibleStores.map((store) => (
            <article key={store.id} className="bg-white border border-[#E8DFD1] flex flex-col">
              <div className="aspect-[16/10] bg-[#F4EFE6] overflow-hidden">
                <SafeImage
                  src={store.imageUrl || '/src/assets/images/store_karachi_boutique_1798295552942.jpg'}
                  alt={`${store.name} interior`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[12px] text-[#645D53]">
                  <span>
                    {store.city}, {store.region}
                  </span>
                  {store.isFlagship && <span className="text-[#7B5F2B] font-medium">Head Office</span>}
                </div>

                <h2 className="font-serif text-[25px] leading-snug text-[#141311]">
                  {store.name}
                </h2>

                {store.note && (
                  <p className="text-[13px] text-[#575148] leading-relaxed">{store.note}</p>
                )}

                <div className="space-y-2.5 pt-2 text-[13px] text-[#2B2823] mt-auto">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#9E7E43] shrink-0 mt-0.5" />
                    <span>{store.address}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#9E7E43] shrink-0" />
                    <span className="tabular-nums">{store.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#9E7E43] shrink-0" />
                    <span>{store.hours}</span>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-[#E8DFD1] flex gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      store.whatsapp,
                      `Hello Fashion and Fashion (${store.name}), I would like to check availability.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center py-2.5 px-4 bg-[#141311] text-[#FAF8F4] text-[12px] font-semibold hover:bg-[#7B5F2B] transition-colors"
                  >
                    WhatsApp Store
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
