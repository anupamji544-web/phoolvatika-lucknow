const crypto = require('crypto');
const db = require('./db');

function logDispatch(channel, targetCode, status, detail) {
  try {
    db.prepare(
      'INSERT INTO integration_logs (channel, target_code, status, detail) VALUES (?, ?, ?, ?)'
    ).run(channel, targetCode || null, status, detail || null);
  } catch (err) {
    console.error('Integration log error:', err.message);
  }
}

function getEnvConfig() {
  return {
    storeName: process.env.STORE_NAME || 'PhoolVatika Floral & Events',
    storeEmail: process.env.STORE_EMAIL || '',
    whatsappNumber: (process.env.WHATSAPP_BUSINESS_NUMBER || '919876543210').replace(/\D/g, ''),
    whatsappCloudToken: process.env.WHATSAPP_CLOUD_TOKEN || '',
    whatsappPhoneId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    whatsappAdminPhone: (process.env.WHATSAPP_ADMIN_PHONE || process.env.WHATSAPP_BUSINESS_NUMBER || '').replace(/\D/g, ''),
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
    stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
    resendApiKey: process.env.RESEND_API_KEY || '',
    googleMapsUrl:
      process.env.GOOGLE_MAPS_URL || 'https://maps.google.com/?q=Gomti+Nagar,+Lucknow,+Uttar+Pradesh',
    instagramUrl: process.env.INSTAGRAM_URL || 'https://instagram.com/phoolvatika.lucknow',
    publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:5050',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '',
  };
}

function getIntegrationStatus() {
  const cfg = getEnvConfig();
  return [
    {
      id: 'razorpay',
      name: 'Razorpay Gateway',
      category: 'Payments (UPI / Cards / NetBanking)',
      connected: Boolean(cfg.razorpayKeyId && cfg.razorpayKeySecret),
      mode: cfg.razorpayKeyId && cfg.razorpayKeySecret ? 'live_api' : 'sandbox_ready',
      envHint: 'RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET',
    },
    {
      id: 'stripe',
      name: 'Stripe Payments',
      category: 'International Cards',
      connected: Boolean(cfg.stripeSecretKey),
      mode: cfg.stripeSecretKey ? 'live_api' : 'optional',
      envHint: 'STRIPE_SECRET_KEY',
    },
    {
      id: 'whatsapp_links',
      name: 'WhatsApp Direct Orders (wa.me)',
      category: 'Customer Chat & Receipts',
      connected: Boolean(cfg.whatsappNumber),
      mode: 'active',
      envHint: 'WHATSAPP_BUSINESS_NUMBER',
    },
    {
      id: 'whatsapp_cloud',
      name: 'Meta WhatsApp Cloud API',
      category: 'Automated Order Alerts',
      connected: Boolean(cfg.whatsappCloudToken && cfg.whatsappPhoneId),
      mode: cfg.whatsappCloudToken && cfg.whatsappPhoneId ? 'live_api' : 'needs_token',
      envHint: 'WHATSAPP_CLOUD_TOKEN, WHATSAPP_PHONE_NUMBER_ID',
    },
    {
      id: 'resend',
      name: 'Resend Email Service',
      category: 'Email Invoices & Confirmations',
      connected: Boolean(cfg.resendApiKey && cfg.storeEmail),
      mode: cfg.resendApiKey && cfg.storeEmail ? 'live_api' : 'needs_key',
      envHint: 'RESEND_API_KEY, STORE_EMAIL',
    },
    {
      id: 'google_maps',
      name: 'Google Maps Storefront',
      category: 'Lucknow Local Discovery',
      connected: Boolean(cfg.googleMapsUrl),
      mode: 'active',
      envHint: 'GOOGLE_MAPS_URL',
    },
    {
      id: 'supabase',
      name: 'Supabase Database',
      category: 'Cloud PostgreSQL Persistence',
      connected: Boolean(cfg.supabaseUrl && cfg.supabaseKey),
      mode: cfg.supabaseUrl && cfg.supabaseKey ? 'live_api' : 'needs_keys',
      envHint: 'SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY',
    },
    {
      id: 'instagram',
      name: 'Instagram Storefront',
      category: 'Social Marketing',
      connected: Boolean(cfg.instagramUrl),
      mode: 'active',
      envHint: 'INSTAGRAM_URL',
    },
  ];
}

async function createRazorpayOrder({ amountInINR, receipt, notes }) {
  const { razorpayKeyId, razorpayKeySecret } = getEnvConfig();
  if (!razorpayKeyId || !razorpayKeySecret) return null;

  const auth = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(Number(amountInINR) * 100),
      currency: 'INR',
      receipt,
      notes: notes || {},
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.description || 'Failed to create Razorpay order.');
  }
  return { orderId: data.id, keyId: razorpayKeyId, amountPaise: data.amount };
}

function verifyRazorpaySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const { razorpayKeySecret } = getEnvConfig();
  if (!razorpayKeySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const a = Buffer.from(expected);
  const b = Buffer.from(razorpay_signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function createStripePaymentIntent({ amountInINR, receipt }) {
  const { stripeSecretKey } = getEnvConfig();
  if (!stripeSecretKey) return null;

  const body = new URLSearchParams({
    amount: String(Math.round(Number(amountInINR) * 100)),
    currency: 'inr',
    'metadata[receipt]': receipt,
  });

  const res = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || 'Failed to create Stripe payment intent.');
  }
  return { paymentIntentId: data.id, clientSecret: data.client_secret };
}

async function dispatchWhatsAppCloudAlert({ targetCode, text }) {
  const { whatsappCloudToken, whatsappPhoneId, whatsappAdminPhone } = getEnvConfig();
  if (!whatsappCloudToken || !whatsappPhoneId || !whatsappAdminPhone) {
    logDispatch('whatsapp_cloud', targetCode, 'skipped_no_token', 'Using wa.me link fallback');
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${whatsappPhoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${whatsappCloudToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: whatsappAdminPhone,
        type: 'text',
        text: { body: text },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      logDispatch('whatsapp_cloud', targetCode, 'failed', data.error?.message || 'API error');
      return { sent: false };
    }
    logDispatch('whatsapp_cloud', targetCode, 'sent', `msgId=${data.messages?.[0]?.id || 'ok'}`);
    return { sent: true };
  } catch (err) {
    logDispatch('whatsapp_cloud', targetCode, 'error', err.message);
    return { sent: false };
  }
}

async function dispatchEmailReceipt({ targetCode, to, subject, html }) {
  const { resendApiKey, storeEmail, storeName } = getEnvConfig();
  if (!resendApiKey || !storeEmail || !to) {
    logDispatch('email_resend', targetCode, 'skipped_no_key', 'Resend API key or recipient not set');
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${storeName} <${storeEmail}>`,
        to: [to],
        subject,
        html,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      logDispatch('email_resend', targetCode, 'failed', data.message || 'API error');
      return { sent: false };
    }
    logDispatch('email_resend', targetCode, 'sent', `id=${data.id || 'ok'}`);
    return { sent: true };
  } catch (err) {
    logDispatch('email_resend', targetCode, 'error', err.message);
    return { sent: false };
  }
}

module.exports = {
  getEnvConfig,
  getIntegrationStatus,
  createRazorpayOrder,
  verifyRazorpaySignature,
  createStripePaymentIntent,
  dispatchWhatsAppCloudAlert,
  dispatchEmailReceipt,
  logDispatch,
};
