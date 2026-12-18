const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const db = require('./db');
const { seedDatabase } = require('./seed');
const { syncToSupabase, updateInSupabase } = require('./supabase');
const {
  getEnvConfig,
  getIntegrationStatus,
  createRazorpayOrder,
  verifyRazorpaySignature,
  createStripePaymentIntent,
  dispatchWhatsAppCloudAlert,
  dispatchEmailReceipt,
} = require('./integrations');

seedDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 5050;
const WHATSAPP_NUMBER = (process.env.WHATSAPP_BUSINESS_NUMBER || '919876543210').replace(/\D/g, '');
const STORE_NAME = process.env.STORE_NAME || 'PhoolVatika Floral & Events';

app.use(cors());
app.use(express.json());

function generateCode(prefix) {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${rand}`;
}

function buildWhatsAppUrl(messageText) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;
}

const CUSTOM_BOUQUET_PRICING = {
  sizes: {
    compact: { label: 'Compact (8 Stems)', price: 299 },
    classic: { label: 'Classic (15 Stems)', price: 499 },
    grand: { label: 'Grand (24 Stems)', price: 799 },
    royal: { label: 'Royal (36 Stems)', price: 1199 },
  },
  flowers: {
    red_roses: { label: 'Red Roses', price: 0, image: '/images/hero-bouquet.jpg' },
    pink_roses: { label: 'Pink Roses', price: 40, image: '/images/bouquet-pink-roses.jpg' },
    white_roses: { label: 'White Roses', price: 40, image: '/images/bouquet-white-roses.jpg' },
    purple_orchids: { label: 'Purple Orchids', price: 140, image: '/images/bouquet-purple-orchids.jpg' },
    blush_peonies: { label: 'Blush Peonies', price: 160, image: '/images/bouquet-pastel-peony.jpg' },
    sunflowers: { label: 'Golden Sunflowers', price: 80, image: '/images/bouquet-sunflower-joy.jpg' },
    mogra: { label: 'Fragrant Mogra', price: 60, image: '/images/bouquet-mogra-jasmine.jpg' },
    babys_breath: { label: "Baby's Breath & Eucalyptus", price: 70, image: '/images/bouquet-babys-breath.jpg' },
  },
  wraps: {
    kraft: { label: 'Kraft Artisan Paper', price: 0 },
    sage: { label: 'Pastel Sage Sheet', price: 30 },
    silk: { label: 'Blush Silk Wrap', price: 50 },
    vase: { label: 'Clear Glass Vase', price: 180 },
    gift_box: { label: 'Emerald Keepsake Box', price: 220 },
  },
  addons: {
    card: { label: 'Greeting Card', price: 25 },
    chocolates: { label: 'Chocolates (4 pcs)', price: 180 },
    bento_cake: { label: '350g Bento Cake', price: 349 },
  },
};

function calculateDiscount(promoRow, subtotal) {
  if (!promoRow || !promoRow.active) return 0;
  if (subtotal < promoRow.min_order) return 0;
  if (promoRow.discount_type === 'percent') {
    return Math.round((subtotal * promoRow.discount_value) / 100);
  }
  return Math.min(subtotal, promoRow.discount_value);
}

function normalizeContact(raw) {
  const s = String(raw || '').trim();
  if (s.includes('@')) return s.toLowerCase();
  const digits = s.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length >= 7 && digits.length <= 15 && /^\+?[\d\s\-()]+$/.test(s)) return digits;
  return s.toLowerCase();
}

function validateStrongPassword(password) {
  const pw = String(password || '');
  if (pw.length < 8) return { valid: false, error: 'Password must be at least 8 characters long.' };
  if (!/[A-Z]/.test(pw)) return { valid: false, error: 'Password must include at least 1 uppercase letter (A-Z).' };
  if (!/[a-z]/.test(pw)) return { valid: false, error: 'Password must include at least 1 lowercase letter (a-z).' };
  if (!/[0-9]/.test(pw)) return { valid: false, error: 'Password must include at least 1 number (0-9).' };
  if (!/[^A-Za-z0-9]/.test(pw)) {
    return { valid: false, error: 'Password must include at least 1 special character (e.g. !@#$%).' };
  }
  return { valid: true };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = String(storedHash || '').split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    store: STORE_NAME,
    whatsappNumber: WHATSAPP_NUMBER,
    paymentMode: process.env.PAYMENT_MODE || 'sandbox',
  });
});

app.get('/api/config', (_req, res) => {
  const envCfg = getEnvConfig();
  res.json({
    storeName: STORE_NAME,
    whatsappNumber: WHATSAPP_NUMBER,
    googleMapsUrl: envCfg.googleMapsUrl,
    instagramUrl: envCfg.instagramUrl,
    razorpayEnabled: Boolean(envCfg.razorpayKeyId && envCfg.razorpayKeySecret),
    stripeEnabled: Boolean(envCfg.stripeSecretKey),
    currency: 'INR',
    currencySymbol: '₹',
    paymentModes: ['upi', 'card', 'netbanking', 'cod'],
    freeDeliveryThreshold: 499,
    standardDeliveryFee: 49,
    serviceCity: 'Lucknow',
    serviceAreas: [
      'Gomti Nagar',
      'Hazratganj',
      'Indira Nagar',
      'Aliganj',
      'Alambagh',
      'Mahanagar',
      'Jankipuram',
      'Rajajipuram',
      'Chowk',
      'Aminabad',
      'Ashiyana',
      'Vikas Nagar',
      'Vrindavan Yojana',
      'Sushant Golf City',
    ],
    deliveryOptions: [
      { id: 'morning_puja', label: '6 AM Morning Puja Slot', eta: '6:00 AM – 8:00 AM', fee: 29, freeAbove: 499 },
      { id: 'standard', label: 'Doorstep Same-Day Delivery', eta: '2–3 Hours', fee: 49, freeAbove: 499 },
      { id: 'express', label: 'Express 60-Min Delivery', eta: '45–60 Mins', fee: 79, freeAbove: null },
      { id: 'midnight', label: 'Midnight Surprise (11 PM)', eta: '11:00 PM – 11:59 PM', fee: 149, freeAbove: null },
      { id: 'pickup', label: 'Studio Pickup (Gomti Nagar)', eta: 'Ready in 30 Mins', fee: 0, freeAbove: 0 },
    ],
  });
});

app.post('/api/auth/check', (req, res) => {
  const contact = normalizeContact(req.body?.contact);
  if (!contact || contact.length < 5) {
    return res.status(400).json({ error: 'Please enter a valid phone number or email.' });
  }
  const customer = db.prepare('SELECT customer_code, name, contact FROM customers WHERE contact = ?').get(contact);
  res.json({
    exists: Boolean(customer),
    name: customer ? customer.name : null,
    contact,
  });
});

app.post('/api/auth/signup', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const contact = normalizeContact(req.body?.contact);
  const password = String(req.body?.password || '');

  if (name.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!contact || contact.length < 5) {
    return res.status(400).json({ error: 'Please enter a valid phone number or email.' });
  }

  const existing = db.prepare('SELECT id, name FROM customers WHERE contact = ?').get(contact);
  if (existing) {
    return res.status(409).json({
      code: 'ACCOUNT_EXISTS',
      error: 'You are already a registered customer. Please login with your password.',
    });
  }

  const pwCheck = validateStrongPassword(password);
  if (!pwCheck.valid) {
    return res.status(400).json({ code: 'WEAK_PASSWORD', error: pwCheck.error });
  }

  const customerCode = generateCode('CUST');
  const passwordHash = hashPassword(password);
  const defaultAddress = String(req.body?.default_address || '').trim();
  db.prepare(
    'INSERT INTO customers (customer_code, name, contact, password_hash, default_address) VALUES (?, ?, ?, ?, ?)'
  ).run(customerCode, name, contact, passwordHash, defaultAddress);

  const created = db.prepare('SELECT customer_code, name, contact, default_address, created_at FROM customers WHERE customer_code = ?').get(customerCode);
  syncToSupabase('customers', { ...created, password_hash: passwordHash }).catch(() => {});

  res.status(201).json({
    customer: {
      customer_code: created.customer_code,
      name: created.name,
      contact: created.contact,
      default_address: created.default_address || '',
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const contact = normalizeContact(req.body?.contact);
  const password = String(req.body?.password || '');

  if (!contact || contact.length < 5) {
    return res.status(400).json({ error: 'Please enter your phone number or email.' });
  }
  if (!password) {
    return res.status(400).json({ error: 'Please enter your password.' });
  }

  const customer = db.prepare('SELECT customer_code, name, contact, default_address, password_hash FROM customers WHERE contact = ?').get(contact);
  if (!customer) {
    return res.status(404).json({
      code: 'ACCOUNT_NOT_FOUND',
      error: 'No account found with this phone or email. New customers must Sign Up first.',
    });
  }

  if (!verifyPassword(password, customer.password_hash)) {
    return res.status(401).json({
      code: 'INVALID_PASSWORD',
      error: 'Incorrect password. Please check and try again.',
    });
  }

  res.json({
    customer: {
      customer_code: customer.customer_code,
      name: customer.name,
      contact: customer.contact,
      default_address: customer.default_address || '',
    },
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const contact = normalizeContact(req.body?.contact);
  const newPassword = String(req.body?.newPassword || '');

  if (!contact || contact.length < 5) {
    return res.status(400).json({ error: 'Please enter your registered phone number or email.' });
  }

  const customer = db.prepare('SELECT customer_code, name, contact, default_address FROM customers WHERE contact = ?').get(contact);
  if (!customer) {
    return res.status(404).json({
      code: 'ACCOUNT_NOT_FOUND',
      error: 'No registered customer found with this phone or email.',
    });
  }

  const pwCheck = validateStrongPassword(newPassword);
  if (!pwCheck.valid) {
    return res.status(400).json({ code: 'WEAK_PASSWORD', error: pwCheck.error });
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE customers SET password_hash = ? WHERE contact = ?').run(newHash, contact);
  updateInSupabase('customers', { password_hash: newHash }, 'contact', contact).catch(() => {});

  res.json({
    customer: {
      customer_code: customer.customer_code,
      name: customer.name,
      contact: customer.contact,
      default_address: customer.default_address || '',
    },
  });
});

app.patch('/api/auth/profile', (req, res) => {
  const contact = normalizeContact(req.body?.contact);
  const name = String(req.body?.name || '').trim();
  const defaultAddress = String(req.body?.default_address || '').trim();

  if (!contact || contact.length < 5) {
    return res.status(400).json({ error: 'Valid account contact is required.' });
  }
  const existing = db.prepare('SELECT customer_code, name, contact, default_address FROM customers WHERE contact = ?').get(contact);
  if (!existing) {
    return res.status(404).json({ error: 'Customer account not found.' });
  }

  const nextName = name.length >= 2 ? name : existing.name;
  db.prepare('UPDATE customers SET name = ?, default_address = ? WHERE contact = ?').run(nextName, defaultAddress, contact);
  updateInSupabase('customers', { name: nextName }, 'contact', contact).catch(() => {});

  res.json({
    customer: {
      customer_code: existing.customer_code,
      name: nextName,
      contact: existing.contact,
      default_address: defaultAddress,
    },
  });
});

app.get('/api/admin/integrations', (_req, res) => {
  const logs = db.prepare('SELECT * FROM integration_logs ORDER BY id DESC LIMIT 15').all();
  res.json({
    platforms: getIntegrationStatus(),
    logs,
  });
});

app.get('/api/puja-items', (req, res) => {
  const { category, q } = req.query;
  let sql = 'SELECT * FROM puja_items WHERE in_stock = 1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (q && String(q).trim()) {
    sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR contents_info LIKE ?)';
    const term = `%${String(q).trim()}%`;
    params.push(term, term, term, term);
  }
  sql += ' ORDER BY has_box_sizes DESC, id ASC';

  const rows = db.prepare(sql).all(...params).map((row) => ({
    ...row,
    pricing_tiers: JSON.parse(row.pricing_tiers || '[]'),
  }));
  res.json(rows);
});

app.get('/api/products', (req, res) => {
  const { category, q } = req.query;
  let sql = 'SELECT * FROM products WHERE in_stock = 1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (q && String(q).trim()) {
    sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR stems_info LIKE ?)';
    const term = `%${String(q).trim()}%`;
    params.push(term, term, term, term);
  }
  sql += ' ORDER BY is_featured DESC, id ASC';

  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

app.post('/api/products', (req, res) => {
  const { name, category, price, original_price, badge, description, stems_info, image } = req.body;
  if (!name || !category || !price || !description) {
    return res.status(400).json({ error: 'Name, category, price, and description are required.' });
  }
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
  const stmt = db.prepare(`
    INSERT INTO products (slug, name, category, price, original_price, badge, description, stems_info, image, is_featured, in_stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)
  `);
  const info = stmt.run(
    slug,
    name.trim(),
    category.trim(),
    Number(price),
    original_price ? Number(original_price) : null,
    badge || 'New Arrival',
    description.trim(),
    stems_info || 'Fresh Seasonal Stems • Gift Wrap',
    image || '/images/bouquet-pastel-peony.jpg'
  );
  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
  syncToSupabase('products', created).catch(() => {});
  res.status(201).json(created);
});

app.get('/api/events', (req, res) => {
  const { type, q } = req.query;
  let sql = 'SELECT * FROM event_packages WHERE 1=1';
  const params = [];

  if (type && type !== 'All') {
    sql += ' AND event_type = ?';
    params.push(type);
  }
  if (q && String(q).trim()) {
    sql += ' AND (title LIKE ? OR event_type LIKE ? OR highlights LIKE ?)';
    const term = `%${String(q).trim()}%`;
    params.push(term, term, term);
  }
  sql += ' ORDER BY is_popular DESC, id ASC';

  const rows = db.prepare(sql).all(...params).map((row) => ({
    ...row,
    highlights: JSON.parse(row.highlights),
    theme_options: JSON.parse(row.theme_options),
  }));
  res.json(rows);
});

app.post('/api/promos/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, message: 'Enter a promo code.' });
  }
  const promo = db.prepare('SELECT * FROM promo_codes WHERE UPPER(code) = UPPER(?) AND active = 1').get(String(code).trim());
  if (!promo) {
    return res.status(404).json({ valid: false, message: 'Invalid or expired promo code.' });
  }
  const amount = Number(subtotal) || 0;
  if (amount < promo.min_order) {
    return res.status(400).json({
      valid: false,
      message: `Minimum order of ₹${promo.min_order} required for ${promo.code}.`,
    });
  }
  const discount = calculateDiscount(promo, amount);
  res.json({
    valid: true,
    code: promo.code,
    description: promo.description,
    discount,
  });
});

app.post('/api/orders', (req, res) => {
  const {
    customer_name,
    customer_phone,
    customer_email,
    delivery_address,
    city,
    delivery_date,
    delivery_slot,
    is_gift,
    gift_recipient,
    gift_message,
    items,
    promo_code,
    payment_method,
  } = req.body;

  if (!customer_name || !customer_phone || !delivery_address || !delivery_date || !delivery_slot) {
    return res.status(400).json({ error: 'Please complete customer name, phone, address, and delivery slot.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const normalizedCity = String(city || 'Lucknow').trim();
  if (!normalizedCity.toLowerCase().includes('lucknow')) {
    return res.status(400).json({ error: 'Sorry! PhoolVatika currently delivers in Lucknow only.' });
  }

  const productLookup = db.prepare('SELECT * FROM products WHERE id = ?');
  const pujaLookup = db.prepare('SELECT * FROM puja_items WHERE id = ?');
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(1, Math.min(50, Number(item.qty) || 1));
    if (item.item_type === 'puja') {
      const pujaItem = pujaLookup.get(Number(item.id));
      if (!pujaItem) {
        return res.status(400).json({ error: `Puja item #${item.id} not found.` });
      }
      let unitPrice = pujaItem.price;
      let displayName = pujaItem.name;
      if (pujaItem.has_box_sizes) {
        const tiers = JSON.parse(pujaItem.pricing_tiers || '[]');
        const chosenTier =
          tiers.find((t) => String(t.size).toLowerCase() === String(item.box_size || '').toLowerCase()) ||
          tiers[0];
        if (chosenTier) {
          unitPrice = chosenTier.price;
          displayName = `${pujaItem.name} (${chosenTier.weight})`;
        }
      }
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      verifiedItems.push({
        id: pujaItem.id,
        item_type: 'puja',
        box_size: item.box_size || null,
        name: displayName,
        price: unitPrice,
        qty,
        image: pujaItem.image,
        lineTotal,
      });
    } else if (item.item_type === 'custom_bouquet') {
      const spec = item.custom_spec || {};
      const sizeObj = CUSTOM_BOUQUET_PRICING.sizes[spec.sizeId] || CUSTOM_BOUQUET_PRICING.sizes.classic;
      const wrapObj = CUSTOM_BOUQUET_PRICING.wraps[spec.wrapId] || CUSTOM_BOUQUET_PRICING.wraps.kraft;
      const flowerIds = Array.isArray(spec.flowers)
        ? spec.flowers.filter((fid) => CUSTOM_BOUQUET_PRICING.flowers[fid])
        : [];
      if (flowerIds.length === 0) flowerIds.push('red_roses');
      const addonIds = Array.isArray(spec.addons)
        ? spec.addons.filter((aid) => CUSTOM_BOUQUET_PRICING.addons[aid])
        : [];

      const flowersCost = flowerIds.reduce(
        (sum, fid) => sum + CUSTOM_BOUQUET_PRICING.flowers[fid].price,
        0
      );
      const addonsCost = addonIds.reduce(
        (sum, aid) => sum + CUSTOM_BOUQUET_PRICING.addons[aid].price,
        0
      );
      const unitPrice = sizeObj.price + flowersCost + wrapObj.price + addonsCost;
      const flowerNames = flowerIds.map((fid) => CUSTOM_BOUQUET_PRICING.flowers[fid].label).join(', ');
      const ribbonLabel = spec.ribbon ? ` · ${String(spec.ribbon).trim()} Ribbon` : '';
      const addonNames = addonIds.length
        ? ` + ${addonIds.map((aid) => CUSTOM_BOUQUET_PRICING.addons[aid].label).join(', ')}`
        : '';
      const noteText = spec.note && String(spec.note).trim() ? ` [Note: "${String(spec.note).trim()}"]` : '';
      const displayName = `Custom ${sizeObj.label} (${flowerNames} · ${wrapObj.label}${ribbonLabel}${addonNames})${noteText}`;
      const primaryImage = CUSTOM_BOUQUET_PRICING.flowers[flowerIds[0]].image;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      verifiedItems.push({
        id: 0,
        item_type: 'custom_bouquet',
        custom_spec: spec,
        name: displayName,
        price: unitPrice,
        qty,
        image: primaryImage,
        lineTotal,
      });
    } else {
      const product = productLookup.get(Number(item.id));
      if (!product) {
        return res.status(400).json({ error: `Product #${item.id} not found.` });
      }
      const lineTotal = product.price * qty;
      subtotal += lineTotal;
      verifiedItems.push({
        id: product.id,
        item_type: 'product',
        name: product.name,
        price: product.price,
        qty,
        image: product.image,
        lineTotal,
      });
    }
  }

  let discount = 0;
  let appliedPromo = null;
  if (promo_code) {
    const promo = db.prepare('SELECT * FROM promo_codes WHERE UPPER(code) = UPPER(?) AND active = 1').get(String(promo_code).trim());
    if (promo && subtotal >= promo.min_order) {
      discount = calculateDiscount(promo, subtotal);
      appliedPromo = promo.code;
    }
  }

  const deliveryOption = req.body.delivery_option || 'standard';
  const netSubtotal = Math.max(0, subtotal - discount);
  let deliveryFee = netSubtotal >= 499 ? 0 : 49;
  if (deliveryOption === 'pickup') {
    deliveryFee = 0;
  } else if (deliveryOption === 'express') {
    deliveryFee = 79;
  } else if (deliveryOption === 'midnight') {
    deliveryFee = 149;
  } else if (deliveryOption === 'morning_puja') {
    deliveryFee = netSubtotal >= 499 ? 0 : 29;
  }
  const total = netSubtotal + deliveryFee;
  const orderCode = generateCode('PHL');
  const method = payment_method || 'upi';
  const paymentStatus = method === 'cod' ? 'cod_pending' : 'pending';

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_code, customer_name, customer_phone, customer_email, delivery_address, city,
      delivery_date, delivery_slot, is_gift, gift_recipient, gift_message, items_json,
      subtotal, discount, delivery_fee, total, promo_code, payment_method, payment_status, order_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertOrder.run(
    orderCode,
    customer_name.trim(),
    customer_phone.trim(),
    customer_email ? customer_email.trim() : null,
    delivery_address.trim(),
    normalizedCity,
    delivery_date,
    delivery_slot,
    is_gift ? 1 : 0,
    gift_recipient ? gift_recipient.trim() : null,
    gift_message ? gift_message.trim() : null,
    JSON.stringify(verifiedItems),
    subtotal,
    discount,
    deliveryFee,
    total,
    appliedPromo,
    method,
    paymentStatus,
    method === 'cod' ? 'confirmed' : 'awaiting_payment'
  );

  const createdOrder = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(orderCode);
  syncToSupabase('orders', createdOrder).catch(() => {});
  const whatsappText = [
    `🌸 *New Order on ${STORE_NAME}*`,
    `Order ID: *${orderCode}*`,
    `Customer: ${customer_name} (${customer_phone})`,
    `Items:`,
    ...verifiedItems.map((i) => `• ${i.name} x${i.qty} — ₹${i.lineTotal}`),
    discount > 0 ? `Promo (${appliedPromo}): -₹${discount}` : null,
    `Delivery: ${deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}`,
    `*Total Payable: ₹${total}*`,
    `Slot: ${delivery_date} (${delivery_slot})`,
    `Address: ${delivery_address}, ${normalizedCity}`,
    is_gift ? `🎁 Gift For: ${gift_recipient || 'Loved One'} | Note: "${gift_message || 'Warm wishes'}"` : null,
    `Payment Method: ${method.toUpperCase()}`,
  ]
    .filter(Boolean)
    .join('\n');

  res.status(201).json({
    order: { ...createdOrder, items: verifiedItems },
    whatsappUrl: buildWhatsAppUrl(whatsappText),
  });
});

