import { CalendarCheck, CheckCircle2, Sun, X, CreditCard, User, Phone, MapPin, Calendar } from 'lucide-react';
import { useState } from 'react';
import { api, formatINR } from '../api';
import WhatsAppIcon from './WhatsAppIcon';

export default function PujaPassSection({
  plans,
  city,
  onPassCreatedForPayment,
  onPassWhatsApp,
}) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(tomorrowStr);
  const [morningSlot, setMorningSlot] = useState('6:00 AM - 7:30 AM');
  const [flowerPreference, setFlowerPreference] = useState(
    'Daily Mix (Genda, Gulab, Belpatra, Tulsi)'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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
    <section id="puja-pass-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-[0_6px_28px_rgba(190,18,60,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold mb-2">
              <Sun className="w-3.5 h-3.5 text-red-500" />
              30-Day Morning Subscription · Lucknow Only
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
              Daily Puja Flower Monthly Pass
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Fresh morning puja flowers at your doorstep every day at 6 AM — starting at just ₹33/day.
            </p>
          </div>
          <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-pink-50 text-rose-700 text-xs font-bold border border-rose-200 whitespace-nowrap">
            Save up to 32% Monthly
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const popular = plan.badge === 'Most Popular';
            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-5 flex flex-col justify-between border transition-all ${
                  popular
                    ? 'bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white border-[#3B0A18] shadow-xl shadow-rose-950/15'
                    : 'bg-[#FFF7F8]/70 text-[#2D0A14] border-rose-100 hover:bg-white hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        popular
                          ? 'bg-rose-500 text-white'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {plan.badge}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        popular ? 'text-pink-200' : 'text-rose-600'
                      }`}
                    >
                      {plan.daily_weight}/day
                    </span>
                  </div>

                  <h3 className="font-serif-display text-xl font-bold">{plan.name}</h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold">{formatINR(plan.price)}</span>
                    <span
                      className={`text-xs ${
                        popular ? 'text-pink-200' : 'text-gray-500'
                      }`}
                    >
                      / 30 days ({formatINR(plan.per_day)}/day)
                    </span>
                  </div>
                  <p
                    className={`text-xs line-through mt-0.5 ${
                      popular ? 'text-rose-300/70' : 'text-gray-400'
                    }`}
                  >
                    MRP {formatINR(plan.mrp)}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {plan.includes.map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            popular ? 'text-pink-300' : 'text-rose-500'
                          }`}
                        />
                        <span className={popular ? 'text-rose-100' : 'text-gray-600'}>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setError('');
                    setSelectedPlan(plan);
                  }}
                  className={`mt-6 w-full py-3 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 ${
                    popular
                      ? 'bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-400 hover:to-red-400 text-white shadow-md'
                      : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white shadow-xs'
                  }`}
                >
                  <CalendarCheck className="w-4 h-4" />
                  Start Monthly Pass
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Pass Subscription Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-lg w-full overflow-hidden shadow-2xl border border-rose-100">
            <div className="bg-[#3B0A18] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-pink-300 font-semibold">
                  30-Day Lucknow Morning Pass · {selectedPlan.daily_weight}/day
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
                  <option value="6:00 AM - 7:30 AM">6:00 AM – 7:30 AM</option>
                  <option value="7:30 AM - 9:00 AM">7:30 AM – 9:00 AM</option>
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
    </section>
  );
}
