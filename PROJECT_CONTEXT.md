# PROJECT CONTEXT — SHOBA JJ STORE

> **Last Verified Against Codebase:** December 11, 2026  
> **Project Root:** `C:\Static_Projects\shoba_jj_store`  
> **Purpose:** Single source of truth for current implementation status, approved design guidelines, client requirements, planned backend/e-commerce architecture, and development rules.

---

## 1. Project Overview

- **Project Name:** SHOBA JJ STORE
- **Business Type:** Retail & Direct-to-Consumer (D2C) Dry Fruits & Nuts E-Commerce Store (Indian market, pricing in `INR` / `₹`)
- **Project Purpose:** Provide an online storefront for browsing curated dry fruits and nuts across categories, adding weight-based pack variants to a persistent shopping cart, submitting enquiries, and (in upcoming phases) placing Cash on Delivery (COD) orders managed through an admin dashboard with automated WhatsApp owner notifications.
- **Target Customers:** Families, everyday health-conscious snackers, home cooks, and festive/corporate gifting buyers seeking fresh, graded dry fruits and nuts.
- **Main Objectives:**
  - Deliver a luxury Black + Gold storefront that works smoothly across mobile, tablet, laptop, and desktop viewports.
  - Transition from static client-side demo data to a MongoDB-backed catalog with variant-level stock tracking.
  - Enable frictionless Cash on Delivery (COD) checkout without requiring customer login/registration initially.
  - Provide a single-admin dashboard for product CRUD, image management, stock control, and order fulfillment.
  - Automate store owner WhatsApp notifications upon successful order creation and prepare the site for search engine indexing (SEO).

---

## 2. Current Technology Stack

Verified directly from `client/package.json` and `client/vite.config.js`:

- **Frontend Framework:** React `^19.3.1` (`react`, `react-dom`)
- **Build Tool:** Vite `^8.4.2` with `@vitejs/plugin-react` `^6.3.1` (dev server port `5173`)
- **Styling Framework:** Tailwind CSS `^3.4.19` with `postcss` `^8.5.34` and `autoprefixer` `^10.7.1`
- **Routing:** `react-router-dom` `^7.18.7` (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `useSearchParams`)
- **State Management:** React Context API (`CartContext` in `client/src/context/CartContext.jsx`) + component `useState` + `localStorage` persistence (`shoba-jj-cart`)
- **HTTP Client:** `axios` `^1.22.0` (configured in `client/src/services/api.js` pointing to `VITE_API_URL` or `http://localhost:5000/api`)
- **Icons:** `lucide-react` `^1.89.0`
- **NPM Scripts (`client/package.json`):** `dev`, `build`, `preview` (no `lint` or `test` scripts configured yet)
- **Backend / Database (Implemented in `server/`, Phase 2):**
  - **Runtime & Framework:** Node.js (`v24.15.0`) + Express `^5.3.0` (`"type": "module"`, dev script `node --watch src/server.js`)
  - **Database & ODM:** MongoDB (`shoba_jj_store_dev` local dev database configured in `server/.env`) with Mongoose `^9.13.4` (`Admin`, `Product`, `Order`, `ContactMessage` models)
  - **Security, Auth & Validation:** `bcryptjs` `^3.0.3`, `jsonwebtoken` `^9.0.3`, `cookie-parser` `^1.4.7`, `helmet` `^9.0.0`, `cors` `^2.8.6`, `express-rate-limit` `^8.7.5`, `zod` `^4.6.7`, `dotenv` `^18.0.10`
  - **NPM Scripts (`server/package.json`):** `dev`, `start`, `admin:create`

---

## 3. Existing Project Structure

