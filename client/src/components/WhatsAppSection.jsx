import {
  Leaf,
  Flower2,
  HeartHandshake,
  Flame,
  CalendarHeart,
  ArrowUpRight,
  Plus,
  Check,
  X,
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

const DEFAULT_QUICK_MESSAGES = [
  'Send 250g Genda + 250g Desi Gulab tomorrow 6 AM',
  'Book Daily Puja Flower Monthly Pass (500g/day)',
  'Need Wedding Varmala pair details & rates',
  'Share quote for Marriage / Birthday decoration',
  'Send Fresh Flower Bouquet today',
  'Order Puja Flower Box & Samagri kit',
];

export default function WhatsAppSection({ whatsappNumber, city }) {
  const [selectedTopics, setSelectedTopics] = useState([PRESETS[0].id]);
  const [quickOptions, setQuickOptions] = useState(DEFAULT_QUICK_MESSAGES);
  const [selectedQuickOpts, setSelectedQuickOpts] = useState([]);
  const [customOptionInput, setCustomOptionInput] = useState('');
  const [note, setNote] = useState('');

  const toggleTopic = (id) => {
    setSelectedTopics((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const selectAllTopics = () => {
    setSelectedTopics(PRESETS.map((p) => p.id));
  };

  const syncNoteWithOption = (prevNote, opt, adding) => {
    const line = `• ${opt}`;
    const lines = prevNote
      .split('\n')
      .map((l) => l.trimEnd())
      .filter(Boolean);
    if (adding) {
      if (lines.includes(line) || lines.includes(opt)) return prevNote;
      return [...lines, line].join('\n');
    }
    return lines.filter((l) => l !== line && l !== opt).join('\n');
  };

  const toggleQuickOption = (opt) => {
    const isSelected = selectedQuickOpts.includes(opt);
    setSelectedQuickOpts((prev) =>
      isSelected ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
    setNote((prevNote) => syncNoteWithOption(prevNote, opt, !isSelected));
  };

  const handleSelectAllQuick = () => {
    setSelectedQuickOpts(quickOptions);
    setNote((prevNote) =>
      quickOptions.reduce((acc, opt) => syncNoteWithOption(acc, opt, true), prevNote)
    );
  };

  const handleClearQuick = () => {
    setNote((prevNote) =>
      selectedQuickOpts.reduce((acc, opt) => syncNoteWithOption(acc, opt, false), prevNote)
    );
    setSelectedQuickOpts([]);
  };

  const handleAddCustomOption = (e) => {
    e.preventDefault();
    const cleaned = customOptionInput.trim();
    if (!cleaned) return;
    if (!quickOptions.includes(cleaned)) {
      setQuickOptions((prev) => [...prev, cleaned]);
    }
    if (!selectedQuickOpts.includes(cleaned)) {
      setSelectedQuickOpts((prev) => [...prev, cleaned]);
      setNote((prevNote) => syncNoteWithOption(prevNote, cleaned, true));
    }
    setCustomOptionInput('');
  };

  const handleRemoveCustomOption = (opt) => {
    setQuickOptions((prev) => prev.filter((item) => item !== opt));
    setSelectedQuickOpts((prev) => prev.filter((item) => item !== opt));
    setNote((prevNote) => syncNoteWithOption(prevNote, opt, false));
  };

  const topicSummary =
    selectedTopics.length === PRESETS.length
      ? 'All Categories Selected'
      : selectedTopics.join(' + ');

  const message = [
    `Namaste PhoolVatika Lucknow! 🌸`,
    `Inquiry: *${topicSummary}*`,
    `Area: ${city}`,
    note.trim() ? `Details:\n${note.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section id="whatsapp-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-[0_6px_28px_rgba(190,18,60,0.05)] grid lg:grid-cols-12 gap-6 items-center">
        {/* Left: Multi-Select Category Tiles */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              Direct WhatsApp Ordering · Lucknow
            </div>
            <button
              type="button"
              onClick={selectAllTopics}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-100 transition"
            >
              Select All Categories ({selectedTopics.length}/{PRESETS.length})
            </button>
          </div>

          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
              Order or Customize on WhatsApp
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Tap one or multiple categories below and add as many quick options as you want.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-2.5">
            {PRESETS.map((p) => {
              const Icon = p.icon;
              const active = selectedTopics.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleTopic(p.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition ${active
                    ? 'bg-[#3B0A18] text-white border-[#3B0A18] shadow-sm'
                    : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                    }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-rose-500 text-white' : 'bg-white text-rose-600'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate">{p.label}</p>
                    <p
                      className={`text-[11px] truncate ${active ? 'text-pink-200' : 'text-gray-500'
                        }`}
                    >
                      {p.sub}
                    </p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${active ? 'bg-[#25D366] text-white' : 'bg-rose-100 text-rose-500'
                      }`}
                  >
                    {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Quick WhatsApp Multi-Option Composer */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white rounded-3xl p-6 space-y-4 shadow-xl shadow-rose-950/15">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-pink-200 uppercase tracking-wider">
                Instant Chat ({selectedTopics.length} selected)
              </p>
              <h3 className="font-serif-display text-lg sm:text-xl font-bold mt-0.5 leading-snug">
                {topicSummary}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md shrink-0">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-semibold text-pink-200">
                Add as many options as you want ({selectedQuickOpts.length} added)
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleSelectAllQuick}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-pink-100 transition"
                >
                  Add All
                </button>
                {selectedQuickOpts.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearQuick}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-pink-200 transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {quickOptions.map((qm) => {
                const isAdded = selectedQuickOpts.includes(qm);
                const isCustom = !DEFAULT_QUICK_MESSAGES.includes(qm);
                return (
                  <div key={qm} className="inline-flex items-center max-w-full">
                    <button
                      type="button"
                      onClick={() => toggleQuickOption(qm)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition inline-flex items-center gap-1.5 text-left ${isAdded
                        ? 'bg-[#25D366] text-white border-[#25D366] font-semibold shadow-xs'
                        : 'bg-white/10 hover:bg-white/20 text-pink-100 border-white/15'
                        } ${isCustom ? 'rounded-r-none pr-1.5' : ''}`}
                    >
                      {isAdded ? (
                        <Check className="w-3 h-3 shrink-0" />
                      ) : (
                        <Plus className="w-3 h-3 shrink-0 text-pink-300" />
                      )}
                      <span className="truncate max-w-[calc(100vw-6rem)] sm:max-w-[240px]">{qm}</span>
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomOption(qm)}
                        className={`px-1.5 py-1 rounded-r-full border border-l-0 text-[11px] transition ${isAdded
                          ? 'bg-[#1fb857] border-[#25D366] text-white'
                          : 'bg-white/10 hover:bg-red-500/50 border-white/15 text-pink-200'
                          }`}
                        title="Remove custom option"
                        aria-label={`Remove ${qm}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add any new custom option */}
            <form onSubmit={handleAddCustomOption} className="flex items-center gap-1.5">
              <input
                type="text"
                value={customOptionInput}
                onChange={(e) => setCustomOptionInput(e.target.value)}
                placeholder="Add your own option (e.g. 2kg Marigold garland)..."
                className="min-w-0 flex-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] text-white placeholder:text-rose-200/60 focus:outline-none focus:border-pink-300"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition"
              >
                <Plus className="w-3 h-3" />
                Add Option
              </button>
            </form>

            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Tap any options above to add multiple items here, or type your own request for ${city}...`}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-black/25 border border-white/15 text-xs text-white placeholder:text-rose-200/60 focus:outline-none focus:border-pink-300"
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
