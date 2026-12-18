import {
  X,
  Calendar,
  MapPin,
  Users,
  Palette,
  MessageCircle,
  CreditCard,
  Sparkles,
  User,
  Phone,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api, formatINR } from '../api';

const EVENT_TYPES = [
  'Balloon Decoration',
  'Marriage & Wedding',
  'Birthday Party',
  'Engagement & Haldi',
  'Anniversary & Proposals',
  'Corporate & Other',
];

export default function EventBookingModal({
  open,
  selectedPackage,
  userSession,
  onClose,
  onBookingCreatedForPayment,
  onBookingWhatsApp,
}) {
  const [eventType, setEventType] = useState('Marriage & Wedding');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('Evening (6 PM onwards)');
  const [venueAddress, setVenueAddress] = useState('');
  const [guestCount, setGuestCount] = useState('120');
  const [themeColor, setThemeColor] = useState('Ivory & Sage');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedPackage) {
      setEventType(selectedPackage.event_type);
      setThemeColor(selectedPackage.theme_options?.[0] || 'Ivory & Sage');
    } else {
      setEventType('Marriage & Wedding');
    }
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    setEventDate((prev) => prev || nextWeek);
    if (open && userSession?.type === 'member') {
      if (userSession.name) setCustomerName((prev) => prev || userSession.name);
      if (userSession.contact && /^\d{10}$/.test(userSession.contact)) {
        setCustomerPhone((prev) => prev || userSession.contact);
      }
    }
  }, [selectedPackage, open, userSession]);

  if (!open) return null;

  const estimatedTotal = selectedPackage ? selectedPackage.base_price : 15000;
  const advanceAmount = Math.round(estimatedTotal * 0.2);
  const themes = selectedPackage?.theme_options || [
    'Ivory & Sage',
    'Pastel Blush Pink',
    'Royal Crimson & Gold',
    'Marigold Yellow & White',
  ];

  async function handleSubmit(payAdvance) {
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || !eventDate || !venueAddress.trim()) {
      setError('Please enter your name, phone, event date, and venue address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createBooking({
        event_type: eventType,
        package_id: selectedPackage?.id || null,
        package_title: selectedPackage?.title || `Custom ${eventType} Decoration`,
        customer_name: customerName,
        customer_phone: customerPhone,
        event_date: eventDate,
        event_time: eventTime,
        venue_address: venueAddress,
        guest_count: Number(guestCount) || 80,
        theme_color: themeColor,
        special_requests: specialRequests,
        pay_advance: payAdvance,
        payment_method: payAdvance ? 'upi' : 'whatsapp_quote',
      });

      onClose();
      if (payAdvance) {
        onBookingCreatedForPayment(res.booking, res.whatsappUrl);
      } else {
        onBookingWhatsApp(res.booking, res.whatsappUrl);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        data-lenis-prevent
        className="bg-white rounded-[2rem] max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-emerald-950/10"
      >
        <div className="sticky top-0 z-10 bg-[#3B0A18] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-pink-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Event & Celebration Booking
            </p>
            <h3 className="font-serif-display text-xl font-bold mt-0.5">
              {selectedPackage ? selectedPackage.title : 'Plan Custom Event Decoration'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-gray-300"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Event Type */}
          <div>
            <label className="text-xs font-bold text-[#14221B] block mb-1.5">Event Category</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-sm font-medium focus:outline-none focus:border-emerald-500"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Client details */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name *"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="WhatsApp / Phone Number *"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Date, Time, Guests */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs font-medium focus:outline-none focus:border-emerald-500"
              />
            </div>
            <select
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs font-medium focus:outline-none focus:border-emerald-500"
            >
              <option value="Morning (8 AM - 12 PM)">Morning Ceremony</option>
              <option value="Afternoon (1 PM - 5 PM)">Afternoon Party</option>
              <option value="Evening (6 PM onwards)">Evening Reception</option>
              <option value="Full Day Event">Full Day Event</option>
            </select>
            <div className="relative">
              <Users className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min="2"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                placeholder="Guests"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs font-medium focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Venue */}
          <div className="relative">
            <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <textarea
              rows={2}
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              placeholder="Venue / Banquet Hall / Home Address in Lucknow *"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Color Palette */}
          <div>
            <label className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5 mb-2">
              <Palette className="w-3.5 h-3.5 text-rose-500" />
              Preferred Floral Color Theme
            </label>
            <div className="flex flex-wrap gap-2">
              {themes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setThemeColor(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    themeColor === t
                      ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-600'
                      : 'bg-white text-gray-700 border-rose-200 hover:border-rose-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <textarea
            rows={2}
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="Custom backdrop name, favorite flowers (roses, orchids, marigold), stage size..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
          />

          {/* Price summary */}
          <div className="rounded-2xl bg-rose-50/80 border border-rose-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-rose-900">Estimated Package</p>
              <p className="text-lg font-extrabold text-[#2D0A14]">{formatINR(estimatedTotal)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-rose-700">20% Date-Lock Advance</p>
              <p className="text-base font-extrabold text-rose-700">{formatINR(advanceAmount)}</p>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl font-medium">{error}</p>
          )}

          {/* Actions */}
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit(true)}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-60"
            >
              <CreditCard className="w-4 h-4 text-pink-100" />
              Pay Advance {formatINR(advanceAmount)}
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit(false)}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-60"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              Free Quote on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
