import {
  Flower2,
  Search,
  ShoppingBag,
  MapPin,
  PackageSearch,
  LayoutDashboard,
  CalendarHeart,
  Flame,
  HeartHandshake,
  Sparkles,
  Leaf,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  cartCount,
  onOpenCart,
  city,
  setCity,
  theme,
  onCycleTheme,
}) {
  const sectionTabs = [
    { id: 'single', label: 'Daily Flowers', icon: Leaf },
    { id: 'bouquets', label: 'Bouquets', icon: Flower2 },
    { id: 'varmala', label: 'Varmala', icon: HeartHandshake },
    { id: 'puja', label: 'Puja Path', icon: Sparkles },
    { id: 'samagri', label: 'Pooja Items', icon: Flame },
    { id: 'events', label: 'Events', icon: CalendarHeart },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#FFF7F8]/90 border-b border-rose-950/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          {/* Brand + Lucknow Area */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 text-left group shrink-0"
              title="Show all sections"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shadow-sm">
                <Flower2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif-display font-bold text-lg tracking-tight text-[#2D0A14] block leading-none">
                  PhoolVatika
                </span>
                <span className="text-[9px] font-bold text-rose-600 tracking-[0.14em] uppercase">
                  Lucknow Only
                </span>
              </div>
            </button>

            <div className="hidden 2xl:flex items-center gap-1 pl-2.5 pr-2 py-1 rounded-full bg-white text-[11px] text-gray-600 border border-rose-100 shrink-0">
              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-transparent font-semibold text-[#2D0A14] focus:outline-none cursor-pointer"
                aria-label="Select Lucknow area"
              >
                <option value="Gomti Nagar, Lucknow">Gomti Nagar</option>
                <option value="Hazratganj, Lucknow">Hazratganj</option>
                <option value="Indira Nagar, Lucknow">Indira Nagar</option>
                <option value="Aliganj, Lucknow">Aliganj</option>
                <option value="Alambagh, Lucknow">Alambagh</option>
                <option value="Mahanagar, Lucknow">Mahanagar</option>
              </select>
            </div>
          </div>

          {/* 6 Equal-Distance Section Tabs */}
          <nav className="hidden lg:grid grid-cols-6 items-center gap-1 bg-white p-1 rounded-full shadow-[0_2px_10px_rgba(190,18,60,0.06)] border border-rose-100 shrink-0">
            {sectionTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(active ? 'home' : item.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-rose-700 hover:bg-rose-50/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utilities: Search, Track, Studio, Bag */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex relative w-40">
              <Search className="w-3.5 h-3.5 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-2 rounded-full bg-white text-xs text-[#2D0A14] placeholder:text-gray-400 border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <button
              onClick={onCycleTheme}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-white text-[#2D0A14] border border-rose-100 hover:text-rose-600 transition text-xs font-semibold"
              title={`Switch Theme (Current: ${theme})`}
              aria-label="Switch Theme"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-rose-500" />
              ) : theme === 'emerald' ? (
                <Palette className="w-4 h-4 text-emerald-600" />
              ) : (
                <Sun className="w-4 h-4 text-rose-500" />
              )}
              <span className="hidden xl:inline capitalize">{theme === 'rose' ? 'Pink' : theme}</span>
            </button>

            <button
              onClick={() => setActiveTab('track')}
              className={`p-2 rounded-full border transition ${
                activeTab === 'track'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-gray-600 border-rose-100 hover:text-rose-600'
              }`}
              title="Track Order"
              aria-label="Track Order"
            >
              <PackageSearch className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`p-2 rounded-full border transition ${
                activeTab === 'admin'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-gray-600 border-rose-100 hover:text-rose-600'
              }`}
              title="Studio Admin"
              aria-label="Studio Admin"
            >
              <LayoutDashboard className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenCart}
              className="flex items-center gap-2 pl-3.5 pr-2.5 py-2 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-semibold text-xs shadow-md shadow-rose-500/20 transition active:scale-95 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-white text-rose-600 text-[11px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Search */}
        <div className="xl:hidden max-w-7xl mx-auto px-4 sm:px-6 pb-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Genda, Gulab, bouquets, varmala, pooja items..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white text-xs border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Dock (Equal 6-column grid) */}
      <div className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[96%] max-w-md">
        <div className="bg-[#3B0A18]/95 backdrop-blur-xl text-rose-200 rounded-full px-1.5 py-1.5 shadow-2xl border border-rose-400/20 grid grid-cols-6 gap-0.5">
          {sectionTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(active ? 'home' : item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition ${
                  active ? 'text-white bg-rose-500 shadow-xs' : 'hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="text-[9px] font-semibold whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
