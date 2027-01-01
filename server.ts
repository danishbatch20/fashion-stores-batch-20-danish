import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import {
  ALLOWED_CATEGORIES,
  ALLOWED_ORDER_STATUSES,
  hashPassword,
  isSafeImageUrl,
  loadDatabase,
  normalizePhoneDigits,
  sanitizeColors,
  sanitizeSizes,
  saveDatabase,
  slugify,
  timingSafeStringMatch,
  verifyPasswordHash,
} from './server/store.ts';
import type {
  AdminCustomerSummary,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  PublicOrderTracking,
  StoreLocation,
} from './src/shared/types.ts';

interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
}

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const sessions = new Map<string, AdminSession>();
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function getActiveSession(req: Request): AdminSession | null {
  const token = getBearerToken(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function issueSession(email: string): AdminSession {
  const now = Date.now();
  for (const [key, val] of sessions.entries()) {
    if (val.expiresAt < now) sessions.delete(key);
  }
  const token = crypto.randomBytes(32).toString('hex');
  const session: AdminSession = {
    token,
    email,
    expiresAt: now + SESSION_TTL_MS,
  };
  sessions.set(token, session);
  return session;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = authAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    authAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= 20) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getActiveSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Dashboard.' });
    return;
  }
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPakistanPhone(phone: string): boolean {
  const digits = normalizePhoneDigits(phone);
  return digits.length >= 10 && digits.length <= 14;
}

function detectImageType(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Safe static serving for admin-uploaded product photos
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  // Initialize database on boot
  loadDatabase();

  // ---------------- PUBLIC STOREFRONT ROUTES ----------------

  app.get('/api/bootstrap', (_req, res) => {
    const db = loadDatabase();
    res.json({
      settings: db.settings,
      stores: db.stores,
      products: db.products.filter((p) => p.active),
    });
  });

  app.get('/api/products', (req, res) => {
    const db = loadDatabase();
    let list = db.products.filter((p) => p.active);

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const filter = typeof req.query.filter === 'string' ? req.query.filter.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : '';

    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (filter === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (filter === 'best-sellers') {
      list = list.filter((p) => p.isBestSeller);
    } else if (filter === 'featured') {
      list = list.filter((p) => p.isFeatured);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      );
    }

    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    } else if (sort === 'newest') {
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    res.json({ products: list });
  });

  app.get('/api/stores', (_req, res) => {
    const db = loadDatabase();
    res.json({ stores: db.stores });
  });

  // Authoritative server-side order creation (no client price trust)
  app.post('/api/orders', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid order payload.' });
      return;
    }

    const customerRaw = body.customer as Record<string, unknown> | undefined;
    const itemsRaw = body.items;
    const paymentMethod = body.paymentMethod === 'Cash on Delivery' ? 'Cash on Delivery' : null;

    if (!paymentMethod) {
      res.status(400).json({ error: 'Only Cash on Delivery is currently available.' });
      return;
    }
    if (!customerRaw || typeof customerRaw !== 'object') {
      res.status(400).json({ error: 'Customer delivery details are required.' });
      return;
    }

    const fullName = typeof customerRaw.fullName === 'string' ? customerRaw.fullName.trim() : '';
    const phone = typeof customerRaw.phone === 'string' ? customerRaw.phone.trim() : '';
    const email = typeof customerRaw.email === 'string' ? customerRaw.email.trim().toLowerCase() : '';
    const address = typeof customerRaw.address === 'string' ? customerRaw.address.trim() : '';
    const city = typeof customerRaw.city === 'string' ? customerRaw.city.trim() : '';
    const postalCode = typeof customerRaw.postalCode === 'string' ? customerRaw.postalCode.trim() : '';
    const notes = typeof customerRaw.notes === 'string' ? customerRaw.notes.trim().slice(0, 400) : '';

    if (fullName.length < 3 || fullName.length > 100) {
      res.status(400).json({ error: 'Please enter a valid full name (3–100 characters).' });
      return;
    }
    if (!isValidPakistanPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid mobile number (e.g. 0300-1234567).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (address.length < 8 || address.length > 300) {
      res.status(400).json({ error: 'Please provide your complete street and house/apartment address.' });
      return;
    }
    if (city.length < 2 || city.length > 60) {
      res.status(400).json({ error: 'Please enter or select your city.' });
      return;
    }
    if (!/^[A-Za-z0-9\s-]{4,12}$/.test(postalCode)) {
      res.status(400).json({ error: 'Please enter a valid postal code (e.g. 75080).' });
      return;
    }

    if (!Array.isArray(itemsRaw) || itemsRaw.length === 0 || itemsRaw.length > 30) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const db = loadDatabase();
    const orderItems: OrderItem[] = [];
    const stockDeductions = new Map<string, number>();

    for (const rawItem of itemsRaw) {
      if (typeof rawItem !== 'object' || rawItem === null) {
        res.status(400).json({ error: 'Invalid cart item format.' });
        return;
      }
      const entry = rawItem as Record<string, unknown>;
      const productId = typeof entry.productId === 'string' ? entry.productId.trim() : '';
      const size = typeof entry.size === 'string' ? entry.size.trim() : '';
      const color = typeof entry.color === 'string' ? entry.color.trim().slice(0, 40) : '';
      const quantity = Number(entry.quantity);

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        res.status(400).json({ error: 'Each item quantity must be between 1 and 20.' });
        return;
      }

      const product = db.products.find((p) => p.id === productId && p.active);
      if (!product) {
        res.status(400).json({ error: 'One of the selected items is no longer available.' });
        return;
      }
      if (!product.sizes.includes(size as Product['sizes'][number])) {
        res.status(400).json({ error: `Size "${size}" is not available for ${product.name}.` });
        return;
      }
      const matchedColor =
        product.colors.find((c) => c.name === color)?.name || product.colors[0]?.name || 'Standard';

      const pendingDeduction = (stockDeductions.get(product.id) || 0) + quantity;
      if (pendingDeduction > product.stock) {
        res.status(400).json({
          error: `Only ${product.stock} unit(s) of "${product.name}" are currently in stock.`,
        });
        return;
      }
      stockDeductions.set(product.id, pendingDeduction);

      orderItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        imageUrl: product.imageUrl,
        size: size as Product['sizes'][number],
        color: matchedColor,
        unitPricePkr: product.pricePkr,
        quantity,
        lineTotalPkr: product.pricePkr * quantity,
      });
    }

    const subtotalPkr = orderItems.reduce((sum, item) => sum + item.lineTotalPkr, 0);
    const shippingPkr =
      subtotalPkr >= db.settings.freeShippingThresholdPkr ? 0 : db.settings.flatShippingFeePkr;
    const totalPkr = subtotalPkr + shippingPkr;

    const now = new Date().toISOString();
    const year = new Date().getFullYear();
    const orderNumber = `FAF-${year}-${String(db.orderSequence).padStart(4, '0')}`;
    db.orderSequence += 1;

    const order: Order = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber,
      customer: {
        fullName,
        phone,
        email,
        address,
        city,
        postalCode,
        ...(notes ? { notes } : {}),
      },
      items: orderItems,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      paymentMethod,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    for (const [productId, qty] of stockDeductions.entries()) {
      const product = db.products.find((p) => p.id === productId);
      if (product) {
        product.stock = Math.max(0, product.stock - qty);
        product.updatedAt = now;
      }
    }

    db.orders.unshift(order);
    saveDatabase(db);

    res.status(201).json({ order });
  });

  // Public order tracker requiring matching order number and phone digits (prevents PII scraping)
  app.get('/api/orders/track', (req, res) => {
    const orderNumber =
      typeof req.query.orderNumber === 'string' ? req.query.orderNumber.trim().toUpperCase() : '';
    const phoneInput = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';

    if (!orderNumber || !phoneInput) {
      res.status(400).json({ error: 'Please provide both your order number and mobile number.' });
      return;
    }

    const db = loadDatabase();
    const inputDigits = normalizePhoneDigits(phoneInput);
    const order = db.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);

    if (!order) {
      res.status(404).json({ error: 'No matching order was found. Please check your order number and mobile number.' });
      return;
    }

    const savedDigits = normalizePhoneDigits(order.customer.phone);
    if (
      inputDigits.length < 7 ||
      savedDigits.slice(-7) !== inputDigits.slice(-7)
    ) {
      res.status(404).json({ error: 'No matching order was found. Please check your order number and mobile number.' });
      return;
    }

    const tracking: PublicOrderTracking = {
      orderNumber: order.orderNumber,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      city: order.customer.city,
      paymentMethod: order.paymentMethod,
      subtotalPkr: order.subtotalPkr,
      shippingPkr: order.shippingPkr,
      totalPkr: order.totalPkr,
      items: order.items,
    };

    res.json({ order: tracking });
  });

  app.post('/api/contact', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid contact request.' });
      return;
    }
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone && !isValidPakistanPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number or leave it blank.' });
      return;
    }
    if (subject.length < 2 || subject.length > 120) {
      res.status(400).json({ error: 'Please provide a brief subject.' });
      return;
    }
    if (message.length < 10 || message.length > 2000) {
      res.status(400).json({ error: 'Message must be between 10 and 2,000 characters.' });
      return;
    }

    const db = loadDatabase();
    const inquiry = {
      id: `inq-${crypto.randomUUID()}`,
      fullName,
      email,
      phone,
      subject,
      message,
      status: 'New' as const,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    saveDatabase(db);

    res.status(201).json({ ok: true, id: inquiry.id });
  });

  app.post('/api/newsletter', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = loadDatabase();
    const exists = db.subscribers.some((s) => s.email === email);
    if (!exists) {
      db.subscribers.unshift({
        id: `sub-${crypto.randomUUID()}`,
        email,
        createdAt: new Date().toISOString(),
      });
      saveDatabase(db);
    }

    res.status(201).json({ ok: true, alreadySubscribed: exists });
  });

  // ---------------- ADMIN AUTHENTICATION ROUTES ----------------

  app.get('/api/admin/auth-status', (req, res) => {
    const db = loadDatabase();
    const envPasscode = getEnvAdminPasscode();
    const session = getActiveSession(req);
    const configured = Boolean(envPasscode) || Boolean(db.adminCredential);

    res.json({
      configured,
      usingEnvPasscode: Boolean(envPasscode),
      authenticated: Boolean(session),
      adminEmail: session ? session.email : null,
    });
  });

  // First-run atomic setup (only available when ADMIN_PASSCODE env is unset AND no credential hash exists)
  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please try again later.' });
      return;
    }

    const envPasscode = getEnvAdminPasscode();
    if (envPasscode) {
      res.status(403).json({ error: 'Admin access is already configured via server passcode.' });
      return;
    }

    const db = loadDatabase();
    if (db.adminCredential) {
      res.status(403).json({ error: 'Admin account has already been set up. Please sign in.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const emailRaw = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const email = emailRaw || 'owner@fashionandfashion.pk';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid owner email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    db.adminCredential = {
      email,
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    saveDatabase(db);

    const session = issueSession(email);
    res.status(201).json({
      token: session.token,
      adminEmail: session.email,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter your admin password or passcode.' });
      return;
    }

    const envPasscode = getEnvAdminPasscode();
    const db = loadDatabase();

    if (envPasscode) {
      if (!timingSafeStringMatch(password, envPasscode)) {
        res.status(401).json({ error: 'Incorrect admin passcode.' });
        return;
      }
      const session = issueSession('admin@fashionandfashion.pk');
      res.json({
        token: session.token,
        adminEmail: session.email,
        expiresAt: session.expiresAt,
      });
      return;
    }

    if (!db.adminCredential) {
      res.status(400).json({ error: 'Admin account has not been set up yet.' });
      return;
    }

    const valid = verifyPasswordHash(password, db.adminCredential.salt, db.adminCredential.hash);
    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    const session = issueSession(db.adminCredential.email);
    res.json({
      token: session.token,
      adminEmail: session.email,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // ---------------- PROTECTED ADMIN ROUTES ----------------

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = loadDatabase();

    const customerMap = new Map<string, AdminCustomerSummary>();
    for (const order of db.orders) {
      const key = order.customer.email.toLowerCase();
      const existing = customerMap.get(key);
      if (!existing) {
        customerMap.set(key, {
          email: order.customer.email,
          fullName: order.customer.fullName,
          phone: order.customer.phone,
          city: order.customer.city,
          orderCount: 1,
          totalSpentPkr: order.status === 'Cancelled' ? 0 : order.totalPkr,
          lastOrderAt: order.createdAt,
        });
      } else {
        existing.orderCount += 1;
        if (order.status !== 'Cancelled') {
          existing.totalSpentPkr += order.totalPkr;
        }
        if (order.createdAt > existing.lastOrderAt) {
          existing.lastOrderAt = order.createdAt;
          existing.phone = order.customer.phone;
          existing.city = order.customer.city;
        }
      }
    }

    const totalRevenuePkr = db.orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalPkr, 0);

    const pendingOrdersCount = db.orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Processing',
    ).length;

    const lowStockCount = db.products.filter((p) => p.active && p.stock <= 8).length;

    res.json({
      stats: {
        totalRevenuePkr,
        totalOrders: db.orders.length,
        pendingOrdersCount,
        totalProducts: db.products.length,
        lowStockCount,
        totalCustomers: customerMap.size,
        unreadInquiries: db.inquiries.filter((i) => i.status === 'New').length,
        subscriberCount: db.subscribers.length,
      },
      products: db.products,
      orders: db.orders,
      customers: Array.from(customerMap.values()).sort((a, b) => b.lastOrderAt.localeCompare(a.lastOrderAt)),
      stores: db.stores,
      inquiries: db.inquiries,
      subscribers: db.subscribers,
      settings: db.settings,
    });
  });

  // Safe admin image upload (strict MIME magic bytes + confined uploads dir)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP image.' });
      return;
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image file size must be under 5 MB.' });
      return;
    }

    const detected = detectImageType(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Unsupported or corrupted image file.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}${detected.ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid product data.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const sku = typeof body.sku === 'string' ? body.sku.trim().toUpperCase().slice(0, 24) : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const pricePkr = Math.round(Number(body.pricePkr));
    const compareAtRaw = body.compareAtPkr !== undefined && body.compareAtPkr !== '' && body.compareAtPkr !== null
      ? Math.round(Number(body.compareAtPkr))
      : undefined;
    const stock = Math.round(Number(body.stock));
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const fabricDetails = typeof body.fabricDetails === 'string' ? body.fabricDetails.trim() : '';
    const careInstructions = typeof body.careInstructions === 'string' ? body.careInstructions.trim() : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const sizes = sanitizeSizes(body.sizes);
    const colors = sanitizeColors(body.colors);

    if (name.length < 3 || name.length > 100) {
      res.status(400).json({ error: 'Product name must be 3–100 characters.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category as ProductCategory)) {
      res.status(400).json({ error: 'Please select a valid category.' });
      return;
    }
    if (!Number.isFinite(pricePkr) || pricePkr < 100 || pricePkr > 1000000) {
      res.status(400).json({ error: 'Please enter a valid price in PKR.' });
      return;
    }
    if (!Number.isFinite(stock) || stock < 0 || stock > 10000) {
      res.status(400).json({ error: 'Please enter a valid stock quantity.' });
      return;
    }
    if (!imageUrl || !isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Please upload a product image or enter a valid http(s) image URL.' });
      return;
    }
    if (sizes.length === 0) {
      res.status(400).json({ error: 'Select at least one available size (S, M, L, XL).' });
      return;
    }
    if (description.length < 10 || description.length > 1200) {
      res.status(400).json({ error: 'Product description must be at least 10 characters.' });
      return;
    }

    const db = loadDatabase();
    const now = new Date().toISOString();
    const baseSlug = slugify(name) || `item-${Date.now()}`;
    const slug = db.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const product: Product = {
      id: `prod-${crypto.randomUUID()}`,
      sku: sku || `FAF-${Math.floor(200 + Math.random() * 799)}`,
      slug,
      name,
      category: category as ProductCategory,
      pricePkr,
      ...(compareAtRaw && compareAtRaw > pricePkr ? { compareAtPkr: compareAtRaw } : {}),
      description,
      fabricDetails: fabricDetails || 'Fine Pakistani woven textile with embroidered finish.',
      careInstructions: careInstructions || 'Dry clean recommended.',
      imageUrl,
      gallery: [imageUrl],
      sizes,
      colors: colors.length > 0 ? colors : [{ name: 'Ivory Cream', hex: '#EFE8DA' }],
      stock,
      isFeatured: Boolean(body.isFeatured),
      isBestSeller: Boolean(body.isBestSeller),
      isNewArrival: Boolean(body.isNewArrival),
      active: body.active !== false,
      createdAt: now,
      updatedAt: now,
    };

    db.products.unshift(product);
    saveDatabase(db);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid update payload.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : product.name;
    const sku = typeof body.sku === 'string' ? body.sku.trim().toUpperCase().slice(0, 24) : product.sku;
    const category = typeof body.category === 'string' ? body.category.trim() : product.category;
    const pricePkr = body.pricePkr !== undefined ? Math.round(Number(body.pricePkr)) : product.pricePkr;
    const stock = body.stock !== undefined ? Math.round(Number(body.stock)) : product.stock;
    const description = typeof body.description === 'string' ? body.description.trim() : product.description;
    const fabricDetails = typeof body.fabricDetails === 'string' ? body.fabricDetails.trim() : product.fabricDetails;
    const careInstructions = typeof body.careInstructions === 'string' ? body.careInstructions.trim() : product.careInstructions;
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : product.imageUrl;
    const sizes = body.sizes !== undefined ? sanitizeSizes(body.sizes) : product.sizes;
    const colors = body.colors !== undefined ? sanitizeColors(body.colors) : product.colors;

    if (name.length < 3 || name.length > 100) {
      res.status(400).json({ error: 'Product name must be 3–100 characters.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category as ProductCategory)) {
      res.status(400).json({ error: 'Invalid product category.' });
      return;
    }
    if (!Number.isFinite(pricePkr) || pricePkr < 100 || pricePkr > 1000000) {
      res.status(400).json({ error: 'Invalid price in PKR.' });
      return;
    }
    if (!Number.isFinite(stock) || stock < 0 || stock > 10000) {
      res.status(400).json({ error: 'Invalid stock count.' });
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }
    if (sizes.length === 0) {
      res.status(400).json({ error: 'Select at least one size.' });
      return;
    }

    const compareAtRaw =
      body.compareAtPkr === '' || body.compareAtPkr === null
        ? undefined
        : body.compareAtPkr !== undefined
          ? Math.round(Number(body.compareAtPkr))
          : product.compareAtPkr;

    product.name = name;
    product.sku = sku || product.sku;
    product.category = category as ProductCategory;
    product.pricePkr = pricePkr;
    if (compareAtRaw && compareAtRaw > pricePkr) {
      product.compareAtPkr = compareAtRaw;
    } else {
      delete product.compareAtPkr;
    }
    product.stock = stock;
    product.description = description;
    product.fabricDetails = fabricDetails;
    product.careInstructions = careInstructions;
    product.imageUrl = imageUrl;
    product.gallery = [imageUrl, ...product.gallery.filter((g) => g !== imageUrl)].slice(0, 4);
    product.sizes = sizes;
    product.colors = colors.length > 0 ? colors : product.colors;
    if (typeof body.isFeatured === 'boolean') product.isFeatured = body.isFeatured;
    if (typeof body.isBestSeller === 'boolean') product.isBestSeller = body.isBestSeller;
    if (typeof body.isNewArrival === 'boolean') product.isNewArrival = body.isNewArrival;
    if (typeof body.active === 'boolean') product.active = body.active;
    product.updatedAt = new Date().toISOString();

    saveDatabase(db);
    res.json({ product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = loadDatabase();
    const index = db.products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    db.products.splice(index, 1);
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const status = typeof body?.status === 'string' ? body.status.trim() : '';
    if (!ALLOWED_ORDER_STATUSES.includes(status as OrderStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }

    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    order.status = status as OrderStatus;
    order.updatedAt = new Date().toISOString();
    saveDatabase(db);
    res.json({ order });
  });

  app.put('/api/admin/stores/:id', requireAdmin, (req, res) => {
    const db = loadDatabase();
    const store = db.stores.find((s) => s.id === req.params.id);
    if (!store) {
      res.status(404).json({ error: 'Store not found.' });
      return;
    }
    const body = req.body as Partial<StoreLocation> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid store update payload.' });
      return;
    }

    if (typeof body.name === 'string' && body.name.trim().length >= 3) {
      store.name = body.name.trim().slice(0, 120);
    }
    if (typeof body.city === 'string' && body.city.trim().length >= 2) {
      store.city = body.city.trim().slice(0, 60);
    }
    if (typeof body.region === 'string' && body.region.trim().length >= 2) {
      store.region = body.region.trim().slice(0, 60);
    }
    if (typeof body.address === 'string' && body.address.trim().length >= 5) {
      store.address = body.address.trim().slice(0, 260);
    }
    if (typeof body.phone === 'string' && body.phone.trim().length >= 7) {
      store.phone = body.phone.trim().slice(0, 30);
    }
    if (typeof body.whatsapp === 'string' && body.whatsapp.trim().length >= 7) {
      store.whatsapp = body.whatsapp.trim().slice(0, 30);
    }
    if (typeof body.hours === 'string' && body.hours.trim().length >= 4) {
      store.hours = body.hours.trim().slice(0, 100);
    }
    if (typeof body.isPlaceholderAddress === 'boolean') {
      store.isPlaceholderAddress = body.isPlaceholderAddress;
    }

    saveDatabase(db);
    res.json({ store });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const status = typeof body?.status === 'string' ? body.status.trim() : '';
    if (status !== 'New' && status !== 'Reviewed' && status !== 'Resolved') {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const db = loadDatabase();
    const inquiry = db.inquiries.find((i) => i.id === req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    inquiry.status = status;
    saveDatabase(db);
    res.json({ inquiry });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }
    const db = loadDatabase();
    if (typeof body.announcementText === 'string') {
      db.settings.announcementText = body.announcementText.trim().slice(0, 200);
    }
    if (typeof body.contactPhone === 'string') {
      db.settings.contactPhone = body.contactPhone.trim().slice(0, 40);
    }
    if (typeof body.contactWhatsApp === 'string') {
      db.settings.contactWhatsApp = body.contactWhatsApp.trim().slice(0, 40);
    }
    if (typeof body.contactEmail === 'string' && isValidEmail(body.contactEmail.trim().toLowerCase())) {
      db.settings.contactEmail = body.contactEmail.trim().toLowerCase();
    }
    if (typeof body.headOfficeAddress === 'string') {
      db.settings.headOfficeAddress = body.headOfficeAddress.trim().slice(0, 220);
    }
    if (body.freeShippingThresholdPkr !== undefined) {
      const val = Math.round(Number(body.freeShippingThresholdPkr));
      if (Number.isFinite(val) && val >= 0 && val <= 200000) {
        db.settings.freeShippingThresholdPkr = val;
      }
    }
    if (body.flatShippingFeePkr !== undefined) {
      const val = Math.round(Number(body.flatShippingFeePkr));
      if (Number.isFinite(val) && val >= 0 && val <= 10000) {
        db.settings.flatShippingFeePkr = val;
      }
    }

    saveDatabase(db);
    res.json({ settings: db.settings });
  });

  // Return 404 JSON for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Vite dev middleware in development / static dist in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fashion and Fashion server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
