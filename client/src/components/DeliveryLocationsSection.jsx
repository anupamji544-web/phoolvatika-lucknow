import { MapPin, Truck, Sun, Zap, Moon, Store, CheckCircle2 } from 'lucide-react';

const LUCKNOW_AREAS = [
  { name: 'Gomti Nagar', eta: '35–45 mins' },
  { name: 'Hazratganj', eta: '45–60 mins' },
  { name: 'Indira Nagar', eta: '45–60 mins' },
  { name: 'Aliganj', eta: '50–60 mins' },
  { name: 'Mahanagar', eta: '45–60 mins' },
  { name: 'Alambagh', eta: '60–75 mins' },
  { name: 'Jankipuram', eta: '60–75 mins' },
  { name: 'Rajajipuram', eta: '60–75 mins' },
  { name: 'Chowk', eta: '50–65 mins' },
  { name: 'Aminabad', eta: '50–65 mins' },
  { name: 'Ashiyana', eta: '60–75 mins' },
  { name: 'Vikas Nagar', eta: '50–65 mins' },
  { name: 'Vrindavan Yojana', eta: '65–80 mins' },
  { name: 'Sushant Golf City', eta: '55–70 mins' },
];

const DELIVERY_OPTIONS = [
  {
    id: 'morning_puja',
    title: '6 AM Morning Puja',
    sub: 'Free on ₹499+ (₹29 below)',
    icon: Sun,
  },
  {
    id: 'standard',
    title: 'Same-Day Doorstep',
    sub: 'Free on ₹499+ (₹49 below)',
    icon: Truck,
  },
  {
    id: 'express',
    title: '60-Min Express',
    sub: 'Priority rider · ₹79 flat',
    icon: Zap,
  },
  {
    id: 'midnight',
    title: 'Midnight Surprise',
    sub: '11 PM – 12 AM · ₹149',
    icon: Moon,
  },
  {
    id: 'pickup',
    title: 'Studio Pickup',
    sub: 'Gomti Nagar · Always Free',
    icon: Store,
  },
];

export default function DeliveryLocationsSection({ city, onSelectCity }) {
  return (
    <section id="locations-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-[2rem] p-6 sm:p-8 border border-rose-100 shadow-[0_6px_28px_rgba(190,18,60,0.05)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
              Delivery Options & Lucknow Locations
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Tap your Lucknow locality below to set your delivery area & view available slots
            </p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Selected: {city}
          </span>
        </div>

        {/* Delivery Options Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {DELIVERY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <div
                key={opt.id}
                className="group p-3.5 rounded-2xl bg-[#FFF7F8] border border-rose-100 hover:border-rose-300 hover:-translate-y-0.5 hover:shadow-md transition-all flex items-start gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-white text-rose-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-110 transition-transform">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2D0A14] leading-snug">{opt.title}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{opt.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Lucknow Locations Grid */}
        <div className="pt-4 border-t border-rose-100/70">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            Lucknow Service Locations (14 Areas)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2.5">
            {LUCKNOW_AREAS.map((area) => {
              const full = `${area.name}, Lucknow`;
              const selected = city === full;
              return (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => onSelectCity(full)}
                  className={`p-2.5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 active:scale-95 ${selected
                    ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-600 shadow-md ring-2 ring-rose-300/60'
                    : 'bg-[#FFF7F8] text-[#2D0A14] border-rose-100 hover:border-rose-300 hover:shadow-xs'
                    }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">{area.name}</span>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-pink-100" />}
                  </div>
                  <span
                    className={`block text-[10px] mt-0.5 ${selected ? 'text-pink-100' : 'text-gray-500'
                      }`}
                  >
                    {area.eta}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

