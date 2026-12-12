# Threadly – Clothing Store (MERN)

Colourful clothing e-commerce app: categories, filters, multi-image products, cart, COD checkout and an admin dashboard.

## Run it
```bash
# 1. Backend
cd server && cp .env.example .env     # paste the SAME MONGODB_URI + JWT_SECRET you already use
npm install
npm run seed                          # categories, 16 sample products, admin user (WIPES products/categories/orders)
npm run dev                           # http://localhost:5000

# 2. Frontend (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```
Seeded admin: admin@store.com / admin123  (change immediately)

Skip `npm run seed` if you want to keep your existing products – then add categories/products from the Admin page.

## What's new
- **Categories** – model + API + admin CRUD, home-page category tiles, category filter
- **Filters** (all combinable, stored in the URL so links are shareable): category, gender, price range + quick ranges, size, colour swatches, in-stock only, sort, search, pagination
- **Multiple images** per product – gallery with thumbnails + arrows, hover image swap on cards, admin upload of up to 8 images (or paste URLs), reorder/remove
- **Discounts** – MRP vs price, "% OFF" badges, sold-out and low-stock labels
- **Admin dashboard** (`/admin`) – products, categories, orders (status updates; cancelling restocks)
- **Colourful UI** – gradient theme, responsive layout, mobile filter drawer

## API
| Route | Notes |
|---|---|
| `GET /api/products` | `search, category, gender, minPrice, maxPrice, sizes, colors, inStock, featured, sort, page, limit` |
| `GET /api/products/filters` | sizes, colours, price range for the sidebar |
| `POST /api/products/upload` | admin, multipart field `images` |
| `GET/POST/PUT/DELETE /api/categories` | write = admin |
| `POST /api/orders`, `GET /api/orders/mine` | COD; stock checked + reduced atomically, prices taken from DB |
| `GET /api/orders`, `PUT /api/orders/:id/status` | admin |

## Next steps
1. Payment gateway (Razorpay) in `server/routes/orders.js`
2. Cloudinary for images (uploads currently saved to `server/uploads`)
3. Deploy: server on Render/Railway, client on Vercel (set `VITE_API_URL`), DB on MongoDB Atlas
