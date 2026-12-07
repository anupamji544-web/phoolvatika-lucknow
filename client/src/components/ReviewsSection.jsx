import { Star, Quote, CheckCircle2, MapPin } from 'lucide-react';

const CLIENT_REVIEWS = [
  {
    id: 1,
    name: 'Ananya Srivastava',
    area: 'Gomti Nagar, Lucknow',
    item: 'Family Puja Pass (500g/day)',
    rating: 5,
    quote:
      'Every morning at 6:15 AM fresh genda, desi gulab, and belpatra arrive at our doorstep. So convenient and affordable for daily mandir puja.',
  },
  {
    id: 2,
    name: 'Rohit & Megha Tiwari',
    area: 'Hazratganj, Lucknow',
    item: 'Royal Red Rose & Pearl Varmala',
    rating: 5,
    quote:
      'Ordered our wedding varmala pair and mandap florals from PhoolVatika. The roses stayed fresh till midnight pheras and everyone loved the pearl finish.',
  },
  {
    id: 3,
    name: 'Kavita Verma',
    area: 'Indira Nagar, Lucknow',
    item: '250g Gudhal & Kamal Puja Flowers',
    rating: 5,
    quote:
      'Love that we can order 250g packs of single flowers like gudhal and kamal for Friday puja without wasting anything. Always delivered fresh.',
  },
  {
    id: 4,
    name: 'Siddharth Mishra',
    area: 'Aliganj, Lucknow',
    item: 'Pastel Birthday Floral Arch',
    rating: 5,
    quote:
      'Booked my daughter’s birthday decoration in Aliganj. Their team set up the floral and balloon arch in 2 hours and the pricing was very reasonable.',
  },
  {
    id: 5,
    name: 'Pooja Agarwal',
    area: 'Mahanagar, Lucknow',
    item: 'Crimson Rose Bouquet & Ghee Diya',
    rating: 5,
    quote:
      'Sent a ₹549 rose bouquet for my parents’ anniversary in 90 minutes and added cow ghee diyas for evening aarti. Smooth UPI checkout and WhatsApp updates.',
  },
  {
    id: 6,
    name: 'Vikramaditya Singh',
    area: 'Alambagh, Lucknow',
    item: 'Katha Flower Box & Hawan Samagri',
    rating: 5,
    quote:
      'Ordered the 1kg Katha flower box along with hawan samagri and mango wood for Griha Pravesh. Pure quality and zero last-minute market rush.',
  },
];

export default function ReviewsSection() {
  return (
    <section id="reviews-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2D0A14]">
            Loved by Lucknow Families
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Verified reviews from daily puja subscribers, weddings & birthday celebrations
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-rose-100 shadow-2xs self-start sm:self-auto">
          <div className="flex items-center gap-0.5 text-amber-400">
            {[...Array(5)].map((_, idx) => (
              <Star key={idx} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="text-xs font-extrabold text-[#2D0A14]">4.9 / 5</span>
          <span className="text-xs text-gray-500">(1,240+ Lucknow orders)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CLIENT_REVIEWS.map((review) => {
          const initials = review.name
            .split(' ')
            .filter((w) => w !== '&')
            .slice(0, 2)
            .map((w) => w[0])
            .join('');

          return (
            <div
              key={review.id}
              className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-[0_2px_14px_rgba(190,18,60,0.04)] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(review.rating)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-4 h-4 text-rose-300" />
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  “{review.quote}”
                </p>
              </div>

              <div className="pt-3.5 border-t border-rose-100/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D0A14] truncate flex items-center gap-1">
                      {review.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    </p>
                    <p className="text-[11px] text-gray-500 truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                      {review.area}
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-[#FFF7F8] border border-rose-100 text-[10px] font-semibold text-rose-700 shrink-0 max-w-[130px] truncate">
                  {review.item}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
