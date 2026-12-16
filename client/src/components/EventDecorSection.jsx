import { Users, MessageCircle, CalendarPlus, Star, Clock, Sparkles } from 'lucide-react';
import { buildWhatsAppLink, formatINR } from '../api';

export default function EventDecorSection({
  events,
  selectedEventType,
  setSelectedEventType,
  onBookEvent,
  whatsappNumber,
}) {
  const filters = ['All', 'Balloon Decoration', 'Marriage & Wedding', 'Birthday Party', 'Engagement & Haldi', 'Anniversary & Proposals', 'Corporate & Other'];

  return (
    <section id="events-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
            Marriage, Birthday & Event Decor
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Ready Lucknow venue packages or request a custom quote
          </p>
        </div>

        <button
          onClick={() => onBookEvent(null)}
          className="pv-card-sheen self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Custom Quote
        </button>
      </div>

      {/* Minimal Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar">
        {filters.map((f) => {
          const active = selectedEventType === f;
          return (
            <button
              key={f}
              onClick={() => setSelectedEventType(f)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${active
                ? 'bg-[#3B0A18] text-white shadow-sm'
                : 'bg-white text-gray-600 border border-rose-100 hover:text-rose-700 hover:border-rose-300'
                }`}
            >
              {f === 'All' ? 'All Events' : f}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map((pkg, idx) => (
          <div
            key={pkg.id}
            style={{ animationDelay: `${Math.min(idx * 55, 330)}ms` }}
            className="pv-fade-up group bg-white rounded-3xl overflow-hidden border border-rose-100/80 shadow-[0_4px_16px_rgba(190,18,60,0.05)] hover:shadow-[0_18px_38px_rgba(14,165,233,0.18)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div
              data-cursor="Explore Decor"
              onClick={() => onBookEvent(pkg)}
              className="pv-card-sheen relative h-44 overflow-hidden bg-[#FFF7F8] cursor-pointer"
            >
              <img
                src={pkg.image}
                alt={pkg.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {pkg.is_popular ? (
                <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-amber-200 border border-white/20 text-[10px] font-bold shadow-sm">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  Most Popular
                </span>
              ) : null}
              <div className="hidden md:flex items-center gap-1.5 absolute right-3 bottom-3 z-10 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBookEvent(pkg);
                  }}
                  className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-[#2D0A14] text-[10px] font-bold shadow-md transition hover:scale-105"
                >
                  Quick Book
                </button>
                <a
                  href={buildWhatsAppLink(
                    whatsappNumber,
                    `Hi PhoolVatika Lucknow! ✨ Interested in "${pkg.title}" (${formatINR(pkg.base_price)}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1.5 rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105"
                  title="Ask on WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                </a>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-rose-600 uppercase truncate">{pkg.event_type}</p>
                  {pkg.rating && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      {Number(pkg.rating).toFixed(1)}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-[#2D0A14] mt-0.5 line-clamp-1">
                  {pkg.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-rose-500" />
                    {pkg.capacity}
                  </span>
                  {pkg.duration && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-rose-500" />
                      {pkg.duration}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-rose-100/70 flex items-center justify-between gap-2">
                <span className="text-base font-extrabold text-[#2D0A14]">
                  {formatINR(pkg.base_price)}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={buildWhatsAppLink(
                      whatsappNumber,
                      `Hi PhoolVatika Lucknow! ✨ Interested in "${pkg.title}" (${formatINR(pkg.base_price)}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-full bg-rose-50 text-[#25D366] hover:bg-rose-100 transition"
                    title="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                  </a>
                  <button
                    onClick={() => onBookEvent(pkg)}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold transition active:scale-95"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
