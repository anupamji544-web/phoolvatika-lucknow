# PhoolVatika Lucknow — Full-Stack Floral, Puja Path & Event Platform

A production-ready full-stack web application built exclusively for **Lucknow** (`Gomti Nagar`, `Hazratganj`, `Indira Nagar`, `Aliganj`, `Alambagh`, `Mahanagar`, `Jankipuram`, `Rajajipuram`), featuring:
- **Daily Puja Flowers (`250g · 500g · 1kg`)** — Genda, Desi Gulab, Mogra, Gudhal, Kamal, Belpatra/Tulsi
- **30-Day Monthly Puja Pass** — `250g/day` (₹999/mo), `500g/day` (₹1,899/mo), `1kg/day` (₹3,499/mo)
- **Fresh Bouquets** (under ₹1,000) & **Luxury Wedding Varmala Pairs**
- **Puja Path Boxes (250g+)** & **Pooja Essentials** (Ghee Diya, Hawan Samagri, Brass Thali, Kapoor)
- **Marriage, Birthday & Event Decorations**

## Connected Launch Platforms
Configure keys in [server/.env](server/.env) (see [server/.env.example](server/.env.example)):
1. **Razorpay (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)**: Live Razorpay Checkout SDK + HMAC-SHA256 signature verification (auto-falls back to Sandbox UPI/Card/NetBanking/COD when keys are blank).
2. **Stripe (`STRIPE_SECRET_KEY`)**: Card payment intent support.
3. **WhatsApp Direct (`WHATSAPP_BUSINESS_NUMBER`) & Meta WhatsApp Cloud API (`WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`)**: Instant `wa.me` order links + automated server-side WhatsApp alerts.
4. **Resend Email (`RESEND_API_KEY`, `STORE_EMAIL`)**: Automated HTML order & pass confirmation receipts.
5. **Google Maps & Instagram (`GOOGLE_MAPS_URL`, `INSTAGRAM_URL`)**: Local Lucknow storefront discovery & social links.
6. **SEO & Cloud Hosting**: `robots.txt`, `sitemap.xml`, OpenGraph metadata, [render.yaml](render.yaml), and [Dockerfile](Dockerfile).

## Running & Deploying
```powershell
# Development (Frontend + Backend)
npm.cmd run dev

# Production Build & Single-Server Start
npm.cmd run build
npm.cmd start
```
