import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  BrandSettings,
  ContactInquiry,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductColor,
  ProductSize,
  StoreLocation,
} from '../src/shared/types.ts';

export interface AdminCredential {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  products: Product[];
  orders: Order[];
  stores: StoreLocation[];
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  settings: BrandSettings;
  adminCredential: AdminCredential | null;
  orderSequence: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const ALLOWED_CATEGORIES: ProductCategory[] = [
  'Ready-to-Wear',
  'Formal & Festive',
  'Couture',
  'Evening Velvet',
  'Unstitched',
];

export const ALLOWED_SIZES: ProductSize[] = ['S', 'M', 'L', 'XL'];

export const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function createSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();

  const products: Product[] = [
    {
      id: 'prod-noor-ivory-organza',
      sku: 'FAF-101',
      slug: 'noor-ivory-embroidered-organza',
      name: 'Noor Ivory Embroidered Organza',
      category: 'Formal & Festive',
      pricePkr: 24500,
      compareAtPkr: 28000,
      description:
        'A three-piece ivory organza ensemble intricately embroidered with muted champagne resham and antique gold threadwork along the neckline, scalloped daman, and cuffs. Paired with raw silk straight trousers and a sheer scalloped organza dupatta.',
      fabricDetails: 'Pure organza kameez with soft lawn slip, raw silk trousers, scalloped organza dupatta.',
      careInstructions: 'Dry clean only. Steam lightly from reverse side and store wrapped in muslin.',
      imageUrl: '/src/assets/images/product_ivory_organza_1798295551683.jpg',
      gallery: [
        '/src/assets/images/product_ivory_organza_1798295551683.jpg',
        '/src/assets/images/hero_fashion_campaign_1798295553150.jpg',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Ivory Gold', hex: '#F3ECE0' },
        { name: 'Warm Cream', hex: '#EAE0CE' },
      ],
      stock: 18,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-shab-obsidian-velvet',
      sku: 'FAF-102',
      slug: 'shab-obsidian-velvet-ensemble',
      name: 'Shab Obsidian Velvet Ensemble',
      category: 'Evening Velvet',
      pricePkr: 32900,
      compareAtPkr: 36500,
      description:
        'Tailored from plush jet-black micro velvet with restrained antique gold tilla embroidery framing the band collar, cuffs, and hemline. Completed with matching velvet trousers and an airy black organza dupatta trimmed in gold.',
      fabricDetails: 'Premium micro velvet 9000 kameez and trousers, bordered organza dupatta.',
      careInstructions: 'Specialist dry clean only. Do not iron directly over velvet pile or tilla borders.',
      imageUrl: '/src/assets/images/product_black_velvet_1798295552622.jpg',
      gallery: ['/src/assets/images/product_black_velvet_1798295552622.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Obsidian Black', hex: '#181715' },
        { name: 'Deep Charcoal', hex: '#2F2C27' },
      ],
      stock: 12,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-mehr-champagne-peshwas',
      sku: 'FAF-103',
      slug: 'mehr-champagne-silk-peshwas',
      name: 'Mehr Champagne Silk Peshwas',
      category: 'Couture',
      pricePkr: 42500,
      description:
        'A floor-grazing panelled peshwas crafted in sand beige raw silk, finished with hand-laid gota, fine gold sequins, and zari borders around the bodice and hem. Styled with a gossamer tissue dupatta for effortless evening movement.',
      fabricDetails: 'Pure sand silk panelled peshwas, hand-embellished neckline and hem, tissue silk dupatta.',
      careInstructions: 'Dry clean only. Hang on padded hanger away from direct sunlight.',
      imageUrl: '/src/assets/images/product_beige_festive_1798295554563.jpg',
      gallery: ['/src/assets/images/product_beige_festive_1798295554563.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Champagne Sand', hex: '#D8C5A5' },
        { name: 'Soft Pearl', hex: '#EFE8DA' },
      ],
      stock: 9,
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-saher-taupe-lawn-pret',
      sku: 'FAF-104',
      slug: 'saher-taupe-embroidered-lawn-pret',
      name: 'Saher Taupe Embroidered Lawn Pret',
      category: 'Ready-to-Wear',
      pricePkr: 11800,
      compareAtPkr: 13500,
      description:
        'Designed for Karachi summers and refined daytime gatherings, this breathable taupe cotton lawn kurta features ivory botanical embroidery along the neckline and sleeves, balanced with crisp wide-leg ecru trousers and a printed chiffon dupatta.',
      fabricDetails: 'Combed Egyptian cotton lawn kurta, cotton-sateen wide-leg trousers, silk-feel chiffon dupatta.',
      careInstructions: 'Gentle cold hand wash separately or dry clean. Warm iron on reverse.',
      imageUrl: '/src/assets/images/product_lawn_pret_kurta_1798295554395.jpg',
      gallery: ['/src/assets/images/product_lawn_pret_kurta_1798295554395.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Warm Taupe', hex: '#B4A28E' },
        { name: 'Ecru Stone', hex: '#E4DACB' },
      ],
      stock: 28,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-zoya-zardozi-couture',
      sku: 'FAF-105',
      slug: 'zoya-karachi-heritage-raw-silk',
      name: 'Zoya Karachi Heritage Raw Silk',
      category: 'Couture',
      pricePkr: 48500,
      description:
        'Our signature Karachi atelier silhouette celebrating ten years of Fashion and Fashion. Ivory raw silk layered with delicate antique zardozi borders, tailored straight trousers, and a full-length embroidered organza wrap.',
      fabricDetails: 'Hand-loomed raw silk kameez and trousers, zardozi embroidered organza dupatta.',
      careInstructions: 'Dry clean only. Store flat in breathable cotton garment bag.',
      imageUrl: '/src/assets/images/hero_fashion_campaign_1798295553150.jpg',
      gallery: [
        '/src/assets/images/hero_fashion_campaign_1798295553150.jpg',
        '/src/assets/images/product_ivory_organza_1798295551683.jpg',
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Heritage Ivory', hex: '#F0E9DC' },
        { name: 'Antique Gold', hex: '#C2A875' },
      ],
      stock: 6,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-ayra-unstitched-festive',
      sku: 'FAF-106',
      slug: 'ayra-unstitched-silk-edition',
      name: 'Ayra Unstitched Silk Edition',
      category: 'Unstitched',
      pricePkr: 15900,
      description:
        'Three-piece unstitched luxury silk edit curated for bespoke tailoring. Includes embroidered neckline motif, organza lace trims, dyed silk trouser fabric, and a luminous woven tissue dupatta in muted champagne hues.',
      fabricDetails: '2.75m embroidered raw silk shirt, 2.5m dyed silk trouser, 2.5m zari tissue dupatta.',
      careInstructions: 'Dry clean after tailoring. Keep away from moisture and perfume sprays.',
      imageUrl: '/src/assets/images/product_beige_festive_1798295554563.jpg',
      gallery: ['/src/assets/images/product_beige_festive_1798295554563.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Muted Champagne', hex: '#D8C7AB' },
        { name: 'Alabaster', hex: '#F4F0E8' },
      ],
      stock: 22,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const stores: StoreLocation[] = [
    {
      id: 'store-malir-hq',
      name: 'Fashion and Fashion — Head Office & Flagship',
      city: 'Karachi',
      region: 'Sindh',
      address: 'Head Office, Malir, Karachi, Pakistan (Update exact street/plaza number in Admin)',
      phone: '+92 300 0000001',
      whatsapp: '+923000000001',
      hours: 'Mon–Sun: 11:30 AM – 10:00 PM',
      isFlagship: true,
      isPlaceholderAddress: true,
      imageUrl: '/src/assets/images/store_karachi_boutique_1798295552942.jpg',
      note: 'Our founding headquarters, private couture consultations, and full ready-to-wear collection.',
    },
    {
      id: 'store-clifton-khi',
      name: 'Clifton Boulevard Boutique',
      city: 'Karachi',
      region: 'Sindh',
      address: 'Plot 14-C, Block 4, Clifton, Karachi, Pakistan (Placeholder — editable)',
      phone: '+92 300 0000002',
      whatsapp: '+923000000002',
      hours: 'Mon–Sun: 12:00 PM – 10:30 PM',
      isFlagship: false,
      isPlaceholderAddress: true,
      imageUrl: '/src/assets/images/store_karachi_boutique_1798295552942.jpg',
      note: 'Formal, festive, and evening couture salon.',
    },
    {
      id: 'store-tariq-road-khi',
      name: 'Tariq Road Atelier',
      city: 'Karachi',
      region: 'Sindh',
      address: 'Main Tariq Road Commercial Area, PECHS, Karachi, Pakistan (Placeholder — editable)',
      phone: '+92 300 0000003',
      whatsapp: '+923000000003',
      hours: 'Mon–Sun: 12:00 PM – 10:30 PM',
      isFlagship: false,
      isPlaceholderAddress: true,
      note: 'Ready-to-wear pret, unstitched editions, and seasonal drops.',
    },
    {
      id: 'store-gulberg-lhr',
      name: 'MM Alam Road Salon',
      city: 'Lahore',
      region: 'Punjab',
      address: 'Suite 2, MM Alam Road, Gulberg III, Lahore, Pakistan (Placeholder — editable)',
      phone: '+92 300 0000004',
      whatsapp: '+923000000004',
      hours: 'Mon–Sun: 12:00 PM – 10:00 PM',
      isFlagship: false,
      isPlaceholderAddress: true,
      note: 'Full bridal, velvet formal, and seasonal pret showcase.',
    },
    {
      id: 'store-f7-isb',
      name: 'F-7 Markaz Gallery',
      city: 'Islamabad',
      region: 'Federal Capital',
      address: 'Jinnah Super Market, F-7 Markaz, Islamabad, Pakistan (Placeholder — editable)',
      phone: '+92 300 0000005',
      whatsapp: '+923000000005',
      hours: 'Mon–Sun: 11:30 AM – 9:30 PM',
      isFlagship: false,
      isPlaceholderAddress: true,
      note: 'Curated formal edits and ready-to-wear staples.',
    },
    {
      id: 'store-saddar-rwp',
      name: 'Saddar Heritage Showroom',
      city: 'Rawalpindi',
      region: 'Punjab',
      address: 'Bank Road, Saddar, Rawalpindi, Pakistan (Placeholder — editable)',
      phone: '+92 300 0000006',
      whatsapp: '+923000000006',
      hours: 'Mon–Sun: 11:30 AM – 9:30 PM',
      isFlagship: false,
      isPlaceholderAddress: true,
      note: 'Seasonal unstitched collections and everyday pret.',
    },
  ];

  const settings: BrandSettings = {
    announcementText: 'Complimentary nationwide shipping on orders over PKR 15,000 · Cash on Delivery across Pakistan',
    freeShippingThresholdPkr: 15000,
    flatShippingFeePkr: 350,
    contactPhone: '+92 300 0000000',
    contactWhatsApp: '+923000000000',
    contactEmail: 'care@fashionandfashion.pk',
    headOfficeAddress: 'Head Office, Malir, Karachi, Pakistan',
    instagramUrl: 'https://instagram.com/fashionandfashionpk',
    facebookUrl: 'https://facebook.com/fashionandfashionpk',
    tiktokUrl: 'https://tiktok.com/@fashionandfashionpk',
  };

  return {
    products,
    orders: [],
    stores,
    inquiries: [],
    subscribers: [],
    settings,
    adminCredential: null,
    orderSequence: 1001,
  };
}

