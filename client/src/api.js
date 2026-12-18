const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Request failed (${res.status})`);
    err.code = data.code;
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  checkCustomer: (contact) =>
    request('/auth/check', { method: 'POST', body: JSON.stringify({ contact }) }),
  signup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getConfig: () => request('/config'),
  getProducts: (category = 'All', q = '') => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (q) params.set('q', q);
    return request(`/products?${params.toString()}`);
  },
  getPujaItems: (category = 'All', q = '') => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (q) params.set('q', q);
    return request(`/puja-items?${params.toString()}`);
  },
  createProduct: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  getEvents: (type = 'All', q = '') => {
    const params = new URLSearchParams();
    if (type && type !== 'All') params.set('type', type);
    if (q) params.set('q', q);
    return request(`/events?${params.toString()}`);
  },
  validatePromo: (code, subtotal) =>
    request('/promos/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  createPaymentIntent: (payload) =>
    request('/payments/create-intent', { method: 'POST', body: JSON.stringify(payload) }),
  verifyPayment: (payload) =>
    request('/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  track: (query) => request(`/track/${encodeURIComponent(query)}`),
  getOrders: () => request('/orders'),
  updateOrderStatus: (id, order_status) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ order_status }) }),
  getBookings: () => request('/bookings'),
  updateBookingStatus: (id, booking_status) =>
    request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ booking_status }) }),
  getPujaPassPlans: () => request('/puja-passes/plans'),
  getPujaPasses: () => request('/puja-passes'),
  createPujaPass: (payload) =>
    request('/puja-passes', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminStats: () => request('/admin/stats'),
  getIntegrations: () => request('/admin/integrations'),
  askChatAgent: (message, city = 'Lucknow') =>
    request('/chat', { method: 'POST', body: JSON.stringify({ message, city }) }),
};

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function buildWhatsAppLink(phone, text) {
  const clean = String(phone || '919876543210').replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function saveUserSession(session, rememberMe = true) {
  const serialized = JSON.stringify(session);
  if (rememberMe) {
    localStorage.setItem('phoolvatika_user', serialized);
    sessionStorage.removeItem('phoolvatika_user');
  } else {
    sessionStorage.setItem('phoolvatika_user', serialized);
    localStorage.removeItem('phoolvatika_user');
  }
}
