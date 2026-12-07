import {
  X,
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
} from 'lucide-react';
import { useState } from 'react';
import { api, formatINR } from '../api';

export default function PaymentModal({
  target,
  onClose,
  onPaymentSuccess,
  onGoToTrack,
}) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('anupam@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8842');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('412');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  if (!target) return null;

  const isOrder = target.type === 'order';
  const isPass = target.type === 'pass';
  const amount = isOrder
    ? target.record.total
    : isPass
      ? target.record.price
      : target.record.advance_amount || Math.round(target.record.estimated_total * 0.2);
  const targetCode = isOrder
    ? target.record.order_code
    : isPass
      ? target.record.pass_code
      : target.record.booking_code;

  const methods = [
    { id: 'upi', label: 'UPI / QR', sub: 'GPay, PhonePe, Paytm', icon: Smartphone },
    { id: 'card', label: 'Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
    { id: 'netbanking', label: 'NetBanking', sub: 'All major banks', icon: Landmark },
    ...(isOrder ? [{ id: 'cod', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Banknote }] : []),
  ];

  async function handlePay() {
    setError('');
    setProcessing(true);
    try {
      if (method === 'cod') {
        // Already confirmed as COD on creation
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

      // If live Razorpay keys are configured on the server, open Razorpay Checkout SDK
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

      // Sandbox gateway verification
      await new Promise((r) => setTimeout(r, 900));

      const accountLabel =
        method === 'upi' ? upiId : method === 'netbanking' ? bankName : 'Card ending 8842';

      const verified = await api.verifyPayment({
        intent_id: intent.intentId,
        method,
        account_label: accountLabel,
      });

      setReceipt({
        transactionRef: verified.transactionRef,
        whatsappUrl: verified.whatsappUrl,
        method: method.toUpperCase(),
      });
      onPaymentSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-[2rem] max-w-lg w-full overflow-hidden shadow-2xl border border-emerald-950/10">
        {/* Header */}
        <div className="bg-[#3B0A18] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-pink-300 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              256-Bit Secured Checkout
            </p>
            <h3 className="font-serif-display text-xl font-bold mt-0.5">
              {receipt ? 'Payment Confirmed!' : `Pay ${formatINR(amount)}`}
            </h3>
            <p className="text-xs text-gray-300 mt-0.5">
              {isOrder ? 'Flower Order' : isPass ? '30-Day Puja Pass' : 'Event 20% Advance'} · Ref: <span className="font-mono">{targetCode}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-gray-300"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 sm:p-7 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-[#14221B]">Thank You! Booking Confirmed</h4>
              <p className="text-sm text-gray-600 mt-1">
                Paid <span className="font-bold text-[#14221B]">{formatINR(amount)}</span> via {receipt.method}
              </p>
            </div>

            <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-gray-200 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-gray-500">Reference Code</span>
                <span className="font-mono font-bold text-[#14221B]">{targetCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Transaction ID</span>
                <span className="font-mono font-semibold text-rose-700">{receipt.transactionRef}</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {receipt.whatsappUrl && (
                <a
                  href={receipt.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-bold shadow-md transition"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  Send Receipt on WhatsApp
                </a>
              )}
              <button
                onClick={() => {
                  onClose();
                  onGoToTrack(targetCode);
                }}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold transition"
              >
                <PackageSearch className="w-4 h-4" />
                Track Live Status
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Payment Method Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {methods.map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`p-3 rounded-2xl border text-left transition flex items-start gap-2.5 ${
                      active
                        ? 'border-rose-500 bg-rose-50/70 shadow-xs'
                        : 'border-gray-200 hover:border-rose-200 bg-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mt-0.5 ${active ? 'text-rose-600' : 'text-gray-500'}`} />
                    <div>
                      <p className="text-xs font-bold text-[#14221B]">{m.label}</p>
                      <p className="text-[11px] text-gray-500">{m.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Method-specific details */}
            {method === 'upi' && (
              <div className="bg-[#FFF7F8] rounded-2xl p-4 border border-rose-100 space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-white border border-rose-200 flex items-center justify-center shrink-0">
                    <QrCode className="w-12 h-12 text-[#3B0A18]" />
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p className="font-bold text-[#2D0A14]">Scan QR or enter UPI ID</p>
                    <p>Supports GPay, PhonePe, Paytm, BHIM & CRED Pay.</p>
                    <p className="text-rose-600 font-semibold">Instant auto-verification</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {method === 'card' && (
              <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-gray-200/80 space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-semibold focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase">Expiry</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-semibold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-semibold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-gray-200/80">
                <label className="text-xs font-bold text-[#14221B] block mb-2">Select Bank</label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {method === 'cod' && (
              <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200 text-xs text-rose-900">
                Pay <span className="font-bold">{formatINR(amount)}</span> via cash or UPI QR to our
                delivery florist when your blooms arrive.
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-600 font-medium bg-rose-50 p-2.5 rounded-xl">{error}</p>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-bold text-sm shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying Payment...
                </>
              ) : method === 'cod' ? (
                'Confirm Cash on Delivery'
              ) : (
                `Verify & Pay ${formatINR(amount)}`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
