import {
  ArrowLeft,
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  Loader2,
  QrCode,
  PackageSearch,
  Lock,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, formatINR } from '../api';
import BrandLogo, { BrandMark } from './BrandLogo';
import PetalOverlay from './PetalOverlay';
import TiltGlassCard from './TiltGlassCard';

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
];

const UPI_APPS = [
  { name: 'Google Pay', suffix: '@okaxis' },
  { name: 'PhonePe', suffix: '@ybl' },
  { name: 'Paytm', suffix: '@paytm' },
  { name: 'BHIM UPI', suffix: '@upi' },
];

export default function PaymentModal({
  target,
  onClose,
  onPaymentSuccess,
  onGoToTrack,
}) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(600);

  useEffect(() => {
    if (!target || receipt) return;
    setSecondsLeft(600);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [target, receipt]);

  if (!target) return null;

  const isOrder = target.type === 'order';
  const isPass = target.type === 'pass';
  const record = target.record || {};

  const amount = isOrder
    ? record.total
    : isPass
      ? record.price
      : record.advance_amount || Math.round((record.estimated_total || 0) * 0.2);

  const targetCode = isOrder
    ? record.order_code
    : isPass
      ? record.pass_code
      : record.booking_code;

  let orderItems = [];
  if (isOrder) {
    if (Array.isArray(record.items)) {
      orderItems = record.items;
    } else if (record.items_json) {
      try {
        orderItems = JSON.parse(record.items_json);
      } catch {
        orderItems = [];
      }
    }
  }

  const methods = [
    { id: 'upi', label: 'UPI / Scan QR', sub: 'GPay, PhonePe, Paytm', icon: Smartphone },
    { id: 'card', label: 'Debit / Credit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
    { id: 'netbanking', label: 'NetBanking', sub: 'All major Indian banks', icon: Landmark },
    ...(isOrder ? [{ id: 'cod', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Banknote }] : []),
  ];

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const formatCardInput = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  };

  const formatExpiryInput = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  async function handlePay(e) {
    if (e) e.preventDefault();
    setError('');

    if (method === 'upi') {
      const cleanUpi = upiId.trim();
      if (!cleanUpi || !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(cleanUpi)) {
        setError('Please enter a valid UPI ID (e.g. yourname@okaxis or 9876543210@ybl).');
        return;
      }
    } else if (method === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (cardHolder.trim().length < 2) {
        setError('Please enter the cardholder name.');
        return;
      }
      if (digits.length < 13 || digits.length > 16) {
        setError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        setError('Please enter card expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setError('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
    }

    setProcessing(true);
    try {
      if (method === 'cod') {
        setReceipt({
          transactionRef: `COD-${targetCode}`,
          whatsappUrl: target.whatsappUrl,
          method: 'Cash on Delivery',
        });
        onPaymentSuccess();
        setProcessing(false);
        return;
      }

      const intent = await api.createPaymentIntent({
        target_type: target.type,
        target_code: targetCode,
        method,
      });

      if (intent.gateway === 'razorpay' && intent.razorpayKeyId && intent.gatewayOrderId) {
        await new Promise((resolve, reject) => {
          const openCheckout = () => {
            const rzp = new window.Razorpay({
              key: intent.razorpayKeyId,
              amount: intent.amount * 100,
              currency: 'INR',
              name: 'PhoolVatika Lucknow',
              description: `${targetCode} Payment`,
              order_id: intent.gatewayOrderId,
              handler: async (rzpResponse) => {
                try {
                  const verified = await api.verifyPayment({
                    intent_id: intent.intentId,
                    method,
                    razorpay_order_id: rzpResponse.razorpay_order_id,
                    razorpay_payment_id: rzpResponse.razorpay_payment_id,
                    razorpay_signature: rzpResponse.razorpay_signature,
                  });
                  setReceipt({
                    transactionRef: verified.transactionRef,
                    whatsappUrl: verified.whatsappUrl,
                    method: `RAZORPAY (${method.toUpperCase()})`,
                  });
                  onPaymentSuccess();
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error('Payment cancelled by user.')),
              },
              theme: { color: '#e11d48' },
            });
            rzp.open();
          };

          if (window.Razorpay) {
            openCheckout();
          } else {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = openCheckout;
            script.onerror = () => reject(new Error('Could not load Razorpay Checkout SDK.'));
            document.body.appendChild(script);
          }
        });
        return;
      }

      await new Promise((r) => setTimeout(r, 850));

      const cardLast4 = cardNumber.replace(/\D/g, '').slice(-4) || '0000';
      const accountLabel =
        method === 'upi'
          ? upiId.trim()
          : method === 'netbanking'
            ? bankName
            : `Card ending ${cardLast4}`;

      const verified = await api.verifyPayment({
        intent_id: intent.intentId,
        method,
        account_label: accountLabel,
      });

      setReceipt({
        transactionRef: verified.transactionRef,
        whatsappUrl: verified.whatsappUrl,
        method:
          method === 'upi'
            ? `UPI (${selectedUpiApp})`
            : method === 'netbanking'
              ? `NetBanking (${bankName})`
              : `Card •••• ${cardLast4}`,
      });
      onPaymentSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <PetalOverlay />

      {/* Top Payment Gateway Header */}
      <header className="sticky top-0 z-30 bg-[#3B0A18] text-white border-b border-rose-400/20 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-pink-100 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Store</span>
            </button>
            <BrandLogo size="sm" darkBg subtitle="Secured Payment Gateway" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!receipt && (
              <div className="hidden xs:flex sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-mono font-semibold text-amber-200">
                <Clock className="w-3.5 h-3.5" />
                <span>{mins}:{secs}</span>
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-xs font-bold text-emerald-200">
              <Lock className="w-3.5 h-3.5" />
              <span>256-Bit SSL</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 relative z-20">
        {receipt ? (
          <div className="max-w-xl mx-auto bg-white rounded-[2rem] border border-rose-200 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white px-6 py-7 text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-pink-200">
                Payment Successful
              </p>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold">
                {formatINR(amount)} Paid
              </h1>
              <p className="text-xs text-pink-100">
                Thank you! Your Lucknow order/booking has been confirmed.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="bg-[#FFF7F8] rounded-2xl p-4 sm:p-5 border border-rose-100 text-xs sm:text-sm space-y-2.5">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Reference Code</span>
                  <span className="font-mono font-bold text-[#2D0A14]">{targetCode}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Transaction ID</span>
                  <span className="font-mono font-semibold text-rose-700">
                    {receipt.transactionRef}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Payment Mode</span>
                  <span className="font-semibold text-[#2D0A14]">{receipt.method}</span>
                </div>
                {record.customer_name && (
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-500">Customer</span>
                    <span className="font-semibold text-[#2D0A14]">
                      {record.customer_name} ({record.customer_phone})
                    </span>
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {receipt.whatsappUrl && (
                  <a
                    href={receipt.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-xs sm:text-sm font-bold shadow-md transition"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    Send Receipt on WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToTrack(targetCode);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs sm:text-sm font-bold shadow-md transition"
                >
                  <PackageSearch className="w-4 h-4" />
                  Track Live Status
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-full border border-rose-200 text-xs font-bold text-[#2D0A14] hover:bg-rose-50 transition"
              >
                Return to PhoolVatika Store
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Summary & Payable Breakdown */}
            <section className="lg:col-span-5 bg-white rounded-3xl border border-rose-100 shadow-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    {isOrder
                      ? 'Flower Order Checkout'
                      : isPass
                        ? 'Monthly Puja Pass (3 Days FREE Trial)'
                        : 'Event 20% Advance Payment'}
                  </span>
                  <h1 className="font-serif-display text-2xl font-bold text-[#2D0A14] mt-2">
                    Order Summary
                  </h1>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-gray-500 uppercase font-semibold">Ref ID</p>
                  <p className="font-mono text-xs font-bold text-rose-700">{targetCode}</p>
                </div>
              </div>

              {/* Customer Details */}
              <div className="rounded-2xl bg-[#FFF7F8] border border-rose-100 p-4 text-xs space-y-1.5">
                <p className="font-bold text-[#2D0A14]">
                  {record.customer_name} · {record.customer_phone}
                </p>
                <p className="text-gray-600">
                  {isOrder || isPass
                    ? `${record.delivery_address}${record.city ? `, ${record.city}` : ''}`
                    : `${record.venue_address || 'Lucknow Venue'}`}
                </p>
                {isOrder && record.delivery_date && (
                  <p className="text-rose-700 font-semibold">
                    Delivery Slot: {record.delivery_date} ({record.delivery_slot})
                  </p>
                )}
                {isPass && (
                  <p className="text-rose-700 font-semibold">
                    Starts {record.start_date} · {record.morning_slot}
                  </p>
                )}
                {!isOrder && !isPass && record.event_date && (
                  <p className="text-rose-700 font-semibold">
                    Event Date: {record.event_date} · {record.theme_color}
                  </p>
                )}
              </div>

              {/* Itemized Breakdown */}
              <div className="space-y-2.5 text-xs sm:text-sm border-t border-b border-rose-100 py-4">
                {isOrder &&
                  orderItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span className="text-gray-700">
                        {item.name} × {item.qty}
                      </span>
                      <span className="font-semibold text-[#2D0A14]">
                        {formatINR(item.lineTotal || item.price * item.qty)}
                      </span>
                    </div>
                  ))}

                {isPass && (
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-700">
                      {record.plan_name} ({record.daily_weight}/day)
                    </span>
                    <span className="font-semibold text-[#2D0A14]">{formatINR(record.price)}</span>
                  </div>
                )}

                {!isOrder && !isPass && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-700">{record.package_title}</span>
                      <span className="font-semibold text-[#2D0A14]">
                        {formatINR(record.estimated_total)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-rose-700">
                      <span>20% Advance Payable Now</span>
                      <span className="font-bold">{formatINR(amount)}</span>
                    </div>
                  </>
                )}

                {isOrder && record.discount > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-700 font-medium">
                    <span>Promo Discount ({record.promo_code})</span>
                    <span>-{formatINR(record.discount)}</span>
                  </div>
                )}

                {isOrder && (
                  <div className="flex justify-between gap-2 text-gray-600">
                    <span>Delivery Fee</span>
                    <span>
                      {Number(record.delivery_fee) === 0 ? 'FREE' : formatINR(record.delivery_fee)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#2D0A14]">Total Payable</span>
                <span className="font-serif-display text-2xl sm:text-3xl font-bold text-rose-700">
                  {formatINR(amount)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Verified Lucknow merchant · Instant confirmation &amp; refund protection</span>
              </div>
            </section>

            {/* Right Column: Payment Methods & Gateway Action */}
            <section className="lg:col-span-7 bg-white rounded-3xl border border-rose-100 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-[#3B0A18] to-[#5B0E24] text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-lg sm:text-xl font-bold">
                    Choose Payment Method
                  </h2>
                  <p className="text-xs text-pink-200">
                    Select UPI, Card, NetBanking{isOrder ? ', or Cash on Delivery' : ''}
                  </p>
                </div>
                <ShieldCheck className="w-6 h-6 text-emerald-300 shrink-0" />
              </div>

              <form onSubmit={handlePay} className="p-5 sm:p-7 space-y-5">
                {/* Method Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {methods.map((m) => {
                    const Icon = m.icon;
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMethod(m.id);
                          setError('');
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-start gap-3 ${
                          active
                            ? 'border-rose-500 bg-rose-50/75 shadow-sm'
                            : 'border-rose-100 hover:border-rose-300 bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-[#2D0A14]">{m.label}</p>
                          <p className="text-[11px] text-gray-500">{m.sub}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* UPI Form */}
                {method === 'upi' && (
                  <div className="bg-[#FFF7F8] rounded-2xl p-4 sm:p-5 border border-rose-100 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-24 h-24 rounded-2xl bg-white border border-rose-200 flex flex-col items-center justify-center shrink-0 shadow-xs">
                        <QrCode className="w-14 h-14 text-[#3B0A18]" />
                        <span className="text-[9px] font-bold text-rose-600 mt-0.5">SCAN UPI</span>
                      </div>
                      <div className="space-y-2 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-[#2D0A14]">
                          Pay with UPI App or ID
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {UPI_APPS.map((app) => (
                            <button
                              key={app.name}
                              type="button"
                              onClick={() => {
                                setSelectedUpiApp(app.name);
                                if (!upiId.includes('@')) {
                                  const base = (record.customer_phone || 'customer').replace(/\D/g, '') || 'user';
                                  setUpiId(`${base}${app.suffix}`);
                                } else {
                                  setUpiId(`${upiId.split('@')[0]}${app.suffix}`);
                                }
                              }}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition ${
                                selectedUpiApp === app.name
                                  ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                                  : 'bg-white text-[#2D0A14] border-rose-200 hover:border-rose-400'
                              }`}
                            >
                              {app.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#2D0A14] block mb-1">
                        Enter UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="e.g. 9876543210@okaxis or name@ybl"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>
                )}

                {/* Card Form + Live 3D Glass Card Preview */}
                {method === 'card' && (
                  <div className="bg-[#FFF7F8] rounded-2xl p-4 sm:p-5 border border-rose-100 space-y-4">
                    <div className="max-w-xs mx-auto">
                      <TiltGlassCard className="p-4 text-white min-h-[150px] flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-200">
                            PhoolVatika Pay
                          </span>
                          <BrandMark className="w-7 h-7" />
                        </div>
                        <p className="font-mono text-sm font-bold tracking-[0.18em] text-white my-3">
                          {cardNumber || '•••• •••• •••• ••••'}
                        </p>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="uppercase tracking-wider truncate max-w-[160px] text-white/90">
                            {cardHolder.trim() || 'CARDHOLDER NAME'}
                          </span>
                          <span className="font-mono font-bold text-amber-200">
                            {cardExpiry || 'MM/YY'}
                          </span>
                        </div>
                      </TiltGlassCard>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-600 uppercase">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Name printed on card"
                        className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-600 uppercase">
                        Card Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        placeholder="1234 5678 9012 3456"
                        className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-mono font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-gray-600 uppercase">
                          Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="08/29"
                          className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-mono font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-gray-600 uppercase">CVV</label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="•••"
                          className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-mono font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* NetBanking */}
                {method === 'netbanking' && (
                  <div className="bg-[#FFF7F8] rounded-2xl p-4 sm:p-5 border border-rose-100 space-y-3">
                    <label className="text-xs font-bold text-[#2D0A14] block">
                      Select Popular Bank
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setBankName(bank)}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left truncate transition ${
                            bankName === bank
                              ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                              : 'bg-white text-[#2D0A14] border-rose-200 hover:border-rose-400'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-[#2D0A14] focus:outline-none focus:border-rose-500"
                    >
                      {POPULAR_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                      <option value="Bank of Baroda">Bank of Baroda</option>
                      <option value="Canara Bank">Canara Bank</option>
                      <option value="IndusInd Bank">IndusInd Bank</option>
                    </select>
                  </div>
                )}

                {/* Cash on Delivery */}
                {method === 'cod' && (
                  <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200 text-xs sm:text-sm text-rose-950">
                    Pay <span className="font-bold">{formatINR(amount)}</span> via cash or doorstep
                    UPI QR scan when our Lucknow delivery florist arrives.
                  </div>
                )}

                {error && (
                  <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-bold text-sm shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 transition disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing Secure Payment...
                    </>
                  ) : method === 'cod' ? (
                    `Confirm Cash on Delivery (${formatINR(amount)})`
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Pay {formatINR(amount)} Securely
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
