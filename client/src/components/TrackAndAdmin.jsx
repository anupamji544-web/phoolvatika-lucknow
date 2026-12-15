import {
  Search,
  PackageCheck,
  CalendarHeart,
  IndianRupee,
  ShoppingBag,
  Sparkles,
  Plus,
  MessageCircle,
  CheckCircle2,
  Clock,
  Truck,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api, buildWhatsAppLink, formatINR } from '../api';

const ORDER_STEPS = ['confirmed', 'crafting', 'out_for_delivery', 'delivered'];

export function TrackOrderView({ initialQuery, whatsappNumber }) {
  const [query, setQuery] = useState(initialQuery || '');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch(qValue = query) {
    if (!qValue.trim()) return;
    setLoading(true);
    try {
      const data = await api.track(qValue.trim());
      setResults(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh]">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#2D0A14]">
              Track Your Bouquet or Event Booking
            </h2>
            <p className="text-xs text-gray-500">
              Enter your Order ID (e.g. PHL-...), Event ID (EVT-...), or Phone Number
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="mt-5 flex gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order code (PHL-XXXXXX), Event code (EVT-XXXXXX), or Phone"
              className="w-full pl-10 pr-4 py-3 rounded-full bg-[#FFF7F8] border border-rose-200 text-sm focus:outline-none focus:border-rose-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-sm font-semibold transition"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {results && (
          <div className="mt-8 space-y-5">
            {results.orders.length === 0 && results.bookings.length === 0 && (!results.passes || results.passes.length === 0) && (
              <div className="p-8 rounded-2xl bg-[#FAF9F6] text-center text-sm text-gray-500">
                No matching orders, passes, or event bookings found for "{query}".
              </div>
            )}

            {results.orders.map((order) => {
              const stepIndex = Math.max(0, ORDER_STEPS.indexOf(order.order_status));
              return (
                <div key={order.id} className="group rounded-2xl border border-gray-200 hover:border-rose-300 hover:shadow-md hover:-translate-y-0.5 transition-all p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700">
                        {order.order_code}
                      </span>
                      <p className="font-bold text-[#2D0A14] mt-1.5">
                        {order.customer_name} · {formatINR(order.total)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.delivery_date} ({order.delivery_slot}) · {order.delivery_address}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 capitalize">
                        {order.payment_status.replace(/_/g, ' ')}
                      </span>
                      <a
                        href={buildWhatsAppLink(
                          whatsappNumber,
                          `Hi PhoolVatika! Checking status for order ${order.order_code}.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                      >
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        <span className="hidden group-hover:inline text-[11px] font-bold">
                          Chat Update
                        </span>
                      </a>
                    </div>
                  </div>

                  {/* Stepper */}
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {[
                      { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
                      { key: 'crafting', label: 'Crafting', icon: Sparkles },
                      { key: 'out_for_delivery', label: 'On the Way', icon: Truck },
                      { key: 'delivered', label: 'Delivered', icon: Clock },
                    ].map((st, idx) => {
                      const Icon = st.icon;
                      const done = idx <= stepIndex;
                      return (
                        <div
                          key={st.key}
                          className={`p-2.5 rounded-xl text-center border ${
                            done
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-gray-50 border-gray-100 text-gray-400'
                          }`}
                        >
                          <Icon className="w-4 h-4 mx-auto mb-1" />
                          <p className="text-[11px] font-semibold">{st.label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {results.passes?.map((p) => (
              <div key={p.id} className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-rose-600 text-white">
                      {p.pass_code}
                    </span>
                    <h4 className="font-bold text-[#2D0A14] mt-1.5">
                      {p.plan_name} ({p.daily_weight}/day)
                    </h4>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Starts: {p.start_date} · {p.morning_slot} · {p.delivery_address}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold capitalize">
                      {p.pass_status.replace(/_/g, ' ')}
                    </span>
                    <p className="text-xs font-semibold text-gray-600 mt-1">
                      {formatINR(p.price)}/month
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {results.bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-rose-200 bg-rose-50/30 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#3B0A18] text-white">
                      {b.booking_code}
                    </span>
                    <h4 className="font-bold text-[#2D0A14] mt-1.5">
                      {b.package_title} ({b.event_type})
                    </h4>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {b.event_date} · {b.venue_address} · Theme: {b.theme_color}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold capitalize">
                      {b.booking_status.replace(/_/g, ' ')}
                    </span>
                    <p className="text-xs font-semibold text-gray-600 mt-1">
                      Est: {formatINR(b.estimated_total)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function AdminStudioView({ onCatalogUpdated }) {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [integrations, setIntegrations] = useState({ platforms: [], logs: [] });
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Fresh Bouquets',
    price: '',
    description: '',
    stems_info: '',
    image: '/images/bouquet-pastel-peony.jpg',
  });
  const [adding, setAdding] = useState(false);

  async function loadAll() {
    const [s, o, b, integ] = await Promise.all([
      api.getAdminStats(),
      api.getOrders(),
      api.getBookings(),
      api.getIntegrations(),
    ]);
    setStats(s);
    setOrders(o);
    setBookings(b);
    setIntegrations(integ);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleOrderStatus(id, status) {
    await api.updateOrderStatus(id, status);
    loadAll();
  }

  async function handleBookingStatus(id, status) {
    await api.updateBookingStatus(id, status);
    loadAll();
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    if (!newProd.name || !newProd.price || !newProd.description) return;
    setAdding(true);
    try {
      await api.createProduct(newProd);
      setNewProd({
        name: '',
        category: 'Fresh Bouquets',
        price: '',
        description: '',
        stems_info: '',
        image: '/images/bouquet-pastel-peony.jpg',
      });
      onCatalogUpdated();
      loadAll();
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-rose-600">
            Florist Operations
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-[#2D0A14]">
            PhoolVatika Studio Dashboard
          </h2>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <IndianRupee className="w-4 h-4" />
            </div>
            <p className="text-xs text-gray-500 font-medium">Paid Bouquet Revenue</p>
            <p className="text-2xl font-extrabold text-[#2D0A14] mt-0.5">{formatINR(stats.paidRevenue)}</p>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <p className="text-xs text-gray-500 font-medium">Total Flower Orders</p>
            <p className="text-2xl font-extrabold text-[#2D0A14] mt-0.5">{stats.ordersCount}</p>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <CalendarHeart className="w-4 h-4" />
            </div>
            <p className="text-xs text-gray-500 font-medium">Event Bookings</p>
            <p className="text-2xl font-extrabold text-[#2D0A14] mt-0.5">{stats.bookingsCount}</p>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-xs text-gray-500 font-medium">Active Monthly Passes</p>
            <p className="text-2xl font-extrabold text-[#2D0A14] mt-0.5">{stats.passesCount || 0}</p>
          </div>
        </div>
      )}

      {/* Launch Platform Connections */}
      {integrations.platforms.length > 0 && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-rose-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-bold text-lg text-[#2D0A14]">Launch Platform Connections</h3>
              <p className="text-xs text-gray-500">
                Configure API keys in <code className="font-mono text-rose-700">server/.env</code> to switch sandbox services to live mode
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {integrations.platforms.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#2D0A14]">{p.name}</p>
                    <p className="text-[11px] text-gray-500">{p.category}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      p.connected
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.connected ? 'Connected' : 'Ready'}
                  </span>
                </div>
                <p className="text-[10px] font-mono text-gray-400 truncate">{p.envHint}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Orders + Event Bookings */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-rose-100">
            <h3 className="font-bold text-lg text-[#2D0A14] mb-4">Recent Bouquet Orders</h3>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-rose-700">{o.order_code}</span>
                        <span className="text-xs font-semibold text-[#2D0A14]">{o.customer_name}</span>
                        <span className="text-xs text-gray-500">({o.customer_phone})</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')} ·{' '}
                        <strong className="text-[#2D0A14]">{formatINR(o.total)}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-gray-200 capitalize">
                        {o.payment_status.replace(/_/g, ' ')}
                      </span>
                      <select
                        value={o.order_status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="awaiting_payment">Awaiting Payment</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="crafting">Crafting Blooms</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-rose-100">
            <h3 className="font-bold text-lg text-[#2D0A14] mb-4">Marriage, Birthday & Event Inquiries</h3>
            {bookings.length === 0 ? (
              <p className="text-sm text-gray-500">No event bookings yet.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#2D0A14]">{b.booking_code}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-semibold">
                          {b.event_type}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#2D0A14] mt-1">
                        {b.package_title} — {b.customer_name} ({b.customer_phone})
                      </p>
                      <p className="text-xs text-gray-500">
                        {b.event_date} · {b.venue_address} · Theme: {b.theme_color}
                      </p>
                    </div>
                    <select
                      value={b.booking_status}
                      onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="inquiry_received">Inquiry Received</option>
                      <option value="consultation_scheduled">Consultation Scheduled</option>
                      <option value="awaiting_advance">Awaiting Advance</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="setup_in_progress">Setup in Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add New Bouquet Form */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleAddProduct}
            className="bg-white rounded-3xl p-5 sm:p-6 border border-rose-100 space-y-3.5"
          >
            <h3 className="font-bold text-lg text-[#2D0A14] flex items-center gap-2">
              <Plus className="w-4 h-4 text-rose-600" />
              Add New Bouquet
            </h3>
            <input
              type="text"
              required
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              placeholder="Bouquet Name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={newProd.category}
                onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
              >
                <option value="Fresh Bouquets">Fresh Bouquets</option>
                <option value="Luxury Roses">Luxury Roses</option>
                <option value="Birthday Specials">Birthday Specials</option>
                <option value="Gift Combos">Gift Combos</option>
                <option value="Wedding Florals">Wedding Florals</option>
                <option value="Anniversary">Anniversary</option>
              </select>
              <input
                type="number"
                required
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                placeholder="Price (₹)"
                className="px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
              />
            </div>
            <input
              type="text"
              value={newProd.stems_info}
              onChange={(e) => setNewProd({ ...newProd, stems_info: e.target.value })}
              placeholder="Stems (e.g. 18 Pink Roses • Eucalyptus)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
            />
            <select
              value={newProd.image}
              onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
            >
              <option value="/images/bouquet-pastel-peony.jpg">Pastel Peony & Sage</option>
              <option value="/images/bouquet-pink-orchid.jpg">Pink Orchid Glass Vase</option>
              <option value="/images/hero-bouquet.jpg">Crimson Velvet Roses</option>
              <option value="/images/bouquet-sunflower-joy.jpg">Golden Sunflowers</option>
            </select>
            <textarea
              rows={3}
              required
              value={newProd.description}
              onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
              placeholder="Description..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              disabled={adding}
              className="w-full py-3 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold shadow transition"
            >
              {adding ? 'Saving...' : 'Publish Bouquet'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