```text
C:\Static_Projects\shoba_jj_store\
├── .gitignore                          # Root ignore rules (node_modules, dist, .env, logs)
├── PROJECT_CONTEXT.md                  # Permanent project documentation (this file)
├── client\                             # React + Vite frontend application
    ├── .env.example                    # Example env var: VITE_API_URL=http://localhost:5000/api
    ├── .gitignore                      # Ignores node_modules, dist, .env, .env.local
    ├── index.html                      # HTML shell, SVG favicon, Google Fonts (Inter & Playfair Display)
    ├── package.json                    # Client dependencies and Vite scripts
    ├── package-lock.json               # Locked npm dependency tree
    ├── postcss.config.js               # PostCSS plugins (tailwindcss, autoprefixer)
    ├── tailwind.config.js              # Black + Gold color tokens, fonts, type scale, shadows, animations
    ├── vite.config.js                  # Vite configuration (React plugin, port 5173)
    ├── public\                         # Empty directory (reserved for robots.txt, sitemap.xml, etc.)
    └── src\
        ├── App.jsx                     # Top-level routes inside <Layout />
        ├── main.jsx                    # React root mount with BrowserRouter, AdminAuthProvider & CartProvider
        ├── assets\images\              # 9 local .jpg product, hero, and story photographs
        ├── components\
        │   ├── about\                  # Empty directory (About sections currently live in pages/About.jsx)
        │   ├── admin\                  # AdminRouteGuards.jsx, AdminLayout.jsx (sidebar + mobile drawer + header)
        │   ├── cart\CartDrawer.jsx     # Slide-over shopping cart drawer with qty controls & demo checkout notice
        │   ├── common\                 # Button, Container, NutArt (SVG fallback), PageHeader, RatingStars, Reveal, SectionHeading
        │   ├── contact\                # ContactForm, ContactInfo, MapEmbed
        │   ├── home\                   # Hero, BrandIntro, CategoryGrid, FeaturedProducts, PromoBanner, WhyChooseUs, Testimonials
        │   ├── layout\                 # Layout, Navbar, Footer, ScrollToTop
        │   └── product\                # CategoryFilter, ProductCard, ProductImage, SearchBar, SortSelect
        ├── context\                    # CartContext.jsx & AdminAuthContext.jsx (cookie session persistence via /api/admin/me)
        ├── data\                       # Static JS data (products, categories, siteConfig, homeContent, aboutContent, promo)
        ├── hooks\useDebounce.js        # 250ms debounce hook for product search
        ├── pages\                      # Home, Shop, About, Contact, AdminLogin, AdminDashboard, AdminSectionPlaceholder, NotFound
        ├── services\                   # api.js (Axios w/ withCredentials), contactService.js, adminAuthService.js, adminDashboardService.js
        ├── styles\index.css            # Tailwind layers, base styles, .section-pad, .eyebrow, reduced motion
        └── utils\                      # formatPrice.js (INR), productFilters.js, validators.js
└── server\                             # Node.js + Express 5 + Mongoose backend (Phase 2)
    ├── .env                            # Local git-ignored dev env (shoba_jj_store_dev + JWT_SECRET)
    ├── .env.example                    # Safe environment variable template
    ├── package.json                    # Backend dependencies and dev/start/admin:create scripts
    ├── package-lock.json               # Locked npm dependency tree
    ├── scripts\
    │   └── createAdmin.js              # One-time CLI admin bootstrap (npm run admin:create)
    └── src\
        ├── app.js                      # Express 5 app (helmet, strict CORS, cookie-parser, JSON, /api, error handler)
        ├── server.js                   # Server startup, DB connection, graceful SIGINT/SIGTERM shutdown
        ├── config\                     # env.js (Zod env validation), db.js (Mongoose connect/disconnect + URI redaction)
        ├── constants\store.js          # 7 product categories, order statuses, COD payment constants
        ├── controllers\                # health, category, product, contact, adminAuth, adminProduct, adminDashboard
        ├── middlewares\                # auth, originGuard, errorHandler, rateLimiter, requireDb, validate
        ├── models\                     # Admin, Product, Order, ContactMessage
        ├── routes\                     # index.js, productRoutes, categoryRoutes, contactRoutes, adminRoutes
        ├── services\.gitkeep           # Reserved for Phase 4–5 business logic & WhatsApp service
        ├── utils\                      # AppError.js, asyncHandler.js
        └── validators\                 # productValidator.js, contactValidator.js, adminAuthValidator.js
```