app.post('/api/bookings', (req, res) => {
  const {
    event_type,
    package_id,
    package_title,
    customer_name,
    customer_phone,
    customer_email,
    event_date,
    event_time,
    venue_address,
    guest_count,
    theme_color,
    special_requests,
    pay_advance,
    payment_method,
  } = req.body;

  if (!event_type || !customer_name || !customer_phone || !event_date || !venue_address) {
    return res.status(400).json({ error: 'Event type, contact details, event date, and venue address are required.' });
  }

  let pkg = null;
  if (package_id) {
    pkg = db.prepare('SELECT * FROM event_packages WHERE id = ?').get(Number(package_id));
  }

  const estimatedTotal = pkg ? pkg.base_price : 15000;
  const advanceAmount = pay_advance ? Math.round(estimatedTotal * 0.2) : 0;
  const bookingCode = generateCode('EVT');
  const method = pay_advance ? payment_method || 'upi' : 'whatsapp_quote';

  const insertBooking = db.prepare(`
    INSERT INTO event_bookings (
      booking_code, event_type, package_id, package_title, customer_name, customer_phone,
      customer_email, event_date, event_time, venue_address, guest_count, theme_color,
      estimated_total, advance_amount, special_requests, payment_method, payment_status, booking_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertBooking.run(
    bookingCode,
    event_type,
    pkg ? pkg.id : null,
    pkg ? pkg.title : package_title || `Custom ${event_type} Decoration`,
    customer_name.trim(),
    customer_phone.trim(),
    customer_email ? customer_email.trim() : null,
    event_date,
    event_time || 'Morning Setup',
    venue_address.trim(),
    Number(guest_count) || 80,
    theme_color || 'Ivory & Sage',
    estimatedTotal,
    advanceAmount,
    special_requests ? special_requests.trim() : null,
    method,
    pay_advance ? 'pending' : 'quote_requested',
    pay_advance ? 'awaiting_advance' : 'consultation_scheduled'
  );

  const created = db.prepare('SELECT * FROM event_bookings WHERE booking_code = ?').get(bookingCode);
  syncToSupabase('event_bookings', created).catch(() => {});
  const whatsappText = [
    `✨ *Event Decoration Booking — ${STORE_NAME}*`,
    `Booking ID: *${bookingCode}*`,
    `Event: ${event_type} — ${created.package_title}`,
    `Client: ${customer_name} (${customer_phone})`,
    `Date & Time: ${event_date} (${event_time || 'Flexible'})`,
    `Venue: ${venue_address}`,
    `Guests: ~${created.guest_count} | Theme: ${created.theme_color}`,
    `Estimated Package: ₹${estimatedTotal.toLocaleString('en-IN')}`,
    pay_advance ? `Booking Advance (20%): ₹${advanceAmount.toLocaleString('en-IN')}` : `Mode: Free Venue Consultation & Quote`,
    special_requests ? `Notes: ${special_requests}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  res.status(201).json({
    booking: created,
    whatsappUrl: buildWhatsAppUrl(whatsappText),
  });
});

app.post('/api/payments/create-intent', async (req, res) => {
  const { target_type, target_code, method } = req.body;
  if (!target_type || !target_code) {
    return res.status(400).json({ error: 'target_type and target_code are required.' });
  }

  let amount = 0;
  if (target_type === 'order') {
    const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(target_code);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    amount = order.total;
  } else if (target_type === 'booking') {
    const booking = db.prepare('SELECT * FROM event_bookings WHERE booking_code = ?').get(target_code);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    amount = booking.advance_amount > 0 ? booking.advance_amount : Math.round(booking.estimated_total * 0.2);
  } else if (target_type === 'pass') {
    const pass = db.prepare('SELECT * FROM puja_passes WHERE pass_code = ?').get(target_code);
    if (!pass) return res.status(404).json({ error: 'Puja pass not found.' });
    amount = pass.price;
  } else {
    return res.status(400).json({ error: 'Invalid target_type.' });
  }

  const intentId = generateCode('PAY');
  let gateway = 'sandbox_gateway';
  let gatewayOrderId = null;
  let razorpayKeyId = null;
  let stripeClientSecret = null;

  try {
    const rzp = await createRazorpayOrder({
      amountInINR: amount,
      receipt: target_code,
      notes: { target_type, target_code },
    });
    if (rzp) {
      gateway = 'razorpay';
      gatewayOrderId = rzp.orderId;
      razorpayKeyId = rzp.keyId;
    } else if (method === 'card') {
      const stripe = await createStripePaymentIntent({ amountInINR: amount, receipt: target_code });
      if (stripe) {
        gateway = 'stripe';
        gatewayOrderId = stripe.paymentIntentId;
        stripeClientSecret = stripe.clientSecret;
      }
    }
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }

  db.prepare(`
    INSERT INTO payment_intents (id, target_type, target_code, amount, method, gateway, gateway_order_id, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'created')
  `).run(intentId, target_type, target_code, amount, method || 'upi', gateway, gatewayOrderId);

  res.json({
    intentId,
    amount,
    currency: 'INR',
    upiUri: `upi://pay?pa=phoolvatika@okaxis&pn=${encodeURIComponent(STORE_NAME)}&am=${amount}&cu=INR&tn=${target_code}`,
    gateway,
    gatewayOrderId,
    razorpayKeyId,
    stripeClientSecret,
  });
});

app.post('/api/payments/verify', async (req, res) => {
  const {
    intent_id,
    method,
    account_label,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;
  if (!intent_id) {
    return res.status(400).json({ error: 'intent_id is required.' });
  }

  const intent = db.prepare('SELECT * FROM payment_intents WHERE id = ?').get(intent_id);
  if (!intent) {
    return res.status(404).json({ error: 'Payment intent not found.' });
  }

  if (intent.gateway === 'razorpay') {
    const valid = verifyRazorpaySignature({
      razorpay_order_id: razorpay_order_id || intent.gateway_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });
    if (!valid) {
      return res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
    }
  }

  const txRef =
    razorpay_payment_id ||
    `TXN${Date.now().toString().slice(-8)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  db.prepare(`
    UPDATE payment_intents SET status = 'succeeded', transaction_ref = ?, method = ? WHERE id = ?
  `).run(txRef, method || intent.method, intent_id);

  let record;
  let whatsappUrl;
  let alertMsg = '';
  let customerEmail = null;

  if (intent.target_type === 'order') {
    db.prepare(`
      UPDATE orders SET payment_status = 'paid', payment_ref = ?, payment_method = ?, order_status = 'confirmed'
      WHERE order_code = ?
    `).run(txRef, method || intent.method, intent.target_code);

    const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(intent.target_code);
    updateInSupabase('orders', 'order_code', intent.target_code, {
      payment_status: 'paid',
      payment_ref: txRef,
      payment_method: method || intent.method,
      order_status: 'confirmed',
    }).catch(() => {});
    const items = JSON.parse(order.items_json);
    record = { ...order, items };
    customerEmail = order.customer_email;

    alertMsg = [
      `✅ *Payment Confirmed — ${STORE_NAME}*`,
      `Order ID: *${order.order_code}*`,
      `Transaction Ref: ${txRef}`,
      `Paid: *₹${order.total}* via ${(method || intent.method).toUpperCase()}${account_label ? ` (${account_label})` : ''}`,
      `Items: ${items.map((i) => `${i.name} x${i.qty}`).join(', ')}`,
      `Delivery: ${order.delivery_date} (${order.delivery_slot})`,
      `Address: ${order.delivery_address}`,
    ].join('\n');
    whatsappUrl = buildWhatsAppUrl(alertMsg);
  } else if (intent.target_type === 'booking') {
    db.prepare(`
      UPDATE event_bookings SET payment_status = 'advance_paid', payment_ref = ?, payment_method = ?, booking_status = 'confirmed'
      WHERE booking_code = ?
    `).run(txRef, method || intent.method, intent.target_code);

    record = db.prepare('SELECT * FROM event_bookings WHERE booking_code = ?').get(intent.target_code);
    customerEmail = record.customer_email;
    alertMsg = [
      `✅ *Event Advance Paid — ${STORE_NAME}*`,
      `Booking ID: *${record.booking_code}*`,
      `Event: ${record.event_type} — ${record.package_title}`,
      `Advance Paid: *₹${intent.amount}* (Ref: ${txRef})`,
      `Event Date: ${record.event_date} | Venue: ${record.venue_address}`,
    ].join('\n');
    whatsappUrl = buildWhatsAppUrl(alertMsg);
  } else if (intent.target_type === 'pass') {
    db.prepare(`
      UPDATE puja_passes SET payment_status = 'paid', payment_ref = ?, payment_method = ?, pass_status = 'active'
      WHERE pass_code = ?
    `).run(txRef, method || intent.method, intent.target_code);

    record = db.prepare('SELECT * FROM puja_passes WHERE pass_code = ?').get(intent.target_code);
    alertMsg = [
      `✅ *Monthly Puja Flower Pass Activated — ${STORE_NAME}*`,
      `Pass ID: *${record.pass_code}*`,
      `Plan: ${record.plan_name} (${record.daily_weight}/day)`,
      `Paid: *₹${record.price}/month* (Ref: ${txRef})`,
      `Starts: ${record.start_date} · Morning Slot: ${record.morning_slot}`,
      `Address: ${record.delivery_address}, ${record.city}`,
    ].join('\n');
    whatsappUrl = buildWhatsAppUrl(alertMsg);
  }

  // Non-blocking platform dispatch (Meta WhatsApp Cloud API + Resend Email if configured)
  dispatchWhatsAppCloudAlert({ targetCode: intent.target_code, text: alertMsg }).catch(() => { });
  dispatchEmailReceipt({
    targetCode: intent.target_code,
    to: customerEmail,
    subject: `${STORE_NAME} Confirmation — ${intent.target_code}`,
    html: `<p>${alertMsg.replace(/\n/g, '<br/>')}</p>`,
  }).catch(() => { });

  res.json({
    verified: true,
    transactionRef: txRef,
    gateway: intent.gateway,
    record,
    whatsappUrl,
  });
});

const PUJA_PASS_PLANS = [
  {
    id: 'mandir-mini-250',
    name: 'Daily Mandir Mini Pass',
    daily_weight: '250g',
    price: 999,
    mrp: 1470,
    per_day: 33,
    trial_days: 3,
    badge: '3 Days FREE · 250g/Day',
    includes: [
      'First 3 days FREE trial (33 days total)',
      '250g fresh Genda + Rose Petals daily',
      'Belpatra & Tulsi leaves + free Lucknow delivery',
    ],
  },
  {
    id: 'family-puja-500',
    name: 'Family Puja Medium Pass',
    daily_weight: '500g',
    price: 1899,
    mrp: 2670,
    per_day: 63,
    trial_days: 3,
    badge: 'Most Popular · 3 Days FREE',
    includes: [
      'First 3 days FREE trial (33 days total)',
      '500g Genda + 1 fresh Mala daily',
      'Desi Gulab, Gudhal & Belpatra rotation',
    ],
  },
  {
    id: 'temple-large-1000',
    name: 'Grand Temple & Katha Pass',
    daily_weight: '1kg',
    price: 3499,
    mrp: 4990,
    per_day: 116,
    trial_days: 3,
    badge: 'Best Value · 3 Days FREE',
    includes: [
      'First 3 days FREE trial (33 days total)',
      '1kg fresh Genda + 2 Malas daily',
      'Mogra, Kamal Lotus, Rose & Sacred Leaves',
    ],
  },
];

app.get('/api/puja-passes/plans', (_req, res) => {
  res.json(PUJA_PASS_PLANS);
});

app.get('/api/puja-passes', (_req, res) => {
  const rows = db.prepare('SELECT * FROM puja_passes ORDER BY id DESC LIMIT 50').all();
  res.json(rows);
});

app.post('/api/puja-passes', (req, res) => {
  const {
    plan_id,
    customer_name,
    customer_phone,
    delivery_address,
    city,
    start_date,
    morning_slot,
    flower_preference,
    payment_method,
  } = req.body;

  const plan = PUJA_PASS_PLANS.find((p) => p.id === plan_id);
  if (!plan) {
    return res.status(400).json({ error: 'Selected monthly pass plan not found.' });
  }
  if (!customer_name || !customer_phone || !delivery_address || !start_date) {
    return res.status(400).json({ error: 'Please complete your name, phone, Lucknow address, and start date.' });
  }
  const normalizedCity = String(city || 'Lucknow').trim();
  if (!normalizedCity.toLowerCase().includes('lucknow')) {
    return res.status(400).json({ error: 'Monthly Puja Pass is available in Lucknow only.' });
  }

  const passCode = generateCode('PAS');
  const method = payment_method || 'upi';
  const slot = morning_slot || '6:00 AM - 7:30 AM';
  const pref = flower_preference || 'Daily Mix (Genda, Gulab, Belpatra, Tulsi)';

  db.prepare(`
    INSERT INTO puja_passes (
      pass_code, plan_id, plan_name, daily_weight, price, customer_name, customer_phone,
      delivery_address, city, start_date, morning_slot, flower_preference, payment_method,
      payment_status, pass_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    passCode,
    plan.id,
    plan.name,
    plan.daily_weight,
    plan.price,
    customer_name.trim(),
    customer_phone.trim(),
    delivery_address.trim(),
    normalizedCity,
    start_date,
    slot,
    pref,
    method,
    method === 'whatsapp_pass' ? 'pending' : 'pending',
    method === 'whatsapp_pass' ? 'whatsapp_requested' : 'pending_activation'
  );

  const created = db.prepare('SELECT * FROM puja_passes WHERE pass_code = ?').get(passCode);
  syncToSupabase('puja_passes', created).catch(() => {});
  const whatsappText = [
    `🌸 *Monthly Puja Flower Pass — ${STORE_NAME}*`,
    `Pass ID: *${passCode}*`,
    `Plan: ${plan.name} (${plan.daily_weight}/day · 3 Days FREE + 30 Days)`,
    `Rate: *₹${plan.price}/month* (₹${plan.per_day}/day)`,
    `Subscriber: ${customer_name} (${customer_phone})`,
    `Starts: ${start_date} · Morning Slot: ${slot}`,
    `Flowers: ${pref}`,
    `Address: ${delivery_address}, ${normalizedCity}`,
  ].join('\n');

  res.status(201).json({
    pass: created,
    whatsappUrl: buildWhatsAppUrl(whatsappText),
  });
});

app.get('/api/track/:query', (req, res) => {
  const q = String(req.params.query || '').trim();
  const orders = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_code) = UPPER(?) OR customer_phone = ? ORDER BY id DESC')
    .all(q, q)
    .map((o) => ({ ...o, items: JSON.parse(o.items_json) }));

  const bookings = db
    .prepare('SELECT * FROM event_bookings WHERE UPPER(booking_code) = UPPER(?) OR customer_phone = ? ORDER BY id DESC')
    .all(q, q);

  const passes = db
    .prepare('SELECT * FROM puja_passes WHERE UPPER(pass_code) = UPPER(?) OR customer_phone = ? ORDER BY id DESC')
    .all(q, q);

  res.json({ orders, bookings, passes });
});

app.get('/api/orders', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 50')
    .all()
    .map((o) => ({ ...o, items: JSON.parse(o.items_json) }));
  res.json(rows);
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { order_status } = req.body;
  const allowed = ['awaiting_payment', 'confirmed', 'crafting', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!allowed.includes(order_status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(order_status, Number(req.params.id));
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  res.json({ ...updated, items: JSON.parse(updated.items_json) });
});

app.get('/api/bookings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM event_bookings ORDER BY id DESC LIMIT 50').all();
  res.json(rows);
});

