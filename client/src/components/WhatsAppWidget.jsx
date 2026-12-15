import { X, Flower2, HeartHandshake, Cake, PackageCheck, ArrowUpRight, Flame, Send } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppLink } from '../api';
import WhatsAppIcon from './WhatsAppIcon';

export default function WhatsAppWidget({ whatsappNumber }) {
  const [open, setOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const quickTopics = [
    {
      label: 'Puja Path & Flower Boxes',
      desc: 'Mini, Medium, Large pooja boxes & samagri',
      icon: Flame,
      text: 'Hi PhoolVatika Lucknow! 🙏 I want to order a Puja Flower Box / Pooja Samagri.',
    },
    {
      label: 'Fresh Flower Bouquet',
      desc: 'Affordable bouquets under ₹1,000 in Lucknow',
      icon: Flower2,
      text: 'Hi PhoolVatika Lucknow! 🌸 I would like to order a fresh flower bouquet for today.',
    },
    {
      label: 'Marriage, Varmala & Mandap',
      desc: 'Royal Varmala pairs, stage & haldi in Lucknow',
      icon: HeartHandshake,
      text: 'Hi PhoolVatika Lucknow! 💍 I want to order luxury Wedding Varmala / Mandap decoration.',
    },
    {
      label: 'Birthday Party Decor',
      desc: 'Floral arches, balloons & tables in Lucknow',
      icon: Cake,
      text: 'Hi PhoolVatika Lucknow! 🎂 I want to book birthday party flower & balloon decoration.',
    },
    {
      label: 'Order Support & Tracking',
      desc: 'Check live bouquet or event status',
      icon: PackageCheck,
      text: 'Hi PhoolVatika Lucknow! 📦 I need an update on my order / event booking.',
    },
  ];

  return (
    <div className="fixed bottom-24 right-3 sm:right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[calc(100vw-2rem)] sm:w-80 max-h-[72dvh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-rose-100 overflow-hidden animate-in fade-in slide-in-from-bottom-3">
          <div className="bg-[#3B0A18] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center text-white shadow-inner">
                <WhatsAppIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-sm">PhoolVatika Concierge</p>
                <p className="text-xs text-pink-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                  Typically replies in 2 mins
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition"
              aria-label="Close WhatsApp concierge"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2 bg-[#FFF7F8]">
            <p className="text-xs font-medium text-gray-500 px-1 mb-2">
              Tap a topic to start a pre-filled WhatsApp chat:
            </p>
            {quickTopics.map((topic) => {
              const Icon = topic.icon;
              return (
                <a
                  key={topic.label}
                  href={buildWhatsAppLink(whatsappNumber, topic.text)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-rose-100 hover:border-rose-300 hover:shadow-sm transition group"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-600 group-hover:text-white transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#2D0A14] truncate">{topic.label}</p>
                    <p className="text-xs text-gray-500 truncate">{topic.desc}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-rose-600 shrink-0" />
                </a>
              );
            })}

            {/* Custom Message Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const text = customMsg.trim() || 'Hi PhoolVatika Lucknow! 🌸';
                window.open(buildWhatsAppLink(whatsappNumber, text), '_blank', 'noreferrer');
                setCustomMsg('');
              }}
              className="pt-2 flex items-center gap-2"
            >
              <input
                type="text"
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="Type your WhatsApp message..."
                className="flex-1 px-3 py-2 rounded-full bg-white border border-rose-200 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-400"
              />
              <button
                type="submit"
                className="p-2.5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white shadow-sm transition shrink-0"
                title="Send on WhatsApp"
                aria-label="Send WhatsApp message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1fb857] text-white font-semibold px-4 py-3.5 rounded-full shadow-xl shadow-rose-900/25 transition-all hover:scale-105 active:scale-95"
        aria-label="WhatsApp Concierge"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span className="hidden sm:inline text-sm">WhatsApp Us</span>
      </button>
    </div>
  );
}