### Purpose of Key Files
- `client/src/data/siteConfig.js`: Central brand name, placeholder contact details, `whatsappLink()` helper, `heroImage`, `aboutImage`, `mapEmbedUrl`, and `navLinks`.
- `client/src/data/products.js`: Currently stores 7 static sample products with `id`, `name`, `category`, `featured`, `rating`, `reviews`, `image`, `description`, and `variants` (`weight`, `price`).
- `client/src/data/categories.js`: 7 category definitions (`almonds`, `cashews`, `pistachios`, `dates`, `walnuts`, `raisins`, `mixed-dry-fruits`) with bundled category images.
- `client/src/components/product/ProductImage.jsx` & `client/src/components/common/NutArt.jsx`: Renders bundled `<img>` photos (`fetchPriority="high"` for Hero LCP, `loading="lazy"` below the fold) and automatically falls back to inline SVG nut artwork if an image is missing or fails to load.
- `client/src/utils/productFilters.js`: Pure client-side filtering (category + text search) and sorting (`featured`, `price-asc`, `price-desc`, `rating`, `name`).
- `client/src/utils/validators.js`: Client-side validation for the Contact form (`name`, `email`, `phone`, `message`).

---

## 4. Current Website Pages

All routes render inside `<Layout />` (`ScrollToTop`, sticky `Navbar`, `<Outlet />`, `Footer`, `CartDrawer`):

| Route | Component | Current Functionality |
|---|---|---|
| `/` | `Home.jsx` | Renders `Hero`, `BrandIntro`, `CategoryGrid` (7 categories + "View All Products"), `FeaturedProducts` (top 4 featured items), `PromoBanner`, `WhyChooseUs`, and `Testimonials` (demo reviews). |
| `/shop` | `Shop.jsx` | Renders `PageHeader`, debounced `SearchBar`, `SortSelect`, URL-synced `CategoryFilter` (`?category=<slug>`), live result count (`aria-live="polite"`), responsive product grid, and empty-state reset button. |
| `/about` | `About.jsx` | Renders `PageHeader`, Brand Story with `about-story.jpg`, Mission & Vision cards, 3-step Quality & Freshness cards, 4-block Sourcing grid, reused `WhyChooseUs`, and Shop CTA (sample demo copy). |
| `/contact` | `Contact.jsx` | Renders `PageHeader`, `ContactForm` (client validation + `POST /contact` call), `ContactInfo` (clickable `tel:`/`mailto:`, placeholder hours, WhatsApp chat link), and `MapEmbed` placeholder (`mapEmbedUrl` is empty). |
| `*` | `NotFound.jsx` | 404 fallback page with link back to Home (`/`). |

---

## 5. Current Implemented Features

### Currently Implemented (Frontend Only)
- **Product Listing:** 7 sample dry fruit & nut products displayed on Home (`FeaturedProducts`) and Shop (`Shop.jsx`) with weight variants (`250g`, `500g`), INR formatting (`₹`), and star ratings.
- **Categories:** 7 category cards on Home linking to `/shop?category=<slug>` and category links in Footer.
- **Search, Filtering & Sorting:**
  - Debounced (`250ms`, instant on clear) keyword search matching product name, description, and category name.
  - Category pill bar (`All` + 7 categories) synchronized with `?category=` URL search params.
  - Sort dropdown (`Featured`, `Price: Low to High`, `Price: High to Low`, `Top Rated`, `Name: A to Z`).
- **Shopping Cart & Local Storage:**
  - Variant-specific cart lines (`${product.id}-${variant.weight}`) via `CartContext`.
  - Add to Cart with 1.5s button confirmation, navbar badge count, slide-over `CartDrawer`, quantity `+`/`-`, item removal, and live subtotal.
  - Persists to `localStorage` under key `shoba-jj-cart`. *(Note: `clearCart()` exists in `CartContext` but is not yet wired to UI; checkout shows a static demo notice.)*
- **Contact Form:** Full client-side validation and loading/success/error UI states calling `POST /api/contact` via `axios`. *(Submissions currently fail with network error because no backend server exists yet.)*
- **Responsive Design:** Responsive Tailwind classes implemented across mobile (`320px–767px`), tablet (`768px–1023px`), laptop (`1024px+`), and desktop (`1280px+`) in all pages, Navbar/mobile drawer, grids, ProductCard, CartDrawer, and Footer. *(Live browser visual testing could not be run in earlier passes because Chrome DevTools remote debugging was unavailable.)*
- **Existing Image Assets (`client/src/assets/images/`):**
  - `hero-dry-fruits.jpg` (~987 KB)
  - `about-story.jpg` (~867 KB)
  - `almonds.jpg` (~873 KB), `cashews.jpg` (~770 KB), `pistachios.jpg` (~811 KB), `dates.jpg` (~883 KB), `walnuts.jpg` (~781 KB), `raisins.jpg` (~867 KB), `mixed-dry-fruits.jpg` (~864 KB)
  - All bundled via ES imports with `<NutArt />` SVG fallback on load failure.