app.patch('/api/bookings/:id/status', (req, res) => {
  const { booking_status } = req.body;
  const allowed = [
    'inquiry_received',
    'consultation_scheduled',
    'awaiting_advance',
    'confirmed',
    'setup_in_progress',
    'completed',
    'cancelled',
  ];
  if (!allowed.includes(booking_status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }
  db.prepare('UPDATE event_bookings SET booking_status = ? WHERE id = ?').run(booking_status, Number(req.params.id));
  const updated = db.prepare('SELECT * FROM event_bookings WHERE id = ?').get(Number(req.params.id));
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  res.json(updated);
});

app.get('/api/admin/stats', (_req, res) => {
  const orderStats = db
    .prepare("SELECT COUNT(*) AS count, COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END), 0) AS paid_revenue, COALESCE(SUM(total), 0) AS total_volume FROM orders")
    .get();
  const bookingStats = db
    .prepare("SELECT COUNT(*) AS count, COALESCE(SUM(estimated_total), 0) AS pipeline_value, COALESCE(SUM(CASE WHEN payment_status = 'advance_paid' THEN advance_amount ELSE 0 END), 0) AS advance_collected FROM event_bookings")
    .get();
  const passStats = db
    .prepare("SELECT COUNT(*) AS count, COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN price ELSE 0 END), 0) AS pass_revenue FROM puja_passes")
    .get();
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;

  res.json({
    ordersCount: orderStats.count,
    paidRevenue: orderStats.paid_revenue + passStats.pass_revenue,
    orderVolume: orderStats.total_volume,
    bookingsCount: bookingStats.count,
    bookingPipeline: bookingStats.pipeline_value,
    advanceCollected: bookingStats.advance_collected,
    passesCount: passStats.count,
    productCount,
  });
});

// Local Zero-Token Floral & Puja AI Concierge Agent (queries live catalog & orders only when user chats)
app.post('/api/chat', (req, res) => {
  const rawMsg = String(req.body?.message || '').trim();
  const city = String(req.body?.city || 'Lucknow').trim() || 'Lucknow';
  const lower = rawMsg.toLowerCase();

  const defaultQuickReplies = [
    'Bouquets under ₹700',
    '6 AM Puja Pass (3 Days Free)',
    'Wedding Varmala & Decor',
    'Delivery slots in Lucknow',
    'Today promo codes',
  ];

  const whatsappUrl = buildWhatsAppUrl(
    rawMsg
      ? `Hi PhoolVatika Lucknow! 🌸 Customer query from chat: ${rawMsg}`
      : 'Hi PhoolVatika Lucknow! 🌸 I need help choosing flowers.'
  );

  if (!rawMsg) {
    return res.json({
      reply: `Namaste! 🌸 I am your PhoolVatika Lucknow AI Concierge. Ask me for fresh bouquets by budget, 250g+ daily puja flowers & samagri, 3-day free morning pass, event decor, promo codes, or type your order code (e.g. PHL-...) to track!`,
      suggestions: [],
      quickReplies: defaultQuickReplies,
      actions: [],
      whatsappUrl,
    });
  }

  // 1. Live Order / Booking / Pass Tracking Lookup
  const codeMatch = rawMsg.match(/\b(PHL|EVT|PJP)-[A-Z0-9]{4,10}\b/i);
  const phoneMatch = rawMsg.match(/\b[6-9]\d{9}\b/);
  if (codeMatch || phoneMatch || /\b(track|status|where is my order|my booking)\b/i.test(lower)) {
    const queryTerm = codeMatch ? codeMatch[0].toUpperCase() : phoneMatch ? phoneMatch[0] : '';
    if (queryTerm) {
      const order = db
        .prepare('SELECT * FROM orders WHERE UPPER(order_code) = ? OR customer_phone = ? ORDER BY id DESC LIMIT 1')
        .get(queryTerm, queryTerm);
      const booking = db
        .prepare('SELECT * FROM event_bookings WHERE UPPER(booking_code) = ? OR customer_phone = ? ORDER BY id DESC LIMIT 1')
        .get(queryTerm, queryTerm);
      const pass = db
        .prepare('SELECT * FROM puja_passes WHERE UPPER(pass_code) = ? OR customer_phone = ? ORDER BY id DESC LIMIT 1')
        .get(queryTerm, queryTerm);

      const lines = [];
      if (order) {
        lines.push(`📦 Order ${order.order_code}: Status "${order.order_status}" · Payment: ${order.payment_status} · Total ₹${order.total} · Delivery: ${order.delivery_date} (${order.delivery_slot}).`);
      }
      if (booking) {
        lines.push(`🎊 Event ${booking.booking_code} (${booking.package_title}): Status "${booking.booking_status}" · Event Date: ${booking.event_date} · Estimate ₹${booking.estimated_total}.`);
      }
      if (pass) {
        lines.push(`👑 Puja Pass ${pass.pass_code} (${pass.plan_name}): Status "${pass.pass_status}" · Starts ${pass.start_date} (${pass.morning_slot}).`);
      }

      if (lines.length > 0) {
        return res.json({
          reply: lines.join('\n'),
          suggestions: [],
          quickReplies: ['Bouquets under ₹700', 'Order more puja flowers', 'Today promo codes'],
          actions: [{ label: 'Open Full Tracker', type: 'tab', value: 'track' }],
          whatsappUrl,
        });
      }

      return res.json({
        reply: `I couldn't find an order, booking, or pass matching "${queryTerm}". Please double-check the code (PHL-... / EVT-... / PJP-...) or 10-digit mobile number, or open the Track tab.`,
        suggestions: [],
        quickReplies: defaultQuickReplies,
        actions: [{ label: 'Open Tracker Tab', type: 'tab', value: 'track' }],
        whatsappUrl,
      });
    }

    return res.json({
      reply: `Sure! Paste your order code (e.g. PHL-XXXXXX), booking code (EVT-XXXXXX), or 10-digit phone number right here and I'll fetch live status immediately.`,
      suggestions: [],
      quickReplies: ['Delivery slots in Lucknow', 'Bouquets under ₹700', 'Today promo codes'],
      actions: [{ label: 'Go to Track Order', type: 'tab', value: 'track' }],
      whatsappUrl,
    });
  }

  // 2. Promo Codes & Offers Intent
  if (/\b(promo|coupon|discount|offer|code|deal|save)\b/i.test(lower)) {
    const promos = db.prepare('SELECT * FROM promo_codes WHERE active = 1').all();
    const promoText = promos.length
      ? promos
          .map((p) => {
            const val = p.discount_type === 'percent' ? `${p.discount_value}% OFF` : `₹${p.discount_value} OFF`;
            return `• ${p.code}: ${val} (${p.description}, min ₹${p.min_order})`;
          })
          .join('\n')
      : '• PHOOL10: 10% OFF bouquets\n• PUJA50: ₹50 OFF daily puja baskets';

    return res.json({
      reply: `Here are today's active PhoolVatika offers (also free Lucknow delivery on orders ₹499+):\n${promoText}`,
      suggestions: [],
      quickReplies: ['Bouquets under ₹700', 'Best seller roses', '6 AM Puja Pass (3 Days Free)'],
      actions: [],
      whatsappUrl,
    });
  }

  // 3. Monthly Puja Pass (3 Days Free Trial) Intent
  if (/\b(pass|monthly|subscription|subscribe|3\s*day|trial|daily mandir)\b/i.test(lower)) {
    const planLines = PUJA_PASS_PLANS.map(
      (p) => `• ${p.name} (${p.daily_weight}/day): ₹${p.price}/mo · 3 Days FREE Trial included`
    ).join('\n');

    return res.json({
      reply: `Every Monthly Puja Pass includes 3 Days FREE morning delivery first at 6 AM in ${city}:\n${planLines}\nTap "Monthly Pass" at the bottom-left corner to activate!`,
      suggestions: [],
      quickReplies: ['Puja flower boxes', 'Pooja samagri & diya', 'Morning delivery fee'],
      actions: [{ label: 'Browse Puja Boxes', type: 'tab', value: 'puja' }],
      whatsappUrl,
    });
  }

  // 4. Delivery Slots & Lucknow Coverage Intent
  if (/\b(deliver|delivery|shipping|fee|slot|timing|time|6\s*am|midnight|express|area|gomti|hazratganj|indira|pickup)\b/i.test(lower)) {
    return res.json({
      reply: `We deliver fresh daily across Lucknow (Gomti Nagar, Hazratganj, Indira Nagar, Aliganj, Mahanagar, Alambagh, Jankipuram, Ashiyana, Sushant Golf City & more):\n• 6 AM Morning Puja Slot: ₹29 (FREE ₹499+)\n• Same-Day 2–3 Hr Delivery: ₹49 (FREE ₹499+)\n• Express 60-Min Delivery: ₹79\n• Midnight 11 PM Surprise: ₹149\n• Studio Pickup (Gomti Nagar): FREE in 30 mins`,
      suggestions: [],
      quickReplies: ['Bouquets under ₹700', 'Puja flowers 250g', 'Today promo codes'],
      actions: [{ label: 'See Delivery Areas', type: 'scroll', value: 'delivery-locations' }],
      whatsappUrl,
    });
  }

  // 5. Event / Birthday / Marriage Decor Intent
  if (/\b(event|decor|decoration|birthday|marriage|wedding|mandap|haldi|mehndi|proposal|candlelight|stage|balloon)\b/i.test(lower) && !/\bvarmala\b|\bjaimala\b/i.test(lower)) {
    const events = db.prepare('SELECT * FROM event_packages ORDER BY is_popular DESC, base_price ASC').all();
    const matchedEvents = events.filter((ev) => {
      const hay = `${ev.title} ${ev.event_type} ${ev.highlights}`.toLowerCase();
      return lower.split(/\s+/).some((w) => w.length > 3 && hay.includes(w));
    });
    const list = (matchedEvents.length ? matchedEvents : events).slice(0, 3);
    const lines = list.map((e) => `• ${e.title} (${e.price_label} · ${e.capacity})`).join('\n');

    return res.json({
      reply: `We style weddings, haldi, birthdays, and candlelight setups across Lucknow:\n${lines}\nVisit Event Decor to customize guest count & floral theme!`,
      suggestions: [],
      quickReplies: ['Wedding Varmala pairs', 'Delivery slots in Lucknow', 'Today promo codes'],
      actions: [{ label: 'Explore Event Decor', type: 'tab', value: 'events' }],
      whatsappUrl,
    });
  }

  // Greeting intent
  if (/^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening)|help)\b[!.\s?]*$/i.test(lower)) {
    return res.json({
      reply: `Namaste! 🌸 Welcome to PhoolVatika Lucknow. I'm your AI Concierge (instant replies, zero wait!). Ask me to recommend bouquets by budget, find daily puja flowers & samagri, check 3-day free Monthly Pass, see promo codes, or track an order code!`,
      suggestions: [],
      quickReplies: defaultQuickReplies,
      actions: [],
      whatsappUrl,
    });
  }

  // Extract budget cap if mentioned (e.g. "under 700", "below ₹1000")
  const budgetMatch = lower.match(/\b(?:under|below|within|upto|up to|max|less than|around|budget)\s*₹?\s*(\d{2,5})\b/);
  const maxPrice = budgetMatch ? Number(budgetMatch[1]) : null;

  // Check for Custom Bouquet Builder intent
  if (/\b(custom|customise|customize|build|mix|create my own)\b/i.test(lower)) {
    return res.json({
      reply: `You can design your own custom bouquet starting at ₹299! Pick stem count (8–36 stems), mix roses, orchids, peonies, sunflowers, mogra & baby's breath, choose kraft/sage/vase/gift box wrap, and add greeting cards or bento cakes.`,
      suggestions: [],
      quickReplies: ['Bouquets under ₹700', 'View 3D Bouquets', 'Today promo codes'],
      actions: [{ label: 'Open Custom Bouquet Studio', type: 'tab', value: 'bouquets' }],
      whatsappUrl,
    });
  }

  // 6. Smart Catalog Search across Products (Bouquets + Varmala) & Puja Items (Single Flowers + Boxes + Samagri)
  const stopWords = new Set(['the', 'and', 'for', 'with', 'best', 'good', 'some', 'want', 'need', 'give', 'show', 'under', 'below', 'from', 'price', 'rate', 'cost', 'flowers', 'flower', 'fresh', 'lucknow']);
  const keywordMap = {
    gulab: 'rose',
    genda: 'marigold',
    phool: 'flower',
    jaimala: 'varmala',
    shaadi: 'wedding',
    pooja: 'puja',
    hawan: 'havan',
    diya: 'diya',
    babys: 'baby',
    valentine: 'rose',
    anniversary: 'rose',
    love: 'rose',
    romantic: 'rose',
  };

  const tokens = lower
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w) && !/^\d+$/.test(w))
    .map((w) => keywordMap[w] || w);

  const products = db.prepare('SELECT * FROM products WHERE in_stock = 1 ORDER BY is_featured DESC, price ASC').all();
  const pujaItems = db.prepare('SELECT * FROM puja_items WHERE in_stock = 1 ORDER BY id ASC').all();

  const wantsVarmala = /\b(varmala|jaimala|wedding garland)\b/i.test(lower);
  const wantsPuja = /\b(puja|pooja|mandir|genda|belpatra|tulsi|kamal|lotus|mogra|samagri|diya|hawan|havan|kapoor|prasad|250g|500g)\b/i.test(lower);
  const wantsBouquet = /\b(bouquet|bouquets|vase|box|combo|cake|sunflower|orchid|peony|rose|roses|babys|baby)\b/i.test(lower);

  const candidates = [];

  products.forEach((p) => {
    const isVar = p.category === 'Varmala';
    const hay = `${p.name} ${p.category} ${p.description} ${p.stems_info}`.toLowerCase();
    let score = 0;
    tokens.forEach((t) => {
      if (hay.includes(t)) score += 3;
    });
    if (wantsVarmala && isVar) score += 5;
    if (wantsBouquet && !isVar) score += 2;
    if (p.is_featured) score += 0.5;

    if (maxPrice !== null && p.price > maxPrice) return;
    candidates.push({
      score,
      item_type: 'product',
      id: p.id,
      slug: p.slug,
      name: p.name,
      subtitle: p.stems_info,
      price: p.price,
      image: p.image,
      box_size: null,
      category: p.category,
      sectionId: isVar ? 'varmala-section' : 'bouquets-section',
      tabId: isVar ? 'varmala' : 'bouquets',
    });
  });

  pujaItems.forEach((item) => {
    let tiers = [];
    try {
      tiers = JSON.parse(item.pricing_tiers || '[]');
    } catch {
      tiers = [];
    }
    const baseTier = tiers[0] || null;
    const displayPrice = baseTier ? baseTier.price : item.price;
    if (maxPrice !== null && displayPrice > maxPrice) return;

    const hay = `${item.name} ${item.category} ${item.description} ${item.contents_info}`.toLowerCase();
    let score = 0;
    tokens.forEach((t) => {
      if (hay.includes(t)) score += 3;
    });
    if (wantsPuja) score += 3;
    const isSingle = item.category === 'Daily Flowers';
    const isSamagri = item.category === 'Pooja Samagri';

    candidates.push({
      score,
      item_type: 'puja',
      id: item.id,
      slug: item.slug,
      name: baseTier ? `${item.name} (${baseTier.size})` : item.name,
      subtitle: item.contents_info,
      price: displayPrice,
      image: item.image,
      box_size: baseTier ? baseTier.size : null,
      category: baseTier ? `${item.category} · ${baseTier.weight}` : item.category,
      sectionId: isSingle ? 'single-flowers-section' : isSamagri ? 'pooja-items-section' : 'puja-boxes-section',
      tabId: isSingle ? 'single' : isSamagri ? 'samagri' : 'puja',
    });
  });

  const matched = candidates
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.price - b.price);

  const fallbackBouquets = candidates
    .filter((c) => c.item_type === 'product' && c.tabId === 'bouquets')
    .sort((a, b) => a.price - b.price);

  const picks = (matched.length > 0 ? matched : fallbackBouquets).slice(0, 3);

  if (picks.length > 0) {
    const intro = maxPrice
      ? `Here are top fresh picks ${wantsVarmala ? 'for varmala ' : wantsPuja ? 'for puja ' : ''}under ₹${maxPrice} (tap Add to Bag or view in catalog):`
      : matched.length > 0
        ? `Here are the best matching fresh blooms & essentials from our Lucknow studio:`
        : `Here are popular PhoolVatika bouquets for Lucknow delivery—tap any item to add straight to your bag, or chat with our human florist on WhatsApp:`;

    return res.json({
      reply: intro,
      suggestions: picks,
      quickReplies: ['Custom bouquet from ₹299', 'Today promo codes', 'Delivery slots in Lucknow'],
      actions: picks[0]
        ? [{ label: `View All in ${picks[0].tabId === 'puja' || picks[0].tabId === 'single' ? 'Puja Store' : picks[0].tabId === 'varmala' ? 'Varmala' : 'Bouquets'}`, type: 'tab', value: picks[0].tabId }]
        : [],
      whatsappUrl,
    });
  }

  return res.json({
    reply: `I couldn't find an item within ₹${maxPrice || 200}. Our daily puja packs start at ₹59 (250g+) and bouquets start at ₹449—you can also message our human florist directly on WhatsApp for custom quotes!`,
    suggestions: [],
    quickReplies: defaultQuickReplies,
    actions: [{ label: 'Browse All Flowers', type: 'tab', value: 'all' }],
    whatsappUrl,
  });
});

// Serve built React app in standalone production
if (!process.env.VERCEL) {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`${STORE_NAME} API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
