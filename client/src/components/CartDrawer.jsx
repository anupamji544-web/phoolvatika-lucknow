import {
  X,
  Plus,
  Minus,
  Tag,
  Gift,
  Clock,
  ShoppingBag,
  CreditCard,
  MessageCircle,
  MapPin,
  User,
  Phone,
  CheckCircle2,
  Trash2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, formatINR } from '../api';

export default function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  promo,
  setPromo,
  city,
  userSession,
  onOrderCreatedForPayment,
  onOrderCompletedViaWhatsApp,
}) {
  const [step, setStep] = useState(1);
  const [promoInput, setPromoInput] = useState(promo?.code || '');
  const [promoError, setPromoError] = useState('');
  const [isGift, setIsGift] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftMessage, setGiftMessage] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const [deliveryDate, setDeliveryDate] = useState(todayStr);
  const [deliveryOption, setDeliveryOption] = useState('morning_puja');
  const [deliverySlot, setDeliverySlot] = useState('Morning Puja (6 AM - 8 AM)');
  const [selectedArea, setSelectedArea] = useState(city || 'Gomti Nagar, Lucknow');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !userSession || userSession.type !== 'member') return;
    if (userSession.name) {
      setCustomerName((prev) => prev || userSession.name);
    }
    if (userSession.contact && /^\d{10}$/.test(userSession.contact)) {
      setCustomerPhone((prev) => prev || userSession.contact);
    }
    if (userSession.default_address) {
      setDeliveryAddress((prev) => prev || userSession.default_address);
    }
  }, [open, userSession]);

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promo?.discount || 0;
  const netSubtotal = Math.max(0, subtotal - discount);
  let deliveryFee = 0;
  if (subtotal > 0) {
    if (deliveryOption === 'pickup') deliveryFee = 0;
    else if (deliveryOption === 'express') deliveryFee = 79;
    else if (deliveryOption === 'midnight') deliveryFee = 149;
    else if (deliveryOption === 'morning_puja') deliveryFee = netSubtotal >= 499 ? 0 : 29;
    else deliveryFee = netSubtotal >= 499 ? 0 : 49;
  }
  const total = netSubtotal + deliveryFee;

  async function handleApplyPromo(codeToTry = promoInput) {
    setPromoError('');
    try {
      const res = await api.validatePromo(codeToTry, subtotal);
      setPromo({ code: res.code, discount: res.discount, description: res.description });
      setPromoInput(res.code);
    } catch (err) {
      setPromo(null);
      setPromoError(err.message);
    }
  }

  async function submitOrder(mode) {
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || (deliveryOption !== 'pickup' && !deliveryAddress.trim())) {
      setError('Please enter your name, phone number, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryOption === 'pickup' ? `Studio Pickup (${deliveryAddress || 'Gomti Nagar'})` : deliveryAddress,
        city: selectedArea || city,
        delivery_option: deliveryOption,
        delivery_date: deliveryDate,
        delivery_slot: deliverySlot,
        is_gift: isGift,
        gift_recipient: giftRecipient,
        gift_message: giftMessage,
        items: cart.map((i) => ({
          id: i.id,
          item_type: i.item_type || 'product',
          box_size: i.box_size || null,
          custom_spec: i.custom_spec || null,
          qty: i.qty,
        })),
        promo_code: promo?.code || null,
        payment_method: mode === 'whatsapp' ? 'whatsapp_order' : 'upi',
      });

      setStep(1);
      if (mode === 'whatsapp') {
        onClearCart();
        onOrderCompletedViaWhatsApp(res.order, res.whatsappUrl);
      } else {
        onOrderCreatedForPayment(res.order);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#FFF7F8] h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Top Bar with Step Indicator */}
        <div className="bg-white px-6 py-4 border-b border-rose-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {step === 2 && (
                <button
                  onClick={() => setStep(1)}
                  className="p-1.5 rounded-full hover:bg-rose-50 text-[#2D0A14]"
                  aria-label="Back to bag"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <h2 className="font-bold text-base text-[#2D0A14]">
                {step === 1
                  ? `Your Bag (${cart.reduce((s, i) => s + i.qty, 0)})`
                  : 'Delivery & Payment'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-rose-50 text-gray-500 transition"
              aria-label="Close bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cart.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div
                className={`h-1 rounded-full transition-colors ${
                  step >= 1 ? 'bg-gradient-to-r from-pink-500 to-rose-500' : 'bg-rose-100'
                }`}
              />
              <div
                className={`h-1 rounded-full transition-colors ${
                  step === 2 ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-rose-100'
                }`}
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center mt-8 shadow-xs border border-rose-100">
              <ShoppingBag className="w-12 h-12 text-rose-400 mx-auto mb-3" />
              <p className="font-bold text-[#2D0A14] text-lg">Your bag is empty</p>
              <p className="text-xs text-gray-500 mt-1">
                Add fresh bouquets, puja boxes, or samagri to start your order.
              </p>
              <button
                onClick={onClose}
                className="mt-5 px-6 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold hover:from-pink-600 hover:to-red-700 transition"
              >
                Explore Blooms
              </button>
            </div>
          ) : step === 1 ? (
            <>
              <div className="space-y-3">
                {cart.map((item) => {
                  const key = item.cartKey || `product-${item.id}`;
                  return (
                    <div
                      key={key}
                      className="bg-white rounded-2xl p-3.5 border border-rose-100/80 shadow-[0_2px_10px_rgba(190,18,60,0.04)] flex items-center gap-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm text-[#2D0A14] truncate">{item.name}</h4>
                            <p className="text-[11px] text-gray-400 truncate">{item.category}</p>
                          </div>
                          <button
                            onClick={() => onRemoveItem(key)}
                            className="text-gray-400 hover:text-red-600 p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="font-extrabold text-sm text-[#2D0A14]">
                            {formatINR(item.price * item.qty)}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onUpdateQty(key, item.qty - 1)}
                              className="w-7 h-7 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 flex items-center justify-center transition"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold min-w-[16px] text-center">{item.qty}</span>
                            <button
                              onClick={() => onUpdateQty(key, item.qty + 1)}
                              className="w-7 h-7 rounded-full bg-rose-600 text-white hover:bg-red-600 flex items-center justify-center transition"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo */}
              <div className="bg-white rounded-2xl p-4 border border-rose-100/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-rose-500" />
                    Promo Code
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyPromo('PHOOL15')}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100"
                    >
                      PHOOL15
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPromo('FIRST150')}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 hover:bg-pink-100"
                    >
                      FIRST150
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold transition"
                  >
                    Apply
                  </button>
                </div>
                {promo && (
                  <p className="mt-2 text-xs text-rose-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {promo.code} applied (-{formatINR(promo.discount)})
                  </p>
                )}
                {promoError && <p className="mt-2 text-xs text-red-600">{promoError}</p>}
              </div>

              {/* Send as a Gift */}
              <div className="bg-white rounded-2xl p-4 border border-rose-100/80">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#2D0A14]">Send as a Gift</p>
                      <p className="text-[11px] text-gray-500">Free personalized gift card</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsGift((v) => !v)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      isGift ? 'bg-rose-500' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        isGift ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {isGift && (
                  <div className="mt-3 pt-3 border-t border-rose-100 space-y-2.5">
                    <input
                      type="text"
                      value={giftRecipient}
                      onChange={(e) => setGiftRecipient(e.target.value)}
                      placeholder="Recipient's Name"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                    />
                    <textarea
                      rows={2}
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      placeholder="Your message for the gift card..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Step 2: Delivery Options, Location & Details */
            <div className="bg-white rounded-2xl p-5 border border-rose-100/80 space-y-3.5">
              <p className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-500" />
                Delivery Option & Lucknow Location
              </p>

              {/* Delivery Option Pills */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'morning_puja', label: '6 AM Puja', sub: netSubtotal >= 499 ? 'Free' : '₹29', slot: 'Morning Puja (6 AM - 8 AM)' },
                  { id: 'standard', label: 'Same-Day', sub: netSubtotal >= 499 ? 'Free' : '₹49', slot: 'Afternoon (12 PM - 4 PM)' },
                  { id: 'express', label: '60-Min Express', sub: '₹79', slot: 'Express 60 Mins' },
                  { id: 'midnight', label: 'Midnight (11 PM)', sub: '₹149', slot: 'Midnight Surprise (11 PM)' },
                  { id: 'pickup', label: 'Studio Pickup', sub: 'Free (Gomti Nagar)', slot: 'Studio Pickup (30 Mins)' },
                ].map((opt) => {
                  const active = deliveryOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setDeliveryOption(opt.id);
                        setDeliverySlot(opt.slot);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        active
                          ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                          : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                      }`}
                    >
                      <span className="block text-xs font-bold">{opt.label}</span>
                      <span className={`block text-[10px] ${active ? 'text-pink-200' : 'text-rose-600 font-semibold'}`}>
                        {opt.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Lucknow Area Picker */}
              <div>
                <label className="text-[11px] font-bold text-gray-500 block mb-1">
                  Lucknow Location
                </label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                >
                  <option value="Gomti Nagar, Lucknow">Gomti Nagar, Lucknow</option>
                  <option value="Hazratganj, Lucknow">Hazratganj, Lucknow</option>
                  <option value="Indira Nagar, Lucknow">Indira Nagar, Lucknow</option>
                  <option value="Aliganj, Lucknow">Aliganj, Lucknow</option>
                  <option value="Alambagh, Lucknow">Alambagh, Lucknow</option>
                  <option value="Mahanagar, Lucknow">Mahanagar, Lucknow</option>
                  <option value="Jankipuram, Lucknow">Jankipuram, Lucknow</option>
                  <option value="Rajajipuram, Lucknow">Rajajipuram, Lucknow</option>
                  <option value="Chowk, Lucknow">Chowk, Lucknow</option>
                  <option value="Aminabad, Lucknow">Aminabad, Lucknow</option>
                  <option value="Ashiyana, Lucknow">Ashiyana, Lucknow</option>
                  <option value="Vikas Nagar, Lucknow">Vikas Nagar, Lucknow</option>
                  <option value="Vrindavan Yojana, Lucknow">Vrindavan Yojana, Lucknow</option>
                  <option value="Sushant Golf City, Lucknow">Sushant Golf City, Lucknow</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  min={todayStr}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                />
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                >
                  <option value="Morning Puja (6 AM - 8 AM)">Morning Puja (6-8 AM)</option>
                  <option value="Express 90 Mins">Express 90 Mins</option>
                  <option value="Morning (9 AM - 12 PM)">Morning (9-12)</option>
                  <option value="Afternoon (12 PM - 4 PM)">Afternoon (12-4)</option>
                  <option value="Evening (5 PM - 8 PM)">Evening (5-8)</option>
                  <option value="Midnight Surprise (11 PM)">Midnight Surprise</option>
                </select>
              </div>

              <div className="relative">
                <User className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                />
              </div>

              <div className="relative">
                <Phone className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="WhatsApp / Mobile Number *"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                />
              </div>

              <div className="relative">
                <MapPin className="w-4 h-4 text-rose-400 absolute left-3.5 top-3" />
                <textarea
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={`House/Flat & Street in ${selectedArea} *`}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                />
              </div>
              <p className="text-[11px] text-rose-600 font-medium">
                Delivering across Lucknow only (Free delivery ₹499+)
              </p>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && (
          <div className="bg-white border-t border-rose-100 p-5 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="font-semibold text-[#2D0A14]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Discount ({promo.code})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span className="font-semibold text-rose-600">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#2D0A14] pt-2 border-t border-rose-100">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition"
              >
                Continue to Delivery
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitOrder('pay')}
                  className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4 text-pink-100" />
                  {submitting ? 'Saving...' : `Pay ${formatINR(total)}`}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitOrder('whatsapp')}
                  className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  WhatsApp
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