let cachedDb: DatabaseSchema | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDatabase(): DatabaseSchema {
  if (cachedDb) {
    return cachedDb;
  }
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const seeded = createSeedDatabase();
    saveDatabase(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as DatabaseSchema;
  cachedDb = parsed;
  return parsed;
}

export function saveDatabase(db: DatabaseSchema): void {
  ensureDataDir();
  const tempPath = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_FILE);
  cachedDb = db;
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasswordHash(password: string, salt: string, expectedHash: string): boolean {
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function timingSafeStringMatch(input: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(input).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeColors(raw: unknown): ProductColor[] {
  if (!Array.isArray(raw)) return [];
  const hexRegex = /^#[0-9a-fA-F]{6}$/;
  const out: ProductColor[] = [];
  for (const item of raw.slice(0, 8)) {
    if (typeof item !== 'object' || item === null) continue;
    const obj = item as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 40) : '';
    const hex = typeof obj.hex === 'string' ? obj.hex.trim() : '';
    if (name && hexRegex.test(hex)) {
      out.push({ name, hex });
    }
  }
  return out;
}

export function sanitizeSizes(raw: unknown): ProductSize[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<ProductSize>(ALLOWED_SIZES);
  const out: ProductSize[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string' && valid.has(entry as ProductSize)) {
      if (!out.includes(entry as ProductSize)) {
        out.push(entry as ProductSize);
      }
    }
  }
  return out;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}
