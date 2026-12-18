import { useEffect, useState, useCallback } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Truck,
  Sparkles,
  ExternalLink,
  X,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import { api, buildWhatsAppLink } from './api';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import CatalogSection from './components/CatalogSection';
import BouquetCustomizer from './components/BouquetCustomizer';
import MembershipWidget from './components/MembershipWidget';
import EventDecorSection from './components/EventDecorSection';
import PetalOverlay from './components/PetalOverlay';
import ScrollColorEngine from './components/ScrollColorEngine';
import FloralCursor from './components/FloralCursor';
import FloralEffectsStudio from './components/FloralEffectsStudio';
import OpeningSplash from './components/OpeningSplash';
import AuthGate from './components/AuthGate';
import AccountModal from './components/AccountModal';
import ReviewsSection from './components/ReviewsSection';
import DeliveryLocationsSection from './components/DeliveryLocationsSection';
import WhatsAppSection from './components/WhatsAppSection';
import CartDrawer from './components/CartDrawer';
import PaymentModal from './components/PaymentModal';
import EventBookingModal from './components/EventBookingModal';
import { TrackOrderView, AdminStudioView } from './components/TrackAndAdmin';
import WhatsAppWidget from './components/WhatsAppWidget';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [userSession, setUserSession] = useState(() => {
    try {
      const saved =
        localStorage.getItem('phoolvatika_user') || sessionStorage.getItem('phoolvatika_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [config, setConfig] = useState({ whatsappNumber: '919876543210', storeName: 'PhoolVatika' });
  const [activeTab, setActiveTab] = useState('home');
  const VALID_THEMES = ['blue', 'rose', 'dark-velvet', 'dark', 'emerald'];
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('phoolvatika_theme');
    return saved && VALID_THEMES.includes(saved) ? saved : 'blue';
  });
  const [city, setCity] = useState('Gomti Nagar, Lucknow');
  const [searchQuery, setSearchQuery] = useState('');

  const [products, setProducts] = useState([]);
  const [pujaItems, setPujaItems] = useState([]);
  const [passPlans, setPassPlans] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEventType, setSelectedEventType] = useState('All');

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('phoolvatika_cart') || '[]');
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [promo, setPromo] = useState(null);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [selectedEventPkg, setSelectedEventPkg] = useState(null);
  const [trackCode, setTrackCode] = useState('');
  const [toast, setToast] = useState(null);
  const [whatsappConfirmation, setWhatsappConfirmation] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('phoolvatika_theme', theme);
  }, [theme]);

  function handleSelectTheme(nextTheme) {
    setTheme(nextTheme);
  }

  function handleLogout() {
    localStorage.removeItem('phoolvatika_user');
    sessionStorage.removeItem('phoolvatika_user');
    setUserSession(null);
  }

  useEffect(() => {
    localStorage.setItem('phoolvatika_cart', JSON.stringify(cart));
  }, [cart]);

  const loadCatalog = useCallback(async () => {
    try {
      const [cfg, prods, puja, passes, evts] = await Promise.all([
        api.getConfig(),
        api.getProducts('All', searchQuery),
        api.getPujaItems('All', searchQuery),
        api.getPujaPassPlans(),
        api.getEvents(selectedEventType, searchQuery),
      ]);
      setConfig(cfg);
      setProducts(prods);
      setPujaItems(puja);
      setPassPlans(passes);
      setEvents(evts);
    } catch (err) {
      console.error('Catalog load error:', err);
    }
  }, [selectedEventType, searchQuery]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  function handleAddToCart(item) {
    const itemType = item.item_type || 'product';
    const key = item.cartKey || `${itemType}-${item.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => (i.cartKey || `${i.item_type || 'product'}-${i.id}`) === key);
      if (existing) {
        return prev.map((i) =>
          (i.cartKey || `${i.item_type || 'product'}-${i.id}`) === key
            ? { ...i, qty: i.qty + 1 }
            : i
        );
      }
      return [...prev, { ...item, item_type: itemType, cartKey: key, qty: 1 }];
    });
    showToast(`Added "${item.name}" to bag`);
  }

  function handleUpdateQtyByKey(key, qty) {
    if (qty <= 0) {
      setCart((prev) =>
        prev.filter((i) => (i.cartKey || `${i.item_type || 'product'}-${i.id}`) !== key)
      );
    } else {
      setCart((prev) =>
        prev.map((i) =>
          (i.cartKey || `${i.item_type || 'product'}-${i.id}`) === key ? { ...i, qty } : i
        )
      );
    }
  }

  function handleRemoveByKey(key) {
    setCart((prev) =>
      prev.filter((i) => (i.cartKey || `${i.item_type || 'product'}-${i.id}`) !== key)
    );
  }

  async function handleApplyHeroPromo() {
    let nextCart = cart;
    if (cart.length === 0 && products.length > 0) {
      handleAddToCart(products[0]);
      nextCart = [{ ...products[0], qty: 1 }];
    }
    const sub = nextCart.reduce((s, i) => s + i.price * i.qty, 0);
    const estDiscount = Math.round(sub * 0.15);
    setPromo({ code: 'PHOOL15', discount: estDiscount, description: 'Today Special 15% OFF' });
    setCartOpen(true);
    showToast('PHOOL15 (15% OFF) unlocked!');
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  // Cleanly separated catalog buckets
  const singleFlowers = pujaItems.filter((i) => i.category === 'Daily Puja Flowers');
  const pujaBoxes = pujaItems.filter((i) => i.category === 'Puja Flower Box');
  const poojaSamagri = pujaItems.filter((i) => i.category === 'Puja Samagri');
  const bouquets = products.filter((p) => p.category !== 'Varmala');
  const varmalas = products.filter((p) => p.category === 'Varmala');

  const showSection = (name) => activeTab === 'home' || activeTab === name;

  const introLayer = showIntro ? (
    <OpeningSplash onFinish={() => setShowIntro(false)} />
  ) : null;

  if (!userSession) {
    return (
      <>
        <FloralCursor />
        {introLayer}
        <AuthGate onAuthenticated={setUserSession} />
      </>
    );
  }

  if (paymentTarget) {
    return (
      <>
        <FloralCursor />
        {introLayer}
        <PaymentModal
          target={paymentTarget}
          onClose={() => setPaymentTarget(null)}
          onPaymentSuccess={() => {
            if (paymentTarget?.type === 'order') {
              setCart([]);
              setPromo(null);
            }
            showToast('Payment verified & booking confirmed!');
          }}
          onGoToTrack={(code) => {
            setTrackCode(code);
            setActiveTab('track');
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-0">
      <FloralCursor />
      {introLayer}
      <ScrollColorEngine theme={theme} />
      <PetalOverlay />
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        city={city}
        setCity={setCity}
        theme={theme}
        onSelectTheme={handleSelectTheme}
        userSession={userSession}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-[#3B0A18] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-pink-400" />
          {toast}
        </div>
      )}

      {whatsappConfirmation && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-6 text-center shadow-2xl space-y-4">
            <div className="w-14 h-14 rounded-full bg-rose-100 text-[#25D366] flex items-center justify-center mx-auto">
              <MessageCircle className="w-7 h-7 fill-current" />
            </div>
            <div>
              <h3 className="font-serif-display text-2xl font-bold text-[#2D0A14]">
                {whatsappConfirmation.title}
              </h3>
              <p className="text-xs text-gray-600 mt-1">
                Reference:{' '}
                <span className="font-mono font-bold text-[#2D0A14]">
                  {whatsappConfirmation.code}
                </span>
              </p>
            </div>
            <p className="text-sm text-gray-600">
              Your details are saved in our Lucknow studio. Tap below to send your pre-filled order
              on WhatsApp!
            </p>
            <div className="flex flex-col gap-2.5">
              <a
                href={whatsappConfirmation.url}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md transition"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                Open WhatsApp Chat
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => {
                  const code = whatsappConfirmation.code;
                  setWhatsappConfirmation(null);
                  setTrackCode(code);
                  setActiveTab('track');
                }}
                className="w-full py-3 px-5 rounded-full bg-gray-100 hover:bg-gray-200 text-[#2D0A14] font-semibold text-xs transition"
              >
                Track Status Instead
              </button>
              <button
                onClick={() => setWhatsappConfirmation(null)}
                className="text-xs text-gray-400 hover:text-gray-600 pt-1 inline-flex items-center justify-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Close
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 relative z-10">
        {activeTab === 'home' && (
          <HeroBanner
            onApplyPromo={handleApplyHeroPromo}
            onJumpToSection={(tab) => setActiveTab(tab)}
          />
        )}

        {/* 1. Single Variety Daily Flowers (Starts 250g) */}
        {showSection('single') && (
          <CatalogSection
            id="single-flowers-section"
            title="Daily Flowers (Single Variety · 250g+)"
            subtitle="Genda, Desi Gulab, Mogra, Gudhal, Kamal & Belpatra starting at 250g"
            items={singleFlowers}
            itemType="puja"
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQtyByKey={handleUpdateQtyByKey}
            whatsappNumber={config.whatsappNumber}
            isFocused={activeTab === 'single'}
            onViewOnly={() => setActiveTab('single')}
          />
        )}

        {/* 2. Bouquets */}
        {showSection('bouquets') && (
          <>
            <CatalogSection
              id="bouquets-section"
              title="Fresh Flower Bouquets"
              subtitle="Budget-friendly bouquets & combos under ₹1,000"
              items={bouquets}
              itemType="product"
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateQtyByKey={handleUpdateQtyByKey}
              whatsappNumber={config.whatsappNumber}
              isFocused={activeTab === 'bouquets'}
              onViewOnly={() => setActiveTab('bouquets')}
            />
            <BouquetCustomizer
              onAddToCart={handleAddToCart}
              whatsappNumber={config.whatsappNumber}
              city={city}
              defaultOpen={activeTab === 'bouquets'}
            />
          </>
        )}

        {/* 3. Wedding Varmala */}
        {showSection('varmala') && (
          <CatalogSection
            id="varmala-section"
            title="Wedding Varmala (Jaimala Pairs)"
            subtitle="Hand-woven luxury wedding garland pairs"
            items={varmalas}
            itemType="product"
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQtyByKey={handleUpdateQtyByKey}
            whatsappNumber={config.whatsappNumber}
            isFocused={activeTab === 'varmala'}
            onViewOnly={() => setActiveTab('varmala')}
          />
        )}

        {/* 4. Puja Path Flower Boxes (Starts 250g) */}
        {showSection('puja') && (
          <CatalogSection
            id="puja-boxes-section"
            title="Puja Path Flower Boxes (250g+)"
            subtitle="Ready multi-flower boxes for Daily Mandir, Shiv Puja, Devi & Katha"
            items={pujaBoxes}
            itemType="puja"
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQtyByKey={handleUpdateQtyByKey}
            whatsappNumber={config.whatsappNumber}
            isFocused={activeTab === 'puja'}
            onViewOnly={() => setActiveTab('puja')}
          />
        )}

        {/* 5. Pooja Related Items (Samagri) */}
        {(showSection('samagri') || activeTab === 'puja') && (
          <CatalogSection
            id="pooja-items-section"
            title="Pooja Essentials (Ghee Diya, Hawan Samagri & Kits)"
            subtitle="Cow ghee diyas, herbal hawan samagri, kapoor, brass thali, roli-haldi & all puja essentials"
            items={poojaSamagri}
            itemType="puja"
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQtyByKey={handleUpdateQtyByKey}
            whatsappNumber={config.whatsappNumber}
            isFocused={activeTab === 'samagri'}
            onViewOnly={() => setActiveTab('samagri')}
          />
        )}

        {/* 6. Events & Decor */}
        {showSection('events') && (
          <EventDecorSection
            events={events}
            selectedEventType={selectedEventType}
            setSelectedEventType={setSelectedEventType}
            onBookEvent={(pkg) => {
              setSelectedEventPkg(pkg);
              setEventModalOpen(true);
            }}
            whatsappNumber={config.whatsappNumber}
          />
        )}

        {/* 7. Delivery Options & Lucknow Locations */}
        {activeTab === 'home' && (
          <DeliveryLocationsSection
            city={city}
            onSelectCity={(newCity) => {
              setCity(newCity);
              showToast(`Delivery area set to ${newCity}`);
            }}
          />
        )}

        {/* 8. Client Reviews Section */}
        {activeTab === 'home' && <ReviewsSection userSession={userSession} />}

        {/* 9. Dedicated WhatsApp Section */}
        {activeTab === 'home' && (
          <>
            <WhatsAppSection whatsappNumber={config.whatsappNumber} city={city} />
            <FloralEffectsStudio
              onJumpToSection={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              whatsappUrl={buildWhatsAppLink(
                config.whatsappNumber,
                'Hi PhoolVatika Lucknow! 🌸 I want to book flowers or event decor.'
              )}
            />
          </>
        )}

        {activeTab === 'track' && (
          <TrackOrderView initialQuery={trackCode} whatsappNumber={config.whatsappNumber} />
        )}

        {activeTab === 'admin' && <AdminStudioView onCatalogUpdated={loadCatalog} />}
      </main>

      <footer className="bg-[#3B0A18] text-white mt-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-rose-200/15">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-pink-300 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Lucknow Express Delivery</p>
                <p className="text-xs text-rose-200/75 mt-0.5">6 AM Puja & 90-min bouquet slots</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-pink-300 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Puja, Varmala & Events</p>
                <p className="text-xs text-rose-200/75 mt-0.5">250g+ daily flowers & wedding decor</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-pink-300 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">UPI, Cards & COD</p>
                <p className="text-xs text-rose-200/75 mt-0.5">Free delivery ₹499+ in Lucknow</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">WhatsApp Concierge</p>
                <a
                  href={buildWhatsAppLink(config.whatsappNumber, 'Hi PhoolVatika Lucknow! 🌸')}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-pink-300 hover:underline mt-0.5 inline-block"
                >
                  Chat with Lucknow studio →
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-rose-200/75">
            <BrandLogo
              size="sm"
              darkBg
              subtitle="Floral, Puja & Events Studio"
            />
            <div className="flex flex-wrap items-center gap-4">
              {config.googleMapsUrl && (
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-pink-200 hover:text-white underline"
                >
                  Lucknow Store Map
                </a>
              )}
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-pink-200 hover:text-white underline"
                >
                  Instagram
                </a>
              )}
              <span>Serving Lucknow Only</span>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQtyByKey}
        onRemoveItem={handleRemoveByKey}
        onClearCart={() => {
          setCart([]);
          setPromo(null);
        }}
        promo={promo}
        setPromo={setPromo}
        city={city}
        userSession={userSession}
        onOrderCreatedForPayment={(order) => {
          setCartOpen(false);
          setPaymentTarget({
            type: 'order',
            record: order,
            whatsappUrl: buildWhatsAppLink(
              config.whatsappNumber,
              `✅ Order ${order.order_code} confirmed for ₹${order.total} (Lucknow)!`
            ),
          });
        }}
        onOrderCompletedViaWhatsApp={(order, whatsappUrl) => {
          setCartOpen(false);
          setWhatsappConfirmation({
            title: 'Order Ready on WhatsApp!',
            code: order.order_code,
            url: whatsappUrl,
          });
        }}
      />

      <EventBookingModal
        open={eventModalOpen}
        selectedPackage={selectedEventPkg}
        userSession={userSession}
        onClose={() => setEventModalOpen(false)}
        onBookingCreatedForPayment={(booking, whatsappUrl) => {
          setPaymentTarget({
            type: 'booking',
            record: booking,
            whatsappUrl,
          });
        }}
        onBookingWhatsApp={(booking, whatsappUrl) => {
          setWhatsappConfirmation({
            title: 'Event Consultation Ready!',
            code: booking.booking_code,
            url: whatsappUrl,
          });
        }}
      />

      <MembershipWidget
        plans={passPlans}
        city={city}
        userSession={userSession}
        onPassCreatedForPayment={(pass, whatsappUrl) => {
          setPaymentTarget({
            type: 'pass',
            record: pass,
            whatsappUrl,
          });
        }}
        onPassWhatsApp={(pass, whatsappUrl) => {
          setWhatsappConfirmation({
            title: 'Monthly Puja Pass Ready!',
            code: pass.pass_code,
            url: whatsappUrl,
          });
        }}
      />

      <AccountModal
        open={accountModalOpen}
        userSession={userSession}
        onClose={() => setAccountModalOpen(false)}
        onUpdateSession={(nextSession) => setUserSession(nextSession)}
        onLogout={handleLogout}
        onOpenTrackCode={(code) => {
          setTrackCode(code);
          setActiveTab('track');
        }}
      />

      <WhatsAppWidget
        whatsappNumber={config.whatsappNumber}
        city={city}
        onAddToCart={handleAddToCart}
        onNavigateSection={(tab, scrollTarget) => {
          if (tab) setActiveTab(tab);
          if (scrollTarget) {
            setTimeout(() => {
              document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth' });
            }, 80);
          }
        }}
      />
    </div>
  );
}