---

## 6. Design Guidelines (Strict Preservation)

- **Colour Palette — Premium Black + Gold (`client/tailwind.config.js`):**
  - Primary Background (Deep Black / Obsidian): `obsidian` `#0B0B0D` (`obsidian-950` `#060607`, `obsidian-900` `#101013`, `obsidian-800` `#16161A`, `obsidian-700` `#202026`)
  - Secondary Background (Dark Charcoal): `charcoal` `#141418`, `charcoal-light` `#1E1E24`
  - Primary Accent (Metallic Gold): `gold` `#D4AF37`, `gold-light` `#E5C76B`
  - Secondary Accent (Muted Gold): `gold-dark` `#A88622`, `gold-muted` `#9A7D2E`
  - Text on Dark Backgrounds (Warm White): `ivory` `#F5F1E8` (button text on solid gold: `obsidian` `#0B0B0D`)
  - Supporting Text (Soft Neutral Grey): `silver` `#A6A6AF`
  - Borders & Dividers: `line` `#2A2A31` and muted translucent gold (`border-gold/25`–`border-gold/60`)
- **Typography (`client/index.html` & `client/tailwind.config.js`):**
  - Headings / Display (`h1–h4`, `.font-display`, `.font-serif`): `'Playfair Display', Georgia, Cambria, 'Times New Roman', Times, serif` (regular & italic `700` loaded)
  - Body / UI / Product Names / Buttons (`.font-sans`): `'Inter', system-ui, -apple-system, ... , sans-serif` (weights `400;500;600;700` loaded; updated from `DM Sans` in an earlier typography task)
- **Product Card Design:**
  - `ProductCard` (`client/src/components/product/ProductCard.jsx`) **must** keep sharp 90-degree outer and image-container corners (`rounded-none` / `border-radius: 0px`), consistent `aspect-square` image sizing, and existing hover lift transitions.
- **Visual Consistency Rule:** Do not redesign unrelated sections, colors, typography, or card geometry without explicit user approval.

---

## 7. Client Requirements (Upcoming Scope)

> **Status:** All items below are **required future features** and are **not yet implemented**.

- **Admin Dashboard & Authentication:**
  - Single secure admin account (no multi-user signup or public registration).
  - Protected admin login and session authentication.
  - Add, edit, and delete products.
  - Product image upload / image management.
  - Product price and weight variants (`[{ weight, price, stock }]`).
  - Stock quantity tracking per variant/product (reflecting availability on the storefront and updating on orders).
  - Admin order listing, order detail inspection, and order status updates.
- **Customer Checkout & COD Orders:**
  - Guest checkout flow (no customer login/registration required).
  - Required customer fields: Full Name, Mobile Number, Delivery Address.
  - Payment method: **Cash on Delivery (COD) only** initially (no online payment gateway).
  - Flat delivery charge applied to orders.
  - Server-calculated subtotal, delivery charge, and grand total.
  - Unique Order ID generated for each order.
  - Order storage in MongoDB.
- **WhatsApp Owner Notification:**
  - Automated WhatsApp notification sent to the store owner after successful COD order creation in MongoDB.

---

## 8. Backend Architecture (Phase 2 Implemented + Remaining Planned Scope)

- **Runtime & Framework (Implemented):** Node.js + Express 5 (`server/`).
- **Database (Implemented):** MongoDB with Mongoose ODM (`Admin`, `Product` with `{ weight, price, stock }` variants, `Order` schema ready for Phase 4, and `ContactMessage`).
- **Authentication & Bootstrap (Implemented):**
  - Single admin account created once via CLI (`npm run admin:create` in `server/scripts/createAdmin.js`) using `bcryptjs` password hashing (no public signup endpoint).
  - HS256 JWT (`issuer: 'shoba-jj-store'`, `audience: 'shoba-admin'`) stored in an `HttpOnly`, `SameSite` cookie (`Secure` in production) and verified by `requireAdmin` + `requireTrustedOrigin` on admin mutations.
