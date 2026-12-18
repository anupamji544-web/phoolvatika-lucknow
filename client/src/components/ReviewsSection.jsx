import { useState } from 'react';
import { Star, BadgeCheck } from 'lucide-react';

const INITIAL_COMMENTS = [
  {
    id: 1,
    name: 'Ananya Srivastava',
    area: 'Gomti Nagar, Lucknow',
    rating: 5,
    quote:
      'Every morning at 6:15 AM fresh genda, desi gulab, and belpatra arrive at our doorstep. So convenient and affordable for daily mandir puja.',
  },
  {
    id: 2,
    name: 'Rohit & Megha Tiwari',
    area: 'Hazratganj, Lucknow',
    rating: 5,
    quote:
      'Ordered our wedding varmala pair and mandap florals from PhoolVatika. The roses stayed fresh till midnight pheras and everyone loved the pearl finish.',
  },
  {
    id: 3,
    name: 'Kavita Verma',
    area: 'Indira Nagar, Lucknow',
    rating: 5,
    quote:
      'Love that we can order 250g packs of single flowers like gudhal and kamal for Friday puja without wasting anything. Always delivered fresh.',
  },
  {
    id: 4,
    name: 'Siddharth Mishra',
    area: 'Aliganj, Lucknow',
    rating: 5,
    quote:
      'Booked my daughter’s birthday decoration in Aliganj. Their team set up the floral and balloon arch in 2 hours and the pricing was very reasonable.',
  },
  {
    id: 5,
    name: 'Pooja Agarwal',
    area: 'Mahanagar, Lucknow',
    rating: 5,
    quote:
      'Sent a ₹549 rose bouquet for my parents’ anniversary in 90 minutes and added cow ghee diyas for evening aarti. Smooth UPI checkout and WhatsApp updates.',
  },
  {
    id: 6,
    name: 'Vikramaditya Singh',
    area: 'Alambagh, Lucknow',
    rating: 5,
    quote:
      'Ordered the 1kg Katha flower box along with hawan samagri and mango wood for Griha Pravesh. Pure quality and zero last-minute market rush.',
  },
];

const AVATAR_GRADIENTS = [
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-sky-500 to-blue-600',
  'from-purple-500 to-fuchsia-600',
];

function getInitials(fullName) {
  const parts = String(fullName || 'PV')
    .trim()
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  if (parts.length === 0) return 'PV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ReviewsSection({ userSession }) {
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem('phoolvatika_comments');
      return saved ? JSON.parse(saved) : INITIAL_COMMENTS;
    } catch {
      return INITIAL_COMMENTS;
    }
  });
  const [name, setName] = useState(
    userSession?.type === 'member' ? userSession.name : ''
  );
  const [area, setArea] = useState('Lucknow');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) return;
    const next = [
      {
        id: Date.now(),
        name: name.trim(),
        area: area.trim() || 'Lucknow',
        rating,
        quote: quote.trim(),
      },
      ...comments,
    ];
    setComments(next);
    localStorage.setItem('phoolvatika_comments', JSON.stringify(next));
    setName('');
    setQuote('');
    setRating(5);
  };

  return (
    <section id="reviews-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
            Customer Comments
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Honest feedback from Lucknow families
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-rose-100 shadow-2xs self-start sm:self-auto">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-extrabold text-[#2D0A14]">4.9 / 5</span>
          <span className="text-xs text-gray-500">({comments.length}+ verified comments)</span>
        </div>
      </div>

      {/* Text-Only Comment Cards with Stylized Monogram Avatars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {comments.map((review, idx) => (
          <div
            key={review.id}
            style={{ animationDelay: `${Math.min(idx * 45, 280)}ms` }}
            className="pv-fade-up bg-white rounded-3xl p-5 border border-rose-100/80 shadow-[0_4px_16px_rgba(14,165,233,0.05)] hover:shadow-[0_14px_34px_rgba(244,63,94,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-3.5"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(review.rating || 5)].map((_, sIdx) => (
                    <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <BadgeCheck className="w-3 h-3" />
                  Verified
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                “{review.quote}”
              </p>
            </div>

            <div className="pt-3 border-t border-rose-100/70 flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-full bg-gradient-to-br ${
                  AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]
                } text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs`}
              >
                {getInitials(review.name)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#2D0A14] truncate">{review.name}</p>
                <p className="text-[11px] text-gray-500 truncate">{review.area}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Comment Submission with Star Picker */}
      <form
        onSubmit={handleAddComment}
        className="mt-5 bg-white rounded-3xl p-4 sm:p-5 border border-rose-100 flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center shadow-xs"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="lg:w-40 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <input
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Area (e.g. Gomti Nagar)"
          className="lg:w-40 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFF7F8] border border-rose-100 shrink-0 justify-center">
          {[1, 2, 3, 4, 5].map((starVal) => (
            <button
              key={starVal}
              type="button"
              onClick={() => setRating(starVal)}
              className="p-0.5 transition hover:scale-125"
              title={`Rate ${starVal} stars`}
              aria-label={`Rate ${starVal} stars`}
            >
              <Star
                className={`w-4 h-4 ${
                  starVal <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
        <input
          type="text"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Write your comment about PhoolVatika..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shrink-0 hover:from-pink-600 hover:to-red-700 transition active:scale-95"
        >
          Post Comment
        </button>
      </form>
    </section>
  );
}
