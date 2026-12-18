import { useEffect, useState } from 'react';
import {
  X,
  UserCheck,
  MapPin,
  Phone,
  PackageSearch,
  Crown,
  CalendarHeart,
  LogOut,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { api, formatINR, saveUserSession } from '../api';
import AuthGate from './AuthGate';

export default function AccountModal({
  open,
  userSession,
  onClose,
  onUpdateSession,
  onLogout,
  onOpenTrackCode,
}) {
  const [tab, setTab] = useState('profile');
  const [nameInput, setNameInput] = useState(userSession?.name || '');
  const [addressInput, setAddressInput] = useState(userSession?.default_address || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [activity, setActivity] = useState({ orders: [], bookings: [], passes: [] });
  const [loadingActivity, setLoadingActivity] = useState(false);

  const memberContact = userSession?.type === 'member' ? userSession.contact : '';

  const loadActivity = async (contact) => {
    if (!contact) return;
    setLoadingActivity(true);
    try {
      const data = await api.track(contact);
      setActivity({
        orders: data.orders || [],
        bookings: data.bookings || [],
        passes: data.passes || [],
      });
    } catch {
      setActivity({ orders: [], bookings: [], passes: [] });
    } finally {
      setLoadingActivity(false);
    }
  };

  useEffect(() => {
    if (!open || !userSession || userSession.type !== 'member') return;
    setNameInput(userSession.name || '');
    setAddressInput(userSession.default_address || '');
    setSaveMessage('');
    setProfileError('');
    loadActivity(userSession.contact);
  }, [open, userSession]);

  if (!open) return null;

  // Allow Guest shoppers to sign in / sign up cleanly right inside the modal without losing their bag
  if (!userSession || userSession.type !== 'member') {
    return (
      <AuthGate
        initialStep="identify"
        onClose={onClose}
        onAuthenticated={(newSession) => {
          onUpdateSession(newSession);
          onClose();
        }}
      />
    );
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSaveMessage('');
    if (nameInput.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        contact: memberContact,
        name: nameInput.trim(),
        default_address: addressInput.trim(),
      });
      const updatedSession = {
        ...userSession,
        name: res.customer.name,
        default_address: res.customer.default_address || '',
      };
      const persistedInLocal = Boolean(localStorage.getItem('phoolvatika_user'));
      saveUserSession(updatedSession, persistedInLocal);
      onUpdateSession(updatedSession);
      setSaveMessage('Profile & default Lucknow address saved!');
    } catch (err) {
      setProfileError(err.message || 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const totalRecords =
    activity.orders.length + activity.bookings.length + activity.passes.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div
        data-lenis-prevent
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-white rounded-3xl border border-rose-200 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#3B0A18] to-[#5B0E24] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-pink-200">
                Member Account · {userSession.customer_code}
              </p>
              <h3 className="font-serif-display text-lg font-bold leading-tight truncate">
                {userSession.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Tabs */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-[#FFF7F8] border-b border-rose-100 shrink-0">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
              tab === 'profile'
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-xs'
                : 'bg-white text-[#2D0A14] border border-rose-100 hover:bg-rose-50'
            }`}
          >
            Profile & Saved Address
          </button>
          <button
            type="button"
            onClick={() => setTab('activity')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
              tab === 'activity'
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-xs'
                : 'bg-white text-[#2D0A14] border border-rose-100 hover:bg-rose-50'
            }`}
          >
            My Orders & Passes ({totalRecords})
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'profile' ? (
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 flex items-center gap-2.5 text-xs text-[#2D0A14]">
                <Phone className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <span className="block text-[10px] uppercase font-bold text-gray-500">
                    Registered Contact
                  </span>
                  <span className="font-semibold">{memberContact}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D0A14] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-200 text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D0A14] mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  Default Lucknow Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="House/Flat, Street, Landmark in Lucknow (auto-filled at checkout)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-200 text-xs sm:text-sm text-[#2D0A14] focus:outline-none focus:border-rose-500"
                />
              </div>

              {profileError && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {profileError}
                </p>
              )}

              {saveMessage && (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {saveMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shadow-md hover:opacity-95 transition disabled:opacity-55"
              >
                {savingProfile ? 'Saving...' : 'Save Profile & Address'}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500">
                  Recent activity for <span className="text-[#2D0A14] font-bold">{memberContact}</span>
                </p>
                <button
                  type="button"
                  onClick={() => loadActivity(memberContact)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingActivity ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {totalRecords === 0 && !loadingActivity && (
                <div className="p-6 rounded-2xl bg-[#FFF7F8] border border-rose-100 text-center space-y-1">
                  <p className="text-sm font-bold text-[#2D0A14]">No orders or passes yet</p>
                  <p className="text-xs text-gray-500">
                    Place a bouquet order, book an event, or activate a 3-Day Free Morning Pass to
                    see it tracked here.
                  </p>
                </div>
              )}

              {activity.orders.map((ord) => (
                <div
                  key={ord.order_code}
                  className="p-3.5 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5">
                      <PackageSearch className="w-3.5 h-3.5 text-rose-600" />
                      Order {ord.order_code} · {formatINR(ord.total)}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {ord.delivery_date} · {ord.delivery_slot} · {ord.order_status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenTrackCode(ord.order_code);
                      onClose();
                    }}
                    className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-700 text-[11px] font-bold shrink-0 hover:bg-rose-50"
                  >
                    Track
                  </button>
                </div>
              ))}

              {activity.passes.map((pass) => (
                <div
                  key={pass.pass_code}
                  className="p-3.5 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      {pass.plan_name} · {pass.pass_code}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      Starts {pass.start_date} · {pass.morning_slot} · {pass.pass_status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenTrackCode(pass.pass_code);
                      onClose();
                    }}
                    className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-700 text-[11px] font-bold shrink-0 hover:bg-rose-50"
                  >
                    Track
                  </button>
                </div>
              ))}

              {activity.bookings.map((bk) => (
                <div
                  key={bk.booking_code}
                  className="p-3.5 rounded-2xl bg-[#FFF7F8] border border-rose-100 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D0A14] flex items-center gap-1.5">
                      <CalendarHeart className="w-3.5 h-3.5 text-rose-600" />
                      {bk.package_title} · {bk.booking_code}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      Event {bk.event_date} · {bk.booking_status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenTrackCode(bk.booking_code);
                      onClose();
                    }}
                    className="px-3 py-1 rounded-full bg-white border border-rose-200 text-rose-700 text-[11px] font-bold shrink-0 hover:bg-rose-50"
                  >
                    Track
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Sign Out Action */}
          <div className="pt-3 border-t border-rose-100 flex items-center justify-between">
            <span className="text-[11px] text-gray-500">
              Checkout & passes auto-fill from this profile
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
