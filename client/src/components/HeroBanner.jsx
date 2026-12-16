import { MapPin, Tag, ArrowRight, Flower2, Sparkles, Clock, Rotate3d, Truck } from 'lucide-react';
import TiltGlassCard from './TiltGlassCard';
import { BrandMark } from './BrandLogo';

export default function HeroBanner({ onApplyPromo, onJumpToSection }) {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-4">
      <div className="pv-fade-up relative overflow-hidden bg-white rounded-3xl sm:rounded-[2rem] p-5 sm:p-8 lg:p-10 border border-rose-100 shadow-[0_12px_40px_rgba(14,165,233,0.1)] flex flex-col lg:flex-row lg:items-center justify-between gap-7 sm:gap-8">
        {/* Ambient Decorative Floral Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 w-64 h-64 rounded-full bg-rose-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-amber-300/15 blur-3xl"
        />

        {/* Subtle Decorative Floral Corner SVG */}
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 text-rose-500/[0.06]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M100 15c15 28 38 42 70 40-18 27-16 54 5 77-31 4-54 20-65 50-18-26-44-36-75-30 15-28 11-55-12-77 31-6 54-24 77-60z" />
        </svg>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-rose-700 text-[11px] sm:text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            Lucknow Only · 6 AM Puja & Express Delivery
          </div>

          <h1 className="font-serif-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold text-[#2D0A14] mt-3 leading-tight">
            Fresh Flowers, Bouquets, Varmala &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F43F5E] via-[#EC4899] to-[#F59E0B] italic font-semibold">
              Puja Essentials.
            </span>
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-gray-600 max-w-xl leading-relaxed">
            Cleanly organized sections — daily flowers from 250g, custom & 3D bouquets under
            ₹1,000, luxury wedding varmalas, puja boxes, and pooja samagri.
          </p>

          {/* Floral Visual Strip + Trust Metrics */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex -space-x-2.5">
              <img
                src="/images/hero-bouquet.jpg"
                alt="Fresh Roses"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-xs"
              />
              <img
                src="/images/puja-genda-rose.jpg"
                alt="Marigold Genda"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-xs"
              />
              <img
                src="/images/puja-shiv-lotus.jpg"
                alt="Kamal Lotus"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-xs"
              />
              <img
                src="/images/varmala-orchid-ivory.jpg"
                alt="Wedding Varmala"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-xs"
              />
            </div>
            <span className="text-xs font-semibold text-rose-700 flex items-center gap-1">
              <Flower2 className="w-3.5 h-3.5 text-rose-500" />
              Handpicked fresh every morning in Lucknow
            </span>
          </div>

          {/* Live Feature Highlight Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
              <Clock className="w-3 h-3" />
              60-Min Express
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
              <Truck className="w-3 h-3" />
              Free Delivery ₹499+
            </span>
            <button
              type="button"
              onClick={() => onJumpToSection('bouquets')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3B0A18] text-white hover:opacity-90 transition"
            >
              <Rotate3d className="w-3 h-3 text-amber-300" />
              Real 3D Bouquets
            </button>
          </div>

          {/* Editorial Split CTA Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onApplyPromo}
              className="pv-card-sheen group inline-flex items-stretch rounded-xl overflow-hidden border border-rose-200 bg-[#3B0A18] text-white shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <span className="px-4 py-2.5 text-xs font-bold tracking-wider uppercase flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-300" />
                Unlock 15% Off · PHOOL15
              </span>
              <span className="px-3 bg-white/15 border-l border-white/20 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToSection('single')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#2D0A14] text-xs font-bold border border-rose-200 transition hover:-translate-y-0.5 active:scale-95"
            >
              Explore Daily Flowers
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive 3D Frosted Glass Card + Morphing Gradient Orb */}
        <div
          data-cursor="Claim 15% Off"
          className="pv-float-slow relative z-10 shrink-0 w-full sm:w-[340px] mx-auto lg:mx-0"
        >
          <TiltGlassCard
            onClick={onApplyPromo}
            className="p-5 sm:p-6 text-white min-h-[195px] flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <BrandMark className="w-8 h-8" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200 block">
                    Privilege Pass
                  </span>
                  <span className="text-xs font-bold tracking-wider text-white">PHOOLVATIKA</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white">
                <Sparkles className="w-3 h-3 text-amber-300" />
                15% OFF
              </span>
            </div>

            <div className="my-4">
              <p className="font-mono text-sm sm:text-base font-bold tracking-[0.22em] text-white/95">
                PHOOL 15 • LKO • 06AM
              </p>
              <p className="text-[11px] text-white/80 mt-1">
                Free Lucknow morning delivery on orders ₹499+
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[11px] font-bold">
              <span className="text-amber-200">Tap card to auto-apply code</span>
              <span className="inline-flex items-center gap-1 text-white">
                Claim Now <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </TiltGlassCard>
        </div>
      </div>
    </section>
  );
}
