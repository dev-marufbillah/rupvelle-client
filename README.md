# RUPVELLE — Client Website

Public storefront for **RUPVELLE** (Wear Your Grace) — premium fashion & lifestyle e-commerce for Bangladesh, built to international standards.

- **Live (target):** https://rupvelle.vercel.app
- **Server/API repo:** https://github.com/dev-marufbillah/rupvelle-server

## Architecture

```
Client Website -> Secure Backend API (rupvelle-server) -> MongoDB
Media Upload   -> Cloudinary
GitHub         -> Vercel automatic deployment
```

The client never connects to MongoDB directly. All data comes from the server API.

## Phase status

- [x] Phase 1 — Foundation (Next.js + TypeScript strict + Tailwind v4, SEO shells)
- [ ] Phase 2 — Design System & 3D Hero
- [ ] Phase 3 — Homepage sections
- [ ] Phase 6 — Shop, cart, wishlist, checkout (COD), account, order tracking

## Local development (বাংলা নির্দেশনা)

```bash
npm install
cp .env.example .env.local   # .env.example-এর মানগুলোই ডিফল্ট হিসেবে কাজ করে
npm run dev                  # http://localhost:3000
```

পরীক্ষা: `npm run typecheck`, `npm run lint`, `npm run build`

## Environment variables

See `.env.example`. Only `NEXT_PUBLIC_*` variables belong in this repo.
