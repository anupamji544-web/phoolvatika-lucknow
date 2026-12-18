import {
  Crown,
  X,
  CheckCircle2,
  CalendarCheck,
  CreditCard,
  User,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, formatINR } from '../api';
import WhatsAppIcon from './WhatsAppIcon';

export default function MembershipWidget({
  plans,
  city,
  userSession,
  onPassCreatedForPayment,
  onPassWhatsApp,
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(tomorrowStr);
  const [morningSlot, setMorningSlot] = useState('6:30 AM – 7:30 AM');
  const [flowerPreference, setFlowerPreference] = useState(
    'Daily Mix (Genda, Gulab, Belpatra, Tulsi)'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedPlan || !userSession || userSession.type !== 'member') return;
    if (userSession.name) setCustomerName((prev) => prev || userSession.name);
    if (userSession.contact && /^\d{10}$/.test(userSession.contact)) {
      setCustomerPhone((prev) => prev || userSession.contact);
    }
    if (userSession.default_address) {
      setDeliveryAddress((prev) => prev || userSession.default_address);
    }
  }, [selectedPlan, userSession]);

  if (!plans || plans.length === 0) return null;

  async function handleSubscribe(mode) {
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setError('Please enter your name, WhatsApp/phone number, and Lucknow address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createPujaPass({
        plan_id: selectedPlan.id,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        city,
        start_date: startDate,
        morning_slot: morningSlot,
        flower_preference: flowerPreference,
        payment_method: mode === 'whatsapp' ? 'whatsapp_pass' : 'upi',
      });

      setSelectedPlan(null);
      setPanelOpen(false);
      if (mode === 'whatsapp') {
        onPassWhatsApp(res.pass, res.whatsappUrl);
      } else {
        onPassCreatedForPayment(res.pass, res.whatsappUrl);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Floating Side-Corner Membership Button & Window (Bottom-Left) */}
      <div className="fixed bottom-24 left-3 sm:left-4 lg:bottom-6 lg:left-6 z-40 flex flex-col items-start gap-3">
        {panelOpen && !selectedPlan && (
          <div
            data-lenis-prevent
            className="w-[calc(100vw-2rem)] sm:w-[360px] max-h-[72dvh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-rose-200 animate-in fade-in slide-in-from-bottom-3"
          >
            <div className="bg-gradient-to-r from-[#3B0A18] to-[#5B0E24] text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-white flex items-center justify-center shadow">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-tight">Puja Flower Membership</p>
                  <p className="text-[11px] text-pink-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    First 3 Days FREE · Lucknow
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/15 text-rose-200 hover:text-white transition"
                aria-label="Close membership window"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 bg-[#FFF7F8]">
              {plans.map((plan) => {
                const popular = plan.id === 'family-puja-500';
                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl p-4 border transition ${popular
                      ? 'bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white border-[#3B0A18] shadow-md'
                      : 'bg-white text-[#2D0A14] border-rose-100'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${popular ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-800'
                          }`}
                      >
                        {plan.badge}
                      </span>
                      <span className={`text-xs font-bold ${popular ? 'text-pink-200' : 'text-rose-600'}`}>
                        {plan.daily_weight}/day
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-bold text-sm">{plan.name}</h4>
                      <span className="text-base font-extrabold shrink-0">
                        {formatINR(plan.price)}
                        <span className="text-[10px] font-normal opacity-80">/mo</span>
                      </span>
                    </div>

                    <ul className="mt-2 space-y-1">
                      {plan.includes.slice(0, 2).map((inc, i) => (
                        <li key={i} className="flex items-center gap-1.5 text-[11px] opacity-90">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${popular ? 'text-pink-300' : 'text-rose-500'
                              }`}
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => {
                        setError('');
                        setSelectedPlan(plan);
                      }}
                      className="mt-3 w-full py-2 px-3 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      Start 3 Days Free
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Unique Floating Crown Membership Button */}
        <button
          onClick={() => setPanelOpen((v) => !v)}
          className="group relative flex items-center gap-2 bg-gradient-to-r from-[#3B0A18] via-rose-700 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-bold px-3 sm:px-4 py-2.5 sm:py-3.5 rounded-full shadow-xl shadow-rose-950/30 border border-pink-300/30 transition-all hover:scale-105 active:scale-95"
          aria-label="Puja Flower Membership"
        >
          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-inner">
            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            <span className="sm:hidden">Pass</span>
            <span className="hidden sm:inline">Monthly Pass</span>
          </span>
          <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[9px] sm:text-[10px] font-extrabold">
            3d FREE
          </span>
        </button>
      </div>

      {/* Subscription Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            data-lenis-prevent
            className="bg-white rounded-[2rem] max-w-lg w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-rose-100"
          >
            <div className="bg-[#3B0A18] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-pink-300 font-semibold">
                  First 3 Days FREE · {selectedPlan.daily_weight}/day
                </p>
                <h3 className="font-serif-display text-xl font-bold mt-0.5">
                  {selectedPlan.name} — {formatINR(selectedPlan.price)}/mo
                </h3>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="p-2 rounded-full hover:bg-white/10 text-rose-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name *"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp / Mobile *"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Calendar className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={tomorrowStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:border-rose-500"
                  />
                </div>
                <select
                  value={morningSlot}
                  onChange={(e) => setMorningSlot(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:border-rose-500"
                >
                  <option value="5:30 AM – 6:30 AM">5:30 AM – 6:30 AM (Early Puja)</option>
                  <option value="6:30 AM – 7:30 AM">6:30 AM – 7:30 AM (Morning)</option>
                  <option value="7:30 AM – 9:00 AM">7:30 AM – 9:00 AM (Late Morning)</option>
                  <option value="5:00 PM – 6:30 PM">5:00 PM – 6:30 PM (Evening Aarti)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#2D0A14] block mb-1">
                  Daily Flower Preference
                </label>
                <select
                  value={flowerPreference}
                  onChange={(e) => setFlowerPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-medium focus:outline-none focus:border-rose-500"
                >
                  <option value="Daily Mix (Genda, Gulab, Belpatra, Tulsi)">
                    Daily Mix (Genda, Gulab, Belpatra, Tulsi)
                  </option>
                  <option value="Genda + Desi Gulab Only">Genda + Desi Gulab Only</option>
                  <option value="Shiv Puja (Belpatra, Kamal, White Flowers)">
                    Shiv Puja (Belpatra, Kamal, White Flowers)
                  </option>
                  <option value="Devi & Ganesh (Gudhal, Durva, Genda)">
                    Devi & Ganesh (Gudhal, Durva, Genda)
                  </option>
                </select>
              </div>

              <div className="relative">
                <MapPin className="w-4 h-4 text-rose-400 absolute left-3.5 top-3" />
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={`House/Flat & Street in ${city} (Lucknow Only) *`}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              {error && (
                <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl font-medium">{error}</p>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubscribe('pay')}
                  className="py-3.5 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4" />
                  {submitting ? 'Saving...' : `Pay ${formatINR(selectedPlan.price)}`}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubscribe('whatsapp')}
                  className="py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Activate on WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
