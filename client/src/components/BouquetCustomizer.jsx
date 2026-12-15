import { useEffect, useState } from 'react';
import {
  Wand2,
  Flower2,
  Sparkles,
  Check,
  Plus,
  ShoppingBag,
  MessageCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { buildWhatsAppLink, formatINR } from '../api';

const BOUQUET_SIZES = [
  { id: 'compact', label: 'Compact', stems: '8 Stems', price: 299 },
  { id: 'classic', label: 'Classic', stems: '15 Stems', price: 499, popular: true },
  { id: 'grand', label: 'Grand', stems: '24 Stems', price: 799 },
  { id: 'royal', label: 'Royal', stems: '36 Stems', price: 1199 },
];

const FLOWER_OPTIONS = [
  { id: 'red_roses', label: 'Red Roses', price: 0, image: '/images/hero-bouquet.jpg' },
  { id: 'pink_roses', label: 'Pink Roses', price: 40, image: '/images/bouquet-pink-roses.jpg' },
  { id: 'white_roses', label: 'White Roses', price: 40, image: '/images/bouquet-white-roses.jpg' },
  { id: 'purple_orchids', label: 'Purple Orchids', price: 140, image: '/images/bouquet-purple-orchids.jpg' },
  { id: 'blush_peonies', label: 'Blush Peonies', price: 160, image: '/images/bouquet-pastel-peony.jpg' },
  { id: 'sunflowers', label: 'Golden Sunflowers', price: 80, image: '/images/bouquet-sunflower-joy.jpg' },
  { id: 'mogra', label: 'Fragrant Mogra', price: 60, image: '/images/bouquet-mogra-jasmine.jpg' },
  { id: 'babys_breath', label: "Baby's Breath", price: 70, image: '/images/bouquet-babys-breath.jpg' },
];

const WRAP_OPTIONS = [
  { id: 'kraft', label: 'Kraft Artisan Paper', price: 0 },
  { id: 'sage', label: 'Pastel Sage Sheet', price: 30 },
  { id: 'silk', label: 'Blush Silk Wrap', price: 50 },
  { id: 'vase', label: 'Clear Glass Vase', price: 180 },
  { id: 'gift_box', label: 'Emerald Keepsake Box', price: 220 },
];

const RIBBON_COLORS = [
  { name: 'Rose Gold', hex: '#E11D48' },
  { name: 'Sky Blue', hex: '#0EA5E9' },
  { name: 'Ivory Pearl', hex: '#E5E7EB' },
  { name: 'Champagne Gold', hex: '#F59E0B' },
  { name: 'DeepCrimson', hex: '#9F1239' },
];

const ADDON_OPTIONS = [
  { id: 'card', label: 'Greeting Card', price: 25 },
  { id: 'chocolates', label: 'Chocolates (4 pcs)', price: 180 },
  { id: 'bento_cake', label: '350g Bento Cake', price: 349 },
];

export default function BouquetCustomizer({
  onAddToCart,
  whatsappNumber,
  city,
  defaultOpen = false,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [sizeId, setSizeId] = useState('classic');
  const [flowers, setFlowers] = useState(['red_roses', 'babys_breath']);
  const [wrapId, setWrapId] = useState('sage');
  const [ribbon, setRibbon] = useState('Rose Gold');
  const [addons, setAddons] = useState([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  const selectedSize = BOUQUET_SIZES.find((s) => s.id === sizeId) || BOUQUET_SIZES[1];
  const selectedWrap = WRAP_OPTIONS.find((w) => w.id === wrapId) || WRAP_OPTIONS[0];
  const selectedFlowerObjs = FLOWER_OPTIONS.filter((f) => flowers.includes(f.id));
  const selectedAddonObjs = ADDON_OPTIONS.filter((a) => addons.includes(a.id));

  const totalPrice =
    selectedSize.price +
    selectedFlowerObjs.reduce((s, f) => s + f.price, 0) +
    selectedWrap.price +
    selectedAddonObjs.reduce((s, a) => s + a.price, 0);

  const previewImage = selectedFlowerObjs[0]?.image || '/images/hero-bouquet.jpg';
  const flowerSummary = selectedFlowerObjs.map((f) => f.label).join(', ');

  const toggleFlower = (id) => {
    setFlowers((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleAddon = (id) => {
    setAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomToBag = () => {
    const cleanNote = note.trim();
    const spec = {
      sizeId,
      flowers,
      wrapId,
      ribbon,
      addons,
      note: cleanNote,
    };
    const key = `custom-bouquet-${sizeId}-${flowers.join('+')}-${wrapId}-${ribbon}-${addons.join('+')}-${cleanNote}`;
    onAddToCart({
      cartKey: key,
      id: 0,
      item_type: 'custom_bouquet',
      custom_spec: spec,
      name: `Custom ${selectedSize.label} Bouquet (${selectedSize.stems})`,
      category: `${flowerSummary} · ${selectedWrap.label} · ${ribbon === 'DeepCrimson' ? 'Crimson' : ribbon} Ribbon`,
      price: totalPrice,
      image: previewImage,
    });
  };

  const whatsappText = [
    `🌸 *Custom Bouquet Order — PhoolVatika (${city})*`,
    `• Size: ${selectedSize.label} (${selectedSize.stems})`,
    `• Flowers: ${flowerSummary}`,
    `• Presentation: ${selectedWrap.label}`,
    `• Ribbon: ${ribbon === 'DeepCrimson' ? 'Crimson' : ribbon}`,
    selectedAddonObjs.length
      ? `• Extras: ${selectedAddonObjs.map((a) => a.label).join(', ')}`
      : null,
    note.trim() ? `• Card Message: "${note.trim()}"` : null,
    `• *Estimated Price: ${formatINR(totalPrice)}*`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
      <div className="bg-white rounded-[2rem] border border-rose-200/80 shadow-[0_8px_30px_rgba(14,165,233,0.08)] overflow-hidden">
        {/* Top Trigger Header */}
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFF7F8]/70 border-b border-rose-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-rose-600">
                <Sparkles className="w-3 h-3" />
                Custom Florist Studio
              </span>
              <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#2D0A14]">
                Customize Your Own Bouquet
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Pick stem count, mix your favourite flowers, wrap or glass vase, ribbon &amp; greeting note.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs sm:text-sm font-bold shadow-md transition shrink-0"
          >
            <Flower2 className="w-4 h-4" />
            <span>{open ? 'Hide Customizer' : 'Customize Bouquet'}</span>
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Interactive Builder Panel */}
        {open && (
          <div className="p-5 sm:p-7 grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-8 space-y-5">
              {/* 1. Bouquet Size */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                  1. Choose Bouquet Size
                </p>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-4 gap-2.5">
                  {BOUQUET_SIZES.map((s) => {
                    const active = sizeId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSizeId(s.id)}
                        className={`p-3 rounded-2xl border text-left transition ${
                          active
                            ? 'bg-[#3B0A18] text-white border-[#3B0A18] shadow-sm'
                            : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-bold">{s.label}</span>
                          {s.popular && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className={`text-[11px] mt-0.5 ${active ? 'text-pink-200' : 'text-gray-500'}`}>
                          {s.stems}
                        </p>
                        <p className={`text-xs font-extrabold mt-1 ${active ? 'text-white' : 'text-rose-600'}`}>
                          {formatINR(s.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Mix Flowers (Multi-select) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    2. Pick Flowers (Select 1 or More)
                  </p>
                  <span className="text-[11px] font-semibold text-rose-600">
                    {flowers.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-4 gap-2">
                  {FLOWER_OPTIONS.map((fl) => {
                    const active = flowers.includes(fl.id);
                    return (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => toggleFlower(fl.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition ${
                          active
                            ? 'bg-rose-50 border-rose-500 text-[#2D0A14] shadow-2xs'
                            : 'bg-white border-rose-100 text-gray-700 hover:border-rose-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            active ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-500'
                          }`}
                        >
                          {active ? <Check className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] sm:text-xs font-bold truncate">{fl.label}</p>
                          <p className="text-[10px] text-rose-600 font-semibold">
                            {fl.price === 0 ? 'Included' : `+${formatINR(fl.price)}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Wrap & Presentation */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    3. Wrapping / Vase Style
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {WRAP_OPTIONS.map((w) => {
                      const active = wrapId === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setWrapId(w.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                              : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                          }`}
                        >
                          {w.label} {w.price > 0 ? `(+${formatINR(w.price)})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    4. Satin Ribbon Color
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {RIBBON_COLORS.map((rc) => {
                      const active = ribbon === rc.name;
                      return (
                        <button
                          key={rc.name}
                          type="button"
                          onClick={() => setRibbon(rc.name)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                              : 'bg-white text-[#2D0A14] border-rose-100 hover:border-rose-300'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/60 shrink-0"
                            style={{ backgroundColor: rc.hex }}
                          />
                          {rc.name === 'DeepCrimson' ? 'Crimson' : rc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 5. Add-ons & Custom Card Note */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    5. Celebration Add-Ons (Optional)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ADDON_OPTIONS.map((addon) => {
                      const active = addons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300'
                          }`}
                        >
                          {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {addon.label} (+{formatINR(addon.price)})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-2">
                    6. Ribbon / Gift Card Message
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Happy Birthday! With love from Lucknow..."
                    maxLength={120}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Right Live Bouquet Summary Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] text-white rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <img
                  src={previewImage}
                  alt="Custom Bouquet Preview"
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/25 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-pink-200">
                    Your Custom Design
                  </p>
                  <h4 className="font-serif-display text-lg font-bold leading-snug">
                    {selectedSize.label} ({selectedSize.stems})
                  </h4>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-pink-100 border-t border-b border-white/15 py-3">
                <p>
                  <span className="font-bold text-white">Flowers:</span> {flowerSummary}
                </p>
                <p>
                  <span className="font-bold text-white">Wrap:</span> {selectedWrap.label}
                </p>
                <p>
                  <span className="font-bold text-white">Ribbon:</span>{' '}
                  {ribbon === 'DeepCrimson' ? 'Crimson' : ribbon}
                </p>
                {selectedAddonObjs.length > 0 && (
                  <p>
                    <span className="font-bold text-white">Extras:</span>{' '}
                    {selectedAddonObjs.map((a) => a.label).join(', ')}
                  </p>
                )}
                {note.trim() && (
                  <p className="italic">
                    <span className="font-bold text-white not-italic">Note:</span> &ldquo;{note.trim()}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-pink-200">Custom Total</span>
                <span className="font-serif-display text-2xl font-extrabold text-white">
                  {formatINR(totalPrice)}
                </span>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAddCustomToBag}
                  className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add Custom Bouquet · {formatINR(totalPrice)}
                </button>
                <a
                  href={buildWhatsAppLink(whatsappNumber, whatsappText)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  Send Custom Design on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
