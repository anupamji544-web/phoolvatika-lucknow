import { useState } from 'react';
import { Star } from 'lucide-react';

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

export default function ReviewsSection() {
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem('phoolvatika_comments');
      return saved ? JSON.parse(saved) : INITIAL_COMMENTS;
    } catch {
      return INITIAL_COMMENTS;
    }
  });
  const [name, setName] = useState('');
  const [area, setArea] = useState('Lucknow');
  const [quote, setQuote] = useState('');

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) return;
    const next = [
      {
        id: Date.now(),
        name: name.trim(),
        area: area.trim() || 'Lucknow',
        rating: 5,
        quote: quote.trim(),
      },
      ...comments,
    ];
    setComments(next);
    localStorage.setItem('phoolvatika_comments', JSON.stringify(next));
    setName('');
    setQuote('');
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
          <span className="text-xs font-extrabold text-[#2D0A14]">4.9 / 5</span>
          <span className="text-xs text-gray-500">({comments.length}+ customer comments)</span>
        </div>
      </div>

      {/* Text-Only Comment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {comments.map((review) => (
          <div
            key={review.id}
            className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-[0_2px_14px_rgba(14,165,233,0.05)] flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[...Array(review.rating || 5)].map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                “{review.quote}”
              </p>
            </div>

            <div className="pt-3 border-t border-rose-100/70">
              <p className="text-xs font-bold text-[#2D0A14]">{review.name}</p>
              <p className="text-[11px] text-gray-500">{review.area}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Simple Comment Input */}
      <form
        onSubmit={handleAddComment}
        className="mt-5 bg-white rounded-3xl p-4 sm:p-5 border border-rose-100 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="sm:w-44 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <input
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Area (e.g. Gomti Nagar)"
          className="sm:w-44 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <input
          type="text"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Write your comment about PhoolVatika..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-rose-100 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-500"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-bold shrink-0 hover:from-pink-600 hover:to-red-700 transition"
        >
          Post Comment
        </button>
      </form>
    </section>
  );
}