- **API Endpoints:**
  - **Implemented (Public):**
    - `GET /api/health` — Service/DB connection status
    - `GET /api/categories` — Returns the 7 approved store categories
    - `GET /api/products` & `GET /api/products/:slug` — Public active-only catalog (category filter, escaped RegExp search, sort, pagination)
    - `POST /api/contact` — Validates and saves contact form submissions (`ContactMessage`)
  - **Implemented (Admin Protected):**
    - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`
    - `GET /api/admin/dashboard/stats` — Returns `{ totalProducts, totalOrders, pendingOrders, lowStockProducts }` counts + `lowStockThreshold: 5` (no PII)
    - `GET /api/admin/products`, `POST /api/admin/products`, `GET /api/admin/products/:identifier`, `PUT /api/admin/products/:identifier`, `PATCH /api/admin/products/:identifier/status`, `DELETE /api/admin/products/:identifier` (with `Order.exists` deletion guard and `mongoose.trusted` `$ne` slug check)
  - **Planned (Phase 3–4, Not Yet Implemented):**
    - `POST /api/orders` (COD checkout, atomic stock deduction, WhatsApp trigger)
    - `POST /api/admin/upload` (Cloudinary product image upload)
    - `GET /api/admin/orders`, `GET /api/admin/orders/:id`, `PATCH /api/admin/orders/:id/status`
- **Security Controls (Implemented):** `helmet`, strict CORS (`CLIENT_URL` with `credentials: true`), `requireTrustedOrigin` on admin mutations, `express-rate-limit` (`apiLimiter`, `contactLimiter`, `adminLoginLimiter`), `zod` strict validation, `sanitizeFilter`, and redacted Mongo error logging.

---

## 9. WhatsApp Integration

- **Current Implementation:** Only static click-to-chat `https://wa.me/910000000000?text=...` links exist in `Footer.jsx` and `ContactInfo.jsx` using a placeholder number in `siteConfig.js`. No automated messaging exists.
- **Intended Notification Flow (Planned):**
  1. Customer submits checkout form → `POST /api/orders`.
  2. Backend validates stock, calculates totals + flat delivery fee, decrements stock, and saves the COD order in MongoDB with a unique `orderId`.
  3. Immediately after the MongoDB save succeeds, the backend calls the **WhatsApp Business Cloud API** (server-side) to send an order alert template message to the store owner's WhatsApp number containing `orderId`, customer name, mobile number, delivery address, items/weights, and COD total.
  4. Delivery result (`sent` / `failed`, timestamp, error summary) is recorded on the order document so a transient WhatsApp API error never rolls back or loses a confirmed customer order.
- **Pending External Setup & Credentials:**
  - Meta Business Account verification, WhatsApp Business Phone Number ID, permanent System User access token, recipient store owner WhatsApp number, and an approved utility message template in Meta Business Manager are **pending and not configured**.

---

## 10. SEO Requirements (Pending Implementation)

### Current Audit Findings
- `client/index.html` has only one static `<title>` (`SHOBA JJ STORE | Premium Dry Fruits & Nuts`) and one static `<meta name="description">`.
- `client/public/` is empty — **no `robots.txt` or `sitemap.xml` exists**.
- No canonical `<link rel="canonical">`, Open Graph (`og:*`), Twitter Card (`twitter:*`), or JSON-LD structured data exists.
- Image `alt` attributes are already implemented cleanly on `ProductImage` components.

### Required SEO Work (Planned)
- Per-route page `<title>`, `<meta name="description">`, and `<link rel="canonical">` for Home, Shop, About Us, Contact Us (and `noindex` on `/checkout`, `/admin/*`, and 404).
- `client/public/robots.txt` (allowing public pages, disallowing `/admin` and `/checkout`, referencing `sitemap.xml`).
- `client/public/sitemap.xml` (covering public pages and product/category URLs once domain is confirmed).
- JSON-LD structured data: `Store` / `LocalBusiness` on Home/Contact and `Product` schema (price, currency `INR`, availability based on stock) for products.
- Open Graph & Twitter metadata for social sharing.
- **Google Search Console Readiness:** Verify domain ownership (HTML meta tag or DNS TXT), submit `sitemap.xml`, confirm clean crawlability/SPA rewrites, and compress the ~7.8 MB local product images (e.g., to WebP) to improve mobile LCP.

