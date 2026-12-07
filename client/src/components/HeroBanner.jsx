import { MapPin, Tag, ArrowRight } from 'lucide-react';

export default function HeroBanner({ onApplyPromo, onJumpToSection }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-[0_6px_28px_rgba(190,18,60,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            Lucknow Only · 6 AM Puja & Express Delivery
          </div>

          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#2D0A14] mt-3 leading-tight">
            Fresh Flowers, Bouquets, Varmala &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 italic font-semibold">
              Puja Essentials.
            </span>
          </h1>

          <p className="mt-2.5 text-sm text-gray-600">
            Cleanly organized sections — daily flowers from 250g, bouquets under ₹1,000, luxury
            wedding varmalas, puja boxes, and pooja samagri.
          </p>
        </div>

        {/* Clean Compact Promo Pill Card */}
        <div className="shrink-0 bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white rounded-3xl p-5 sm:min-w-[290px] flex flex-col justify-between shadow-lg shadow-rose-950/15">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-200">
              <Tag className="w-3.5 h-3.5" />
              Today Special · PHOOL15
            </span>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500 text-white">
              15% OFF
            </span>
          </div>
          <p className="text-xs text-rose-100 mt-2">
            Free Lucknow delivery on orders ₹499+
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <button
              onClick={onApplyPromo}
              className="flex-1 py-2.5 px-4 rounded-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-400 hover:to-red-400 text-white text-xs font-bold transition"
            >
              Claim 15% Off
            </button>
            <button
              onClick={() => onJumpToSection('single')}
              className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
              title="Jump to Daily Flowers"
              aria-label="Jump to Daily Flowers"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
