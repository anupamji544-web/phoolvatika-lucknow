import {
  Plus,
  Minus,
  X,
  MessageCircle,
  ArrowRight,
  Eye,
  ShoppingBag,
  Rotate3d,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sun,
  Image as ImageIcon,
  Star,
} from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { buildWhatsAppLink, formatINR } from '../api';

const Bouquet3DViewer = lazy(() => import('./Bouquet3DViewer'));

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
  const [view3D, setView3D] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [lightingMode, setLightingMode] = useState('studio');
  const [viewMode3D, setViewMode3D] = useState('3d');
  const [cameraAngle, setCameraAngle] = useState({ x: 14, y: 4 });
  const viewer3DRef = useRef(null);

  const isBouquetSection = id === 'bouquets-section';

  const open3DView = (item, tier) => {
    setAutoRotate(true);
    setLightingMode('studio');
    setViewMode3D('3d');
    setCameraAngle({ x: 14, y: 4 });
    setView3D({ item, tier });
  };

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

      {/* Responsive Grid: 1-col tiny phones, 2-col phones, 3-col tablets, 4-col desktop */}
      <div className="grid grid-cols-1 min-[375px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {items.map((item, idx) => {
          const tier = itemType === 'puja' ? getSelectedTier(item) : null;
          const displayPrice = tier ? tier.price : item.price;
          const displayMrp = tier ? tier.mrp : item.original_price;
          const cartKey = getCartKey(item, tier);
          const qty = getCartQty(cartKey);
          const subtext = item.stems_info || item.contents_info;

          return (
            <div
              key={`${itemType}-${item.id}`}
              style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
              className="pv-fade-up group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 border border-rose-100/80 shadow-[0_4px_16px_rgba(190,18,60,0.05)] hover:shadow-[0_18px_38px_rgba(14,165,233,0.18)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
            >
              {/* Photo + Hover Mini-Action Bar */}
              <div
                onClick={() => setQuickView({ item, tier })}
                data-cursor="Quick View"
                className="pv-card-sheen relative aspect-[4/3.6] rounded-2xl overflow-hidden bg-[#FFF7F8] mb-3 cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {item.badge && (
                  <span className="absolute top-2 left-2 z-10 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-amber-200 border border-white/20 text-[9px] sm:text-[10px] font-bold shadow-sm max-w-[65%] truncate">
                    {item.badge}
                  </span>
                )}
                {isBouquetSection && (
                  <button
                    type="button"
                    data-cursor="360° 3D"
                    onClick={(e) => {
                      e.stopPropagation();
                      open3DView(item, tier);
                    }}
                    className="absolute top-2 right-2 z-10 px-2.5 py-1 rounded-full bg-black/65 hover:bg-black/85 text-white text-[10px] font-bold backdrop-blur-md border border-white/25 inline-flex items-center gap-1 shadow-md transition hover:scale-105"
                    title="Open 3D View"
                  >
                    <Rotate3d className="w-3 h-3 text-sky-300" />
                    3D
                  </button>
                )}
                <div className="hidden md:flex items-center justify-center gap-1.5 absolute inset-x-2 bottom-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-10">
                  {isBouquetSection && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        open3DView(item, tier);
                      }}
                      className="px-2.5 py-1.5 rounded-full bg-[#3B0A18] text-white text-[10px] font-bold shadow-md inline-flex items-center gap-1 transition hover:scale-105"
                      title="Interactive 3D View"
                    >
                      <Rotate3d className="w-3 h-3 text-amber-300" />
                      3D View
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickView({ item, tier });
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-[#2D0A14] text-[10px] font-bold shadow-md inline-flex items-center gap-1 transition hover:scale-105"
                    title="Quick View"
                  >
                    <Eye className="w-3 h-3 text-rose-600" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart({
                        cartKey,
                        id: item.id,
                        item_type: itemType,
                        box_size: tier ? tier.size : null,
                        name: tier ? `${item.name} (${tier.size})` : item.name,
                        category: tier ? `${item.category} · ${tier.weight}` : item.category,
                        price: displayPrice,
                        image: item.image,
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-[10px] font-bold shadow-md inline-flex items-center gap-1 transition hover:scale-105"
                    title="Quick Add to Bag"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    Quick Add
                  </button>
                  <a
                    href={buildWhatsAppLink(
                      whatsappNumber,
                      `Hi PhoolVatika Lucknow! 🌸 I want to order "${item.name}" (${formatINR(displayPrice)}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105"
                    title="Order on WhatsApp"
                    aria-label={`Order ${item.name} on WhatsApp`}
                  >
                    <MessageCircle className="w-3 h-3 fill-current" />
                  </a>
                </div>
              </div>

              {/* Clean Title + Rating + 1-line info */}
              <div className="px-0.5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-1.5">
                  <h3
                    onClick={() => setQuickView({ item, tier })}
                    className="font-bold text-[#2D0A14] text-xs sm:text-base leading-snug line-clamp-2 min-h-[2.1rem] sm:min-h-0 cursor-pointer hover:text-rose-600 transition"
                  >
                    {item.name}
                  </h3>
                  {item.rating && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      {Number(item.rating).toFixed(1)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{subtext}</p>

                {/* Optional 250g / 500g / 1kg Selector */}
                {tier && item.pricing_tiers?.length > 0 && (
                  <div className="mt-2.5 sm:mt-3 grid grid-cols-3 gap-1 sm:gap-1.5">
                    {item.pricing_tiers.map((t) => {
                      const active = tier.size === t.size;
                      return (
                        <button
                          key={t.size}
                          type="button"
                          onClick={() =>
                            setSelectedTiers((prev) => ({ ...prev, [item.id]: t.size }))
                          }
                          className={`py-1.5 rounded-xl text-center border transition ${active
                            ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                            : 'bg-[#FFF7F8] text-gray-700 border-rose-100 hover:border-rose-300'
                            }`}
                        >
                          <span className="block text-[11px] font-bold">{t.size}</span>
                          <span
                            className={`block text-[10px] ${active ? 'text-pink-200' : 'text-rose-600'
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
                      className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-pink-600 hover:to-red-700 text-white text-xs font-bold shadow-xs transition active:scale-95 shrink-0"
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

      {/* Interactive Real 3D Bouquet Viewer Modal */}
      {view3D && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4">
          <div className="bg-white rounded-3xl sm:rounded-[2rem] max-w-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-rose-200">
            <div className="bg-gradient-to-r from-[#3B0A18] to-[#5B0E24] text-white px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Rotate3d className="w-5 h-5 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-pink-200">
                    Real 3D Bouquet Studio · WebGL
                  </p>
                  <h3 className="font-serif-display text-base sm:text-lg font-bold leading-tight truncate">
                    {view3D.item.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setView3D(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition shrink-0"
                aria-label="Close 3D view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3D Interactive WebGL Stage */}
            <div className="relative h-[46dvh] min-h-[260px] max-h-[420px] sm:h-96 sm:max-h-none bg-gradient-to-b from-[#061322] via-[#0B3659] to-[#07192d] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none shrink-0">
              {/* Responsive top overlay controls (wrap cleanly without overlapping on narrow phones) */}
              <div className="absolute top-2.5 inset-x-2.5 sm:top-3 sm:inset-x-3 z-10 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
                {viewMode3D === '3d' ? (
                  <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 bg-black/45 backdrop-blur-md rounded-full p-0.5 sm:p-1 border border-white/15">
                    {[
                      { key: 'front', label: 'Front' },
                      { key: 'side', label: 'Side' },
                      { key: 'top', label: 'Top' },
                    ].map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          setAutoRotate(false);
                          viewer3DRef.current?.setPreset(preset.key);
                        }}
                        className="px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold text-white/90 hover:bg-white/20 transition"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 ml-auto">
                  {viewMode3D === '3d' && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightingMode((m) => (m === 'studio' ? 'warm' : 'studio'))
                      }
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold border backdrop-blur-md transition ${
                        lightingMode === 'warm'
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-black/45 text-white border-white/15 hover:bg-black/65'
                      }`}
                      title="Toggle Warm / Daylight Studio Lighting"
                    >
                      <Sun className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>{lightingMode === 'warm' ? 'Warm' : 'Daylight'}</span>
                    </button>
                  )}

                  <div className="flex items-center bg-black/45 backdrop-blur-md rounded-full p-0.5 border border-white/15">
                    <button
                      type="button"
                      onClick={() => setViewMode3D('3d')}
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition ${
                        viewMode3D === '3d'
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <Rotate3d className="w-3 h-3" />
                      3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode3D('photo')}
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition ${
                        viewMode3D === 'photo'
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      Photo
                    </button>
                  </div>
                </div>
              </div>

              {viewMode3D === '3d' ? (
                <Suspense
                  fallback={
                    <div className="flex flex-col items-center gap-2 text-pink-100">
                      <Rotate3d className="w-7 h-7 animate-spin text-amber-300" />
                      <span className="text-xs font-semibold">Building 3D bouquet...</span>
                    </div>
                  }
                >
                  <Bouquet3DViewer
                    ref={viewer3DRef}
                    item={view3D.item}
                    autoRotate={autoRotate}
                    lightingMode={lightingMode}
                    onUserInteract={() => setAutoRotate(false)}
                    onAngleChange={setCameraAngle}
                  />
                </Suspense>
              ) : (
                <div className="w-52 h-52 sm:w-72 sm:h-72 rounded-3xl overflow-hidden border-2 border-white/30 shadow-2xl">
                  <img
                    src={view3D.item.image}
                    alt={view3D.item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <span className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] truncate px-2.5 sm:px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-[10px] sm:text-[11px] font-semibold text-amber-200 border border-white/15 pointer-events-none text-center">
                {viewMode3D === '3d' ? (
                  <>
                    <span className="sm:hidden">
                      Drag to rotate · {cameraAngle.y}° · Tilt {cameraAngle.x}°
                    </span>
                    <span className="hidden sm:inline">
                      360° Real 3D · Drag to orbit · Y: {cameraAngle.y}° · Tilt: {cameraAngle.x}°
                    </span>
                  </>
                ) : (
                  view3D.item.stems_info || 'Handcrafted Fresh Bouquet'
                )}
              </span>
            </div>

            {/* 3D Controls & Add to Bag */}
            <div className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 bg-[#FFF7F8] shrink-0">
              <div className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5">
                {viewMode3D === '3d' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((a) => !a)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                        autoRotate
                          ? 'bg-[#3B0A18] text-white border-[#3B0A18]'
                          : 'bg-white text-[#2D0A14] border-rose-200'
                      }`}
                    >
                      {autoRotate ? 'Pause Spin' : 'Auto Spin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => viewer3DRef.current?.zoomIn()}
                      className="p-2 rounded-full bg-white border border-rose-200 text-[#2D0A14] hover:bg-rose-50"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => viewer3DRef.current?.zoomOut()}
                      className="p-2 rounded-full bg-white border border-rose-200 text-[#2D0A14] hover:bg-rose-50"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoRotate(true);
                        viewer3DRef.current?.resetView();
                      }}
                      className="p-2 rounded-full bg-white border border-rose-200 text-[#2D0A14] hover:bg-rose-50"
                      title="Reset 3D View"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const activeTier = itemType === 'puja' ? getSelectedTier(view3D.item) : null;
                  const key = getCartKey(view3D.item, activeTier);
                  onAddToCart({
                    cartKey: key,
                    id: view3D.item.id,
                    item_type: itemType,
                    box_size: activeTier ? activeTier.size : null,
                    name: activeTier ? `${view3D.item.name} (${activeTier.size})` : view3D.item.name,
                    category: activeTier
                      ? `${view3D.item.category} · ${activeTier.weight}`
                      : view3D.item.category,
                    price: activeTier ? activeTier.price : view3D.item.price,
                    image: view3D.item.image,
                  });
                  setView3D(null);
                }}
                className="w-full sm:w-auto sm:ml-auto px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shadow-md text-center"
              >
                Add to Bag · {formatINR(view3D.tier ? view3D.tier.price : view3D.item.price)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
