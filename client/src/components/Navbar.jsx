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
    { id: 'single', label: 'Daily Flowers', shortLabel: 'Daily', icon: Leaf },
    { id: 'bouquets', label: 'Bouquets', shortLabel: 'Bouquets', icon: Flower2 },
    { id: 'varmala', label: 'Varmala', shortLabel: 'Varmala', icon: HeartHandshake },
    { id: 'puja', label: 'Puja Path', shortLabel: 'Puja', icon: Sparkles },
    { id: 'samagri', label: 'Pooja Items', shortLabel: 'Pooja', icon: Flame },
    { id: 'events', label: 'Events', shortLabel: 'Events', icon: CalendarHeart },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#FFF7F8]/95 border-b border-rose-950/[0.06]">
        {/* Row 1: Brand + Lucknow Area | Search | Theme, Track, Studio, Bag (Corner to Corner) */}
        <div className="w-full px-3 sm:px-6 lg:px-10 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Corner: Brand + Location */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 text-left group shrink-0"
              title="Show all sections"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shadow-sm">
                <Flower2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <span className="font-serif-display font-bold text-base sm:text-xl tracking-tight text-[#2D0A14] block leading-tight">
                  PhoolVatika
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-rose-600 tracking-[0.12em] uppercase block">
                  Lucknow Only
                </span>
              </div>
            </button>

            <div className="hidden md:flex items-center gap-1.5 pl-3 pr-2.5 py-1.5 rounded-full bg-white text-xs text-gray-600 border border-rose-100 shrink-0 shadow-2xs">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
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
                <option value="Jankipuram, Lucknow">Jankipuram</option>
                <option value="Rajajipuram, Lucknow">Rajajipuram</option>
                <option value="Chowk, Lucknow">Chowk</option>
                <option value="Aminabad, Lucknow">Aminabad</option>
                <option value="Ashiyana, Lucknow">Ashiyana</option>
                <option value="Vikas Nagar, Lucknow">Vikas Nagar</option>
                <option value="Vrindavan Yojana, Lucknow">Vrindavan Yojana</option>
                <option value="Sushant Golf City, Lucknow">Sushant Golf City</option>
              </select>
            </div>
          </div>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Genda, Gulab, bouquets, varmala, pooja items..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white text-xs sm:text-sm text-[#2D0A14] placeholder:text-gray-400 border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 shadow-2xs"
            />
          </div>

          {/* Right Corner: Theme, Track, Studio, Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={onCycleTheme}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-white text-[#2D0A14] border border-rose-100 hover:text-rose-600 transition text-xs font-semibold shadow-2xs"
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
              <span className="hidden sm:inline capitalize">{theme === 'rose' ? 'Pink' : theme}</span>
            </button>

            <button
              onClick={() => setActiveTab('track')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full border text-xs font-semibold transition shadow-2xs ${
                activeTab === 'track'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-gray-700 border-rose-100 hover:text-rose-600'
              }`}
              title="Track Order"
              aria-label="Track Order"
            >
              <PackageSearch className="w-4 h-4" />
              <span className="hidden sm:inline">Track</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full border text-xs font-semibold transition shadow-2xs ${
                activeTab === 'admin'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-gray-700 border-rose-100 hover:text-rose-600'
              }`}
              title="Studio Admin"
              aria-label="Studio Admin"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Studio</span>
            </button>

            <button
              onClick={onOpenCart}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:pl-4 sm:pr-3 py-2 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-rose-500/20 transition active:scale-95 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="min-w-[20px] sm:min-w-[22px] h-[20px] sm:h-[22px] px-1 rounded-full bg-white text-rose-600 text-[11px] sm:text-xs font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Row 2: Full-Width Corner-to-Corner Large Equal Tabs */}
        <div className="hidden lg:block w-full px-4 sm:px-6 lg:px-10 pb-3">
          <nav className="w-full grid grid-cols-6 items-center gap-2 bg-white p-1.5 rounded-2xl shadow-[0_2px_12px_rgba(190,18,60,0.06)] border border-rose-100">
            {sectionTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(active ? 'home' : item.id)}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                      : 'text-gray-700 hover:text-rose-700 hover:bg-rose-50/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Search + Area Picker */}
        <div className="md:hidden w-full px-3 pb-2.5 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flowers, varmala..."
              className="w-full pl-9 pr-3 py-2 rounded-full bg-white text-xs border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-2.5 py-2 rounded-full bg-white text-[11px] font-semibold text-[#2D0A14] border border-rose-100 focus:outline-none max-w-[120px] truncate"
            aria-label="Select Lucknow area"
          >
            <option value="Gomti Nagar, Lucknow">Gomti Nagar</option>
            <option value="Hazratganj, Lucknow">Hazratganj</option>
            <option value="Indira Nagar, Lucknow">Indira Nagar</option>
            <option value="Aliganj, Lucknow">Aliganj</option>
            <option value="Alambagh, Lucknow">Alambagh</option>
            <option value="Mahanagar, Lucknow">Mahanagar</option>
            <option value="Jankipuram, Lucknow">Jankipuram</option>
            <option value="Rajajipuram, Lucknow">Rajajipuram</option>
            <option value="Chowk, Lucknow">Chowk</option>
            <option value="Aminabad, Lucknow">Aminabad</option>
            <option value="Ashiyana, Lucknow">Ashiyana</option>
            <option value="Vikas Nagar, Lucknow">Vikas Nagar</option>
            <option value="Vrindavan Yojana, Lucknow">Vrindavan Yojana</option>
            <option value="Sushant Golf City, Lucknow">Sushant Golf City</option>
          </select>
        </div>
      </header>

      {/* Mobile Bottom Dock (Equal 6-column full width) */}
      <div className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[96%] max-w-lg">
        <div className="bg-[#3B0A18]/95 backdrop-blur-xl text-rose-200 rounded-2xl px-1.5 py-2 shadow-2xl border border-rose-400/20 grid grid-cols-6 gap-1">
          {sectionTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(active ? 'home' : item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition ${
                  active ? 'text-white bg-rose-500 shadow-xs' : 'hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold whitespace-nowrap sm:hidden">{item.shortLabel}</span>
                <span className="text-[10px] font-bold whitespace-nowrap hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
