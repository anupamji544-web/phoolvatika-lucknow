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
  UserCheck,
  LogOut,
  LogIn,
  Check,
  ChevronDown,
  Home,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import BrandLogo from './BrandLogo';

const THEME_OPTIONS = [
  {
    id: 'blue',
    name: 'Light Blue',
    desc: 'Fresh Sky & Azure',
    bgDot: '#EFF8FF',
    accentDot: '#0EA5E9',
  },
  {
    id: 'rose',
    name: 'Rose Pink',
    desc: 'Classic Blush & Crimson',
    bgDot: '#FFF7F8',
    accentDot: '#E11D48',
  },
  {
    id: 'dark-velvet',
    name: 'Dark Velvet',
    desc: 'Midnight Maroon & Pink',
    bgDot: '#12060A',
    accentDot: '#F43F5E',
  },
  {
    id: 'dark',
    name: 'Dark Ocean',
    desc: 'Deep Navy & Sky',
    bgDot: '#081526',
    accentDot: '#38BDF8',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    desc: 'Botanical Ivory & Green',
    bgDot: '#F7F6F2',
    accentDot: '#059669',
  },
];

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
  onSelectTheme,
  userSession,
  onLogout,
}) {
  const [themeOpen, setThemeOpen] = useState(false);
  const themeMenuRef = useRef(null);

  useEffect(() => {
    if (!themeOpen) return;
    const handleOutside = (e) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [themeOpen]);

  const currentTheme = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];
  const goHome = () => {
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const sectionTabs = [
    { id: 'single', label: 'Daily Flowers', shortLabel: 'Daily', hint: '250g+ · 6 AM Fresh', icon: Leaf },
    { id: 'bouquets', label: 'Bouquets', shortLabel: 'Bouquets', hint: 'Custom + Under ₹1,000', icon: Flower2 },
    { id: 'varmala', label: 'Varmala', shortLabel: 'Varmala', hint: 'Luxury Jaimala Pairs', icon: HeartHandshake },
    { id: 'puja', label: 'Puja Path', shortLabel: 'Puja', hint: 'Daily Mandir Boxes', icon: Sparkles },
    { id: 'samagri', label: 'Pooja Items', shortLabel: 'Pooja', hint: 'Diyas, Hawan & Kits', icon: Flame },
    { id: 'events', label: 'Events', shortLabel: 'Events', hint: 'Wedding & Birthday', icon: CalendarHeart },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#FFF7F8]/95 border-b border-rose-950/[0.06]">
        {/* Row 1: Brand + Lucknow Area | Search | Home, Theme, Track, Studio, Login, Bag */}
        <div className="max-w-[1600px] mx-auto w-full px-2.5 sm:px-5 lg:px-8 py-2 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left Corner: Brand + Location */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={goHome}
              className="group shrink-0"
              title="Go to Home Page"
            >
              <BrandLogo size="md" subtitle="Lucknow Only" />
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

          {/* Right Corner: Home, Theme, Track, Studio, Login, Bag */}
          <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
            <button
              type="button"
              onClick={goHome}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 rounded-full border text-xs font-semibold transition shadow-2xs ${
                activeTab === 'home'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-gray-700 border-rose-100 hover:text-rose-600'
              }`}
              title="Home Page"
              aria-label="Home Page"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">Home</span>
            </button>

            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 rounded-full bg-white text-[#2D0A14] border border-rose-100 hover:text-rose-600 transition text-xs font-semibold shadow-2xs"
                title={`Site Theme (${currentTheme.name}) — choose from 5 colors`}
                aria-label="Choose Site Theme"
              >
                {theme === 'dark' || theme === 'dark-velvet' ? (
                  <Moon className="w-4 h-4 text-rose-500 shrink-0" />
                ) : theme === 'emerald' ? (
                  <Palette className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 text-rose-500 shrink-0" />
                )}
                <span className="hidden xl:inline">{currentTheme.name}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70 hidden xl:inline" />
              </button>

              {themeOpen && (
                <div className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-1.25rem)] rounded-2xl bg-white border border-rose-100 shadow-2xl p-2 z-50 space-y-1">
                  <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Site Theme (5 Colors)
                  </p>
                  {THEME_OPTIONS.map((opt) => {
                    const active = opt.id === theme;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onSelectTheme(opt.id);
                          setThemeOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition ${
                          active
                            ? 'bg-rose-50 text-[#2D0A14] font-bold'
                            : 'hover:bg-rose-50/80 text-gray-700'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-gray-300/70 shrink-0 flex items-center justify-center shadow-2xs"
                          style={{ backgroundColor: opt.bgDot }}
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: opt.accentDot }}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#2D0A14] leading-tight">
                            {opt.name}
                          </p>
                          <p className="text-[10px] text-gray-500 truncate">{opt.desc}</p>
                        </div>
                        {active && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('track')}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 rounded-full border text-xs font-semibold transition shadow-2xs ${activeTab === 'track'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-gray-700 border-rose-100 hover:text-rose-600'
                }`}
              title="Track Order"
              aria-label="Track Order"
            >
              <PackageSearch className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">Track</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 rounded-full border text-xs font-semibold transition shadow-2xs ${activeTab === 'admin'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-gray-700 border-rose-100 hover:text-rose-600'
                }`}
              title="Studio Admin"
              aria-label="Studio Admin"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">Studio</span>
            </button>

            {userSession && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 rounded-full bg-white text-[#2D0A14] border border-rose-100 hover:text-rose-600 transition text-xs font-semibold shadow-2xs"
                title={userSession.type === 'member' ? `Signed in as ${userSession.name} — click to logout` : 'Browsing as Guest — click to Login / Sign Up'}
                aria-label={userSession.type === 'member' ? 'Logout' : 'Login or Sign Up'}
              >
                {userSession.type === 'member' ? (
                  <>
                    <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="hidden xl:inline max-w-[84px] truncate">{userSession.name}</span>
                    <LogOut className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="hidden xl:inline">Login</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={onOpenCart}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-600 hover:from-pink-600 hover:to-red-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-rose-500/20 transition active:scale-95 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Bag</span>
              <span className="min-w-[18px] sm:min-w-[22px] h-[18px] sm:h-[22px] px-1 rounded-full bg-white text-rose-600 text-[10px] sm:text-xs font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Row 2: Full-Width Corner-to-Corner Large Equal Tabs */}
        <div className="hidden lg:block max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 pb-3">
          <nav className="w-full grid grid-cols-7 items-center gap-2 bg-white p-1.5 rounded-2xl shadow-[0_2px_12px_rgba(190,18,60,0.06)] border border-rose-100">
            <button
              type="button"
              onClick={goHome}
              className={`w-full relative group flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition-all hover:-translate-y-0.5 after:content-[''] after:absolute after:bottom-1 after:inset-x-4 after:h-[2px] after:rounded-full after:bg-amber-400 after:scale-x-0 after:origin-left group-hover:after:scale-x-100 after:transition-transform after:duration-300 ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-rose-700 hover:bg-rose-50/80'
              }`}
            >
              <Home className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
              <span>Home</span>
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#3B0A18] text-white text-[10px] font-semibold shadow-lg whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-40">
                All Sections
              </span>
            </button>
            {sectionTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(active ? 'home' : item.id)}
                  className={`w-full relative group flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition-all hover:-translate-y-0.5 after:content-[''] after:absolute after:bottom-1 after:inset-x-4 after:h-[2px] after:rounded-full after:bg-amber-400 after:scale-x-0 after:origin-left group-hover:after:scale-x-100 after:transition-transform after:duration-300 ${active
                    ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm'
                    : 'text-gray-700 hover:text-rose-700 hover:bg-rose-50/80'
                    }`}
                >
                  <Icon className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
                  <span>{item.label}</span>
                  <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#3B0A18] text-white text-[10px] font-semibold shadow-lg whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-40">
                    {item.hint}
                  </span>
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

      {/* Mobile & Tablet Bottom Dock */}
      <div className="lg:hidden fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 w-[96%] max-w-xl">
        <div className="bg-[#3B0A18]/95 backdrop-blur-xl text-rose-200 rounded-2xl px-1.5 py-2 shadow-2xl border border-rose-400/20 grid grid-cols-6 gap-1">
          {sectionTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(active ? 'home' : item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition ${active ? 'text-white bg-rose-500 shadow-xs' : 'hover:text-white'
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
