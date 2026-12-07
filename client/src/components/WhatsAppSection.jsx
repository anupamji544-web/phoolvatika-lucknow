import {
  Leaf,
  Flower2,
  HeartHandshake,
  Flame,
  CalendarHeart,
  ArrowUpRight,
} from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppLink } from '../api';
import WhatsAppIcon from './WhatsAppIcon';

const PRESETS = [
  {
    id: 'Daily Flowers (250g+)',
    label: 'Daily Flowers (250g+)',
    sub: 'Genda, Gulab, Mogra, Kamal',
    icon: Leaf,
  },
  {
    id: 'Flower Bouquet',
    label: 'Flower Bouquet',
    sub: 'Fresh bouquets under ₹1,000',
    icon: Flower2,
  },
  {
    id: 'Wedding Varmala',
    label: 'Wedding Varmala',
    sub: 'Luxury Jaimala pairs',
    icon: HeartHandshake,
  },
  {
    id: 'Puja Path & Samagri',
    label: 'Puja Path & Samagri',
    sub: 'Puja boxes, diyas & kits',
    icon: Flame,
  },
  {
    id: 'Marriage / Birthday Decor',
    label: 'Event Decoration',
    sub: 'Marriage, birthday & haldi',
    icon: CalendarHeart,
  },
];

export default function WhatsAppSection({ whatsappNumber, city }) {
  const [topic, setTopic] = useState(PRESETS[0].id);
  const [note, setNote] = useState('Hi PhoolVatika Lucknow! I want to order fresh flowers today.');

  const quickMessages = [
    'Send 250g Genda + 250g Desi Gulab tomorrow 6 AM',
    'Book Daily Puja Flower Monthly Pass (500g/day)',
    'Need Wedding Varmala pair details & rates',
    'Share quote for Marriage / Birthday decoration',
  ];

  const message = [
    `Namaste PhoolVatika Lucknow! 🌸`,
    `Inquiry: *${topic}*`,
    `Area: ${city}`,
    note.trim() ? `Details: ${note.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section id="whatsapp-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-[0_6px_28px_rgba(190,18,60,0.05)] grid lg:grid-cols-12 gap-6 items-center">
        {/* Left: Quick Preset Tiles */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            Direct WhatsApp Ordering · Lucknow
          </div>

          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
              Order or Customize on WhatsApp
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Tap a category below or send a quick message directly to our Lucknow florists.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRESETS.map((p) => {
              const Icon = p.icon;
              const active = topic === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTopic(p.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition ${
                    active
                      ? 'bg-[#3B0A18] text-white border-[#3B0A18] shadow-sm'
                      : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-rose-500 text-white' : 'bg-white text-rose-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate">{p.label}</p>
                    <p
                      className={`text-[11px] truncate ${
                        active ? 'text-pink-200' : 'text-gray-500'
                      }`}
                    >
                      {p.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Quick WhatsApp Message Box */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white rounded-3xl p-6 space-y-4 shadow-xl shadow-rose-950/15">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-pink-200 uppercase tracking-wider">
                Instant Chat
              </p>
              <h3 className="font-serif-display text-xl font-bold mt-0.5">{topic}</h3>
            </div>
            <div className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-pink-200 block mb-1.5">
              Your WhatsApp Message (tap a quick message or type your own)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {quickMessages.map((qm) => (
                <button
                  key={qm}
                  type="button"
                  onClick={() => setNote(qm)}
                  className="text-[10px] px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-pink-100 border border-white/10 transition text-left"
                >
                  {qm}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`e.g. 500g Genda + 250g Desi Gulab tomorrow 6 AM in ${city}`}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-rose-200/60 focus:outline-none focus:border-pink-300"
            />
          </div>

          <a
            href={buildWhatsAppLink(whatsappNumber, message)}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
          >
            <WhatsAppIcon className="w-5 h-5" />
            Send on WhatsApp
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
