const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const isVercel = Boolean(process.env.VERCEL);
const dbPath = isVercel ? '/tmp/phoolvatika.db' : path.join(__dirname, 'phoolvatika.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    original_price INTEGER,
    rating REAL DEFAULT 4.9,
    reviews_count INTEGER DEFAULT 0,
    badge TEXT,
    description TEXT NOT NULL,
    stems_info TEXT NOT NULL,
    image TEXT NOT NULL,
    is_featured INTEGER DEFAULT 0,
    in_stock INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS puja_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    original_price INTEGER,
    has_box_sizes INTEGER DEFAULT 0,
    pricing_tiers TEXT DEFAULT '[]',
    badge TEXT,
    description TEXT NOT NULL,
    contents_info TEXT NOT NULL,
    image TEXT NOT NULL,
    in_stock INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS event_packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    event_type TEXT NOT NULL,
    base_price INTEGER NOT NULL,
    price_label TEXT NOT NULL,
    capacity TEXT NOT NULL,
    duration TEXT NOT NULL,
    highlights TEXT NOT NULL,
    theme_options TEXT NOT NULL,
    image TEXT NOT NULL,
    rating REAL DEFAULT 4.9,
    reviews_count INTEGER DEFAULT 42,
    is_popular INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS promo_codes (
    code TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    discount_type TEXT NOT NULL CHECK(discount_type IN ('percent', 'flat')),
    discount_value INTEGER NOT NULL,
    min_order INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    delivery_address TEXT NOT NULL,
    city TEXT DEFAULT 'Lucknow',
    delivery_date TEXT NOT NULL,
    delivery_slot TEXT NOT NULL,
    is_gift INTEGER DEFAULT 0,
    gift_recipient TEXT,
    gift_message TEXT,
    items_json TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    discount INTEGER DEFAULT 0,
    delivery_fee INTEGER DEFAULT 0,
    total INTEGER NOT NULL,
    promo_code TEXT,
    payment_method TEXT NOT NULL,
    payment_status TEXT DEFAULT 'pending',
    payment_ref TEXT,
    order_status TEXT DEFAULT 'confirmed',
    whatsapp_shared INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS event_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_code TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    package_id INTEGER,
    package_title TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    event_date TEXT NOT NULL,
    event_time TEXT NOT NULL,
    venue_address TEXT NOT NULL,
    guest_count INTEGER DEFAULT 50,
    theme_color TEXT NOT NULL,
    estimated_total INTEGER NOT NULL,
    advance_amount INTEGER DEFAULT 0,
    special_requests TEXT,
    payment_method TEXT DEFAULT 'whatsapp_quote',
    payment_status TEXT DEFAULT 'pending',
    payment_ref TEXT,
    booking_status TEXT DEFAULT 'inquiry_received',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS puja_passes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pass_code TEXT UNIQUE NOT NULL,
    plan_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    daily_weight TEXT NOT NULL,
    price INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    city TEXT DEFAULT 'Lucknow',
    start_date TEXT NOT NULL,
    morning_slot TEXT NOT NULL,
    flower_preference TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT DEFAULT 'pending',
    payment_ref TEXT,
    pass_status TEXT DEFAULT 'pending_activation',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS payment_intents (
    id TEXT PRIMARY KEY,
    target_type TEXT NOT NULL CHECK(target_type IN ('order', 'booking', 'pass')),
    target_code TEXT NOT NULL,
    amount INTEGER NOT NULL,
    currency TEXT DEFAULT 'INR',
    method TEXT NOT NULL,
    gateway TEXT DEFAULT 'sandbox_gateway',
    gateway_order_id TEXT,
    status TEXT DEFAULT 'created',
    transaction_ref TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS integration_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel TEXT NOT NULL,
    target_code TEXT,
    status TEXT NOT NULL,
    detail TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    contact TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    default_address TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Safely migrate existing databases without default_address column
try {
  const cols = db.prepare('PRAGMA table_info(customers)').all();
  if (!cols.some((c) => c.name === 'default_address')) {
    db.exec("ALTER TABLE customers ADD COLUMN default_address TEXT DEFAULT ''");
  }
} catch {}

module.exports = db;