---

## 11. Development Roadmap

1. **Phase 1 — Project Audit & Documentation:** *(Completed)*
2. **Phase 2 — Backend & MongoDB:** *(Steps 2.1–2.6 Implemented; Live-Tested with 1 Blocked Login Check)* — Scaffolded `server/`, implemented Mongoose models (`Product`, `Admin`, `Order`, `ContactMessage`), public APIs (`/api/health`, `/api/categories`, `/api/products`, `/api/contact`), single-admin auth + CLI bootstrap (`npm run admin:create`) + Origin guard, and admin product CRUD; targeted `sanitizeFilter` fixes (`new RegExp` search and `mongoose.trusted` `$ne`) verified live against `shoba_jj_store_dev`, while live valid-password `POST /api/admin/login` remains blocked pending out-of-band owner verification. Git baseline remains pending.
3. **Phase 3 — Admin Dashboard:** *(Steps 3.1–3.3 Implemented)* — Added `/admin/login` (`AdminLogin.jsx`), `AdminAuthContext.jsx` + `AdminRouteGuards.jsx`, `GET /api/admin/dashboard/stats` (`adminDashboardController.js`), responsive `AdminLayout.jsx` (desktop sidebar, mobile collapsible drawer, Sign Out), `AdminDashboard.jsx` (4 live KPI cards with loading/error/empty/retry states), and placeholder `/admin/products`, `/admin/orders`, `/admin/messages` routes (`AdminSectionPlaceholder.jsx`); remaining: Cloudinary upload pipeline and product CRUD + stock tracking UI.
4. **Phase 4 — Customer Checkout & COD Orders:** Connect storefront Home/Shop to live API products + stock awareness, build `/checkout` & order confirmation page, implement atomic `POST /api/orders` with flat delivery charge and unique `orderId`, and add Admin order listing/status updates.
5. **Phase 5 — WhatsApp Notifications:** Integrate server-side Meta WhatsApp Business Cloud API order alerts after MongoDB order creation + status logging on orders.
6. **Phase 6 — SEO & Brand Content Finalization:** Add real store contact info/copy, per-route titles/meta/canonicals, `robots.txt`, `sitemap.xml`, JSON-LD structured data, social tags, and Search Console preparation.
7. **Phase 7 — Testing & Deployment:** Optimize image assets, run end-to-end functional/security/responsive browser verification (`320px`–`1440px`), and deploy frontend, backend, and MongoDB Atlas to production.

---

## 12. Development Rules

- Work on **one phase at a time** and wait for approval before moving to major new phases.
- **Inspect existing files before editing** any code.
- Preserve all existing working frontend functionality (routing, search/filter/sort, cart persistence, contact validation).
- Do not modify unrelated files or rewrite working components unnecessarily.
- Do not install unnecessary dependencies.
- Preserve the approved **Black + Gold** theme, typography (`Playfair Display` + `Inter`), and sharp `90deg` (`rounded-none`) `ProductCard` design.
- Ask for explicit approval before major architectural changes.
- Verify and test changes (`npm run build`, API tests, responsive checks) after implementation.
- **Never commit or expose secrets**, passwords, JWT secrets, database URIs, or WhatsApp tokens in source code, `VITE_*` variables, or documentation.

---

## 13. Current Project Status

