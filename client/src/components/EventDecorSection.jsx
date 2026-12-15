import { Users, MessageCircle, CalendarPlus } from 'lucide-react';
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
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shadow-xs transition"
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
                ? 'bg-[#3B0A18] text-white'
                : 'bg-white text-gray-600 border border-rose-100 hover:text-rose-700'
                }`}
            >
              {f === 'All' ? 'All Events' : f}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map((pkg) => (
          <div
            key={pkg.id}
            className="group bg-white rounded-3xl overflow-hidden border border-rose-100/80 shadow-[0_2px_14px_rgba(190,18,60,0.04)] hover:shadow-[0_14px_34px_rgba(14,165,233,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-44 overflow-hidden bg-[#FFF7F8]">
              <img
                src={pkg.image}
                alt={pkg.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="hidden md:flex items-center gap-1.5 absolute right-3 bottom-3 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                <button
                  type="button"
                  onClick={() => onBookEvent(pkg)}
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
                  className="p-1.5 rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105"
                  title="Ask on WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                </a>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold text-rose-600 uppercase">{pkg.event_type}</p>
                <h3 className="font-bold text-base text-[#2D0A14] mt-0.5 line-clamp-1">
                  {pkg.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-rose-500" />
                  {pkg.capacity}
                </p>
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
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold transition"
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
