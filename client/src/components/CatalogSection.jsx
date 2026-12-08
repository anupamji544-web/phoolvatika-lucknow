import { Plus, Minus, X, MessageCircle, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppLink, formatINR } from '../api';

export default function CatalogSection({
  id,
  title,
  subtitle,
  items,
  itemType = 'product',
  cart,
  onAddToCart,
  onUpdateQtyByKey,
  whatsappNumber,
  onViewOnly,
  isFocused = false,
}) {
  const [selectedTiers, setSelectedTiers] = useState({});
  const [quickView, setQuickView] = useState(null);

  const getSelectedTier = (item) => {
    if (!item.pricing_tiers?.length) return null;
    const chosenSize = selectedTiers[item.id] || item.pricing_tiers[0].size;
    return item.pricing_tiers.find((t) => t.size === chosenSize) || item.pricing_tiers[0];
  };

  const getCartKey = (item, tier) => {
    if (itemType === 'puja') {
      return tier ? `puja-${item.id}-${tier.size}` : `puja-${item.id}`;
    }
    return `product-${item.id}`;
  };

  const getCartQty = (cartKey) =>
    cart.find((c) => (c.cartKey || `${c.item_type || 'product'}-${c.id}`) === cartKey)?.qty || 0;

  if (!items || items.length === 0) return null;

  return (
    <section id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Clean Section Header */}
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
            {title}
          </h2>
          {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>

        {onViewOnly && !isFocused && (
          <button
            onClick={onViewOnly}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-red-700 transition"
          >
            View Section
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Responsive 2-Col Mobile / 4-Col Desktop Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {items.map((item) => {
          const tier = itemType === 'puja' ? getSelectedTier(item) : null;
          const displayPrice = tier ? tier.price : item.price;
          const displayMrp = tier ? tier.mrp : item.original_price;
          const cartKey = getCartKey(item, tier);
          const qty = getCartQty(cartKey);
          const subtext = item.stems_info || item.contents_info;

          return (
            <div
              key={`${itemType}-${item.id}`}
              className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 border border-rose-100/80 shadow-[0_2px_14px_rgba(190,18,60,0.04)] hover:shadow-[0_14px_34px_rgba(190,18,60,0.1)] transition-all duration-300 flex flex-col"
            >
              {/* Clean Photo (no clutter overlays) */}
              <div
                onClick={() => setQuickView({ item, tier })}
                className="aspect-[4/3.6] rounded-2xl overflow-hidden bg-[#FFF7F8] mb-3 cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Clean Title + 1-line info */}
              <div className="px-0.5 flex-1 flex flex-col">
                <h3
                  onClick={() => setQuickView({ item, tier })}
                  className="font-bold text-[#2D0A14] text-xs sm:text-base leading-snug line-clamp-2 min-h-[2.1rem] sm:min-h-0 cursor-pointer hover:text-rose-600 transition"
                >
                  {item.name}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{subtext}</p>

                {/* Optional 250g / 500g / 1kg Selector */}
                {tier && item.pricing_tiers?.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {item.pricing_tiers.map((t) => {
                      const active = tier.size === t.size;
                      return (
                        <button
                          key={t.size}
                          type="button"
                          onClick={() =>
                            setSelectedTiers((prev) => ({ ...prev, [item.id]: t.size }))
                          }
                          className={`py-1.5 rounded-xl text-center border transition ${
                            active
                              ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                              : 'bg-[#FFF7F8] text-gray-700 border-rose-100 hover:border-rose-300'
                          }`}
                        >
                          <span className="block text-[11px] font-bold">{t.size}</span>
                          <span
                            className={`block text-[10px] ${
                              active ? 'text-pink-200' : 'text-rose-600'
                            }`}
                          >
                            {formatINR(t.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Price + Add */}
                <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm sm:text-lg font-extrabold text-[#2D0A14]">
                      {formatINR(displayPrice)}
                    </span>
                    {displayMrp && (
                      <span className="hidden sm:inline text-xs text-gray-400 line-through">
                        {formatINR(displayMrp)}
                      </span>
                    )}
                  </div>

                  {qty === 0 ? (
                    <button
                      onClick={() =>
                        onAddToCart({
                          cartKey,
                          id: item.id,
                          item_type: itemType,
                          box_size: tier ? tier.size : null,
                          name: tier ? `${item.name} (${tier.size})` : item.name,
                          category: tier ? `${item.category} · ${tier.weight}` : item.category,
                          price: displayPrice,
                          image: item.image,
                        })
                      }
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold shadow-xs transition active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-[#3B0A18] text-white rounded-full p-1">
                      <button
                        onClick={() => onUpdateQtyByKey(cartKey, qty - 1)}
                        className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold min-w-[16px] text-center">{qty}</span>
                      <button
                        onClick={() => onUpdateQtyByKey(cartKey, qty + 1)}
                        className="w-6 h-6 rounded-full bg-rose-500 hover:bg-pink-500 flex items-center justify-center transition"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Quick View Modal */}
      {quickView && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-xl w-full overflow-hidden shadow-2xl grid sm:grid-cols-2">
            <div className="h-56 sm:h-auto bg-[#FFF7F8]">
              <img
                src={quickView.item.image}
                alt={quickView.item.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-rose-600 uppercase">
                      {quickView.item.category}
                    </span>
                    <h3 className="font-serif-display text-xl font-bold text-[#2D0A14] mt-0.5">
                      {quickView.item.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => setQuickView(null)}
                    className="p-1.5 rounded-full hover:bg-rose-50 text-gray-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                  {quickView.item.description}
                </p>
                <p className="mt-3 text-xs font-semibold text-[#2D0A14] bg-[#FFF7F8] px-3 py-2 rounded-xl border border-rose-100">
                  {quickView.tier
                    ? quickView.tier.weight
                    : quickView.item.stems_info || quickView.item.contents_info}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-rose-100 flex items-center gap-2">
                <button
                  onClick={() => {
                    const activeTier =
                      itemType === 'puja' ? getSelectedTier(quickView.item) : null;
                    const key = getCartKey(quickView.item, activeTier);
                    onAddToCart({
                      cartKey: key,
                      id: quickView.item.id,
                      item_type: itemType,
                      box_size: activeTier ? activeTier.size : null,
                      name: activeTier
                        ? `${quickView.item.name} (${activeTier.size})`
                        : quickView.item.name,
                      category: activeTier
                        ? `${quickView.item.category} · ${activeTier.weight}`
                        : quickView.item.category,
                      price: activeTier ? activeTier.price : quickView.item.price,
                      image: quickView.item.image,
                    });
                    setQuickView(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold"
                >
                  Add ·{' '}
                  {formatINR(
                    quickView.tier ? quickView.tier.price : quickView.item.price
                  )}
                </button>
                <a
                  href={buildWhatsAppLink(
                    whatsappNumber,
                    `Hi PhoolVatika Lucknow! 🌸 I want to order "${quickView.item.name}" (${formatINR(
                      quickView.tier ? quickView.tier.price : quickView.item.price
                    )}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full bg-rose-50 text-[#25D366] hover:bg-rose-100"
                  title="Order on WhatsApp"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