### Completed
- Static frontend storefront built with React 19, Vite 8, Tailwind CSS 3, and React Router 7 across 4 core pages (`Home`, `Shop`, `About Us`, `Contact Us`) plus `NotFound`.
- Luxury **Black + Gold** visual theme (`obsidian`, `charcoal`, `ivory`, `silver`, `gold`) applied consistently across all pages and components.
- Typography configured (`Playfair Display` headings + `Inter` body/UI).
- 9 local `.jpg` product, hero, and story photographs added in `client/src/assets/images/` with SVG fallback (`NutArt.jsx`).
- Sharp `rounded-none` (`0px`) `ProductCard` layout with weight variant switcher (`250g`/`500g`).
- Client-side Shop search, category filtering (URL-synced), sorting, and `localStorage` cart persistence.
- Responsive layout adjustments implemented across components in source code.
- Backend architecture (`server/`) implemented with Express 5, Mongoose 9, Zod validation, `helmet`, strict CORS, rate limiting, and `Origin` guard on admin mutations.
- Mongoose models (`Product`, `Admin`, `Order`, `ContactMessage`), public APIs (`/api/health`, `/api/categories`, `/api/products`, `/api/contact`), single-admin auth (`/api/admin/login`, `/logout`, `/me`), admin product CRUD (`/api/admin/products*`), and one-time CLI bootstrap (`npm run admin:create`) implemented.
- Local MongoDB (`shoba_jj_store_dev`) configured in `server/.env` with 1 bootstrapped admin account verified; Step 2.6 targeted `sanitizeFilter` fixes (`new RegExp(escapeRegex(...), 'i')` and `mongoose.trusted({ $ne: product._id })`) verified live against `shoba_jj_store_dev` (all executed search, slug-update, duplicate-slug, CRUD, public, contact, and security checks passed; valid-password `POST /api/admin/login` remains blocked due to private out-of-band password entry).
- Phase 3 Step 3.1–3.3 Admin Auth, Route Protection & Dashboard UI implemented: `GET /api/admin/dashboard/stats` (`adminDashboardController.js`, `LOW_STOCK_THRESHOLD = 5`, `$elemMatch` numeric `0..5` guard excluding empty/missing variants and counting each product once) verified live against `shoba_jj_store_dev`; frontend `AdminLayout.jsx`, `AdminDashboard.jsx` (loading/error/empty/retry states), `AdminSectionPlaceholder.jsx`, and `adminDashboardService.js` verified via `npm run build`, SSR checks, and security scans. Interactive Chrome UI testing awaits manual verification (and restarting any pre-existing port 5000 process to expose `/api/admin/dashboard/stats`).

### Pending
- Restart any stale port `5000` backend process so it serves `/api/admin/dashboard/stats`, and perform interactive browser verification of login, refresh persistence, dashboard states, and responsive sidebar/drawer.
- Verify live `POST /api/admin/login` with valid owner credentials (currently blocked because admin password was entered privately out-of-band) and seed/migrate storefront products into MongoDB.
- Git repository initialization (`git init` + baseline commit).
- Admin Product CRUD UI, Cloudinary image upload pipeline, and frontend storefront integration with live API products + stock tracking.
- Customer COD checkout page, flat delivery charge configuration, atomic stock deduction, unique Order IDs, and order status management.
- Meta WhatsApp Business Cloud API setup and automated order notifications.
- Real store content replacing demo placeholders in `siteConfig.js`, `homeContent.js`, `aboutContent.js`, and `promo.js`.
- SEO implementation (`robots.txt`, `sitemap.xml`, per-route meta/canonical, JSON-LD, Search Console).
- Production image compression and full end-to-end testing + deployment.

### Technical Issues & Gaps Discovered During Inspection
1. **Valid-Password `POST /api/admin/login` Not Yet Executed Live (Step 2.6 Blocked Item):** The existing admin account password was created privately via interactive `npm run admin:create`, so automated live `POST /api/admin/login` with valid credentials remains blocked until verified interactively by the owner or via the Phase 3 Admin UI. *(Note: the earlier Mongoose `sanitizeFilter: true` `$regex`/`$ne` query bug in `productController.js` and `adminProductController.js` was resolved and verified live.)*
2. **Frontend Still Uses Static Demo Data (`client/`):** `Shop.jsx` and `FeaturedProducts.jsx` still read static arrays from `client/src/data/products.js` until Phase 3/4 frontend integration; `CartContext` persists Vite-hashed image URLs and client-side prices in `localStorage`, so future checkout must validate authoritative prices, stock, and product IDs on the backend.
3. **Large Local Image Payloads:** The 9 `.jpg` assets total ~7.8 MB (`770 KB–987 KB` each), which should be compressed/converted to WebP before production deployment.
4. **Empty Directories:** `client/public/`, `client/src/components/about/`, and `server/src/services/` are currently empty.
5. **Minor UI/UX Polish Deferred:** `Navbar` mobile menu does not close on `Escape` or outside click; `Footer` phone/email are plain text rather than clickable `tel:`/`mailto:` links; live Chrome DevTools browser verification has not been executed because Chrome remote debugging (`DevToolsActivePort`) was unavailable during inspection.
6. **No Version Control:** Neither root nor `client/` is a Git repository yet.
