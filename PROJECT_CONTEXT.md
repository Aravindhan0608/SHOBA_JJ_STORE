# PROJECT CONTEXT — SHOBA JJ STORE

> **Last Verified Against Repository:** December 21, 2026
>
> **Project Root:** `C:\Static_Projects\shoba_jj_store`
>
> **Purpose:** Single source of truth for the actual implemented architecture, UI design system, APIs, security controls, WhatsApp ordering flow, development setup, removed/deferred scope, and development rules of SHOBA JJ STORE.

---

## A. Project Overview

- **Project Name:** SHOBA JJ STORE
- **Business Type:** Retail & Direct-to-Consumer (D2C) Dry Fruits & Nuts Product Catalogue Store (Indian market, pricing in `INR` / `₹`)
- **Purpose & Customer Flow:** Present an online catalogue of curated dry fruits and nuts across 7 categories with weight variants and fixed variant prices, enabling customers to browse, search, filter, sort, submit contact enquiries, and initiate orders directly via **WhatsApp Click-to-Chat** (`wa.me`) pre-filled with the selected product, weight, and price.
- **Current Application Architecture:**
  - **Frontend (`client/`):** React `19` + Vite `8` + Tailwind CSS `3` Single Page Application (SPA) communicating with the backend REST API over Axios (`withCredentials: true`).
  - **Backend (`server/`):** Node.js + Express `5` REST API backed by local standalone MongoDB (`shoba_jj_store_dev`) via Mongoose `9` ODM.
  - **Unified Visual Theme:** Both the customer storefront and the Admin console implement the **White + Gold Minimalist** design system.
  - **Deployment Target Configuration:** Configured for Vercel Multi-Service deployment via root `vercel.json` and `client/vercel.json` (`/api/*` routed to Express server; all remaining paths routed to Vite client SPA).

---

## B. Technology Stack

Verified from `client/package.json`, `server/package.json`, and local Node runtime (`v24.24.0`):

### Frontend (`client/`)
- **Framework:** React `^19.3.1` (`react`, `react-dom`)
- **Build Tool & Dev Server:** Vite `^8.4.2` with `@vitejs/plugin-react` `^6.3.1` (default port `5173`)
- **Routing:** `react-router-dom` `^7.18.7` (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `NavLink`, `Link`, `Navigate`, `useLocation`, `useParams`, `useSearchParams`)
- **Styling:** Tailwind CSS `^3.4.19`, PostCSS `^8.5.34`, Autoprefixer `^10.7.1`
- **HTTP Client:** Axios `^1.22.0` (`client/src/services/api.js`)
- **Icons & Fonts:** `lucide-react` `^1.89.0`; Google Fonts (`Playfair Display` + `Inter` loaded in `client/index.html`)
- **Scripts (`client/package.json`):** `dev` (`vite`), `build` (`vite build`), `preview` (`vite preview`)
- **Unit Testing:** Node built-in test runner (`node --test client/tests/*.test.mjs`)

### Backend (`server/`)
- **Runtime & Framework:** Node.js (`v24.24.0`, ES modules `"type": "module"`) + Express `^5.3.0` (default port `5000`)
- **Database & ODM:** MongoDB (local standalone `shoba_jj_store_dev`) with Mongoose `^9.13.4` (`sanitizeFilter: true` enabled globally in `server/src/config/db.js`)
- **Authentication & Security:** `bcryptjs` `^3.0.3`, `jsonwebtoken` `^9.0.3`, `cookie-parser` `^1.4.7`, `helmet` `^9.0.0`, `cors` `^2.8.6`, `express-rate-limit` `^8.7.5`
- **Validation & Env:** `zod` `^4.6.7`, `dotenv` `^18.0.10`
- **Scripts (`server/package.json`):** `dev` (`node --watch src/server.js`), `start` (`node src/server.js`), `admin:create` (`node scripts/createAdmin.js`)
- **Unit Testing:** Node built-in test runner (`node --test server/tests/rateLimiter.test.mjs`)

---

## C. Complete Project Structure

```text
C:\Static_Projects\shoba_jj_store\
├── .gitignore                                # Ignores node_modules/, dist/, build/, .env, .env.* (except !.env.example), logs, OS files
├── PROJECT_CONTEXT.md                        # Project architecture & status reference (this file)
├── vercel.json                               # Root Vercel Multi-Service config (client Vite + server Express src/app.js)
├── client\
│   ├── .env.example                          # Template for VITE_API_URL and optional VITE_STORE_WHATSAPP_NUMBER
│   ├── .gitignore
│   ├── index.html                            # HTML shell, favicon, Playfair Display & Inter Google Fonts
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js                    # Legacy token definitions & font families (left untouched; light surfaces use explicit utility colors)
│   ├── vercel.json                           # Client-level SPA fallback rewrite to /index.html
│   ├── vite.config.js
│   ├── public\                               # Currently empty (no robots.txt or sitemap.xml)
│   ├── tests\
│   │   ├── adminAuth.test.mjs                # Tests route-scoped admin auth helpers & AdminAuthContext wiring
│   │   └── whatsapp.test.mjs                 # Tests WhatsApp number normalization, product URL builders & ProductCard wiring
│   └── src\
│       ├── App.jsx                           # Public <Layout /> routes (/, /shop, /about, /contact, /admin/login, *) + protected <AdminLayout /> routes
│       ├── main.jsx                          # BrowserRouter wrapping AdminAuthProvider and App
│       ├── assets\images\                    # 9 local .jpg images (hero, about story, almonds, cashews, dates, mixed, pistachios, raisins, walnuts)
│       ├── components\
│       │   ├── admin\
│       │   │   ├── AdminLayout.jsx           # White + Gold sidebar, mobile drawer, sticky topbar, Sign Out
│       │   │   ├── AdminRouteGuards.jsx      # RequireAdminAuth, RedirectAuthenticatedAdmin, AdminSessionLoading
│       │   │   ├── DeleteProductDialog.jsx   # Accessible <dialog> confirmation for permanent product deletion
│       │   │   ├── ImageUrlFields.jsx        # Multi-row HTTP/HTTPS URL manager (max 10) with live preview state
│       │   │   ├── ProductForm.jsx           # Shared Create/Edit product form, slug auto-gen, Zod-aligned client validation
│       │   │   ├── ToggleProductStatusDialog.jsx # Accessible <dialog> confirmation for Active/Inactive status change
│       │   │   └── VariantFields.jsx         # Dynamic weight/price/stock variant rows
│       │   ├── common\                       # Button, Container, NutArt (SVG fallback), PageHeader, RatingStars, Reveal, SectionHeading
│       │   ├── contact\                      # ContactForm, ContactInfo, MapEmbed
│       │   ├── home\                         # Hero, BrandIntro, CategoryGrid, FeaturedProducts, PromoBanner, WhyChooseUs, Testimonials
│       │   ├── layout\                       # Layout, Navbar, Footer, ScrollToTop
│       │   └── product\                      # CategoryFilter, ProductCard, ProductImage, SearchBar, SortSelect
│       ├── context\AdminAuthContext.jsx      # Route-scoped cookie session state, StrictMode-safe initial check, login/logout
│       ├── data\                             # siteConfig.js, categories.js, homeContent.js, aboutContent.js, promo.js
│       ├── hooks\useDebounce.js              # 250ms debounce hook
│       ├── pages\                            # Home, Shop, About, Contact, NotFound, AdminLogin, AdminDashboard, AdminProducts, AdminProductFormPage, AdminProductEditPage, AdminSectionPlaceholder
│       ├── services\                         # api.js, productService.js, contactService.js, adminAuthService.js, adminDashboardService.js, adminProductService.js
│       ├── styles\index.css                  # Tailwind layers, base typography/smooth scroll, .section-pad, .eyebrow, reduced-motion
│       └── utils\                            # adminAuthUtils.js, formatPrice.js, productFilters.js, validators.js, whatsappUtils.js
└── server\
    ├── .env.example                          # Safe template listing PORT, NODE_ENV, CLIENT_URL, MONGODB_URI, JWT_*, COOKIE_*
    ├── package.json
    ├── package-lock.json
    ├── scripts\createAdmin.js                # Interactive CLI script to create/bootstrap single admin user (npm run admin:create)
    ├── tests\rateLimiter.test.mjs            # Tests rate-limit bucket separation (apiLimiter vs adminReadLimiter) & Vercel trust proxy
    └── src\
        ├── app.js                            # Express 5 app, trust proxy, helmet, CORS, cookieParser, ensureDatabaseMiddleware, /api router, error handlers
        ├── server.js                         # Standalone local HTTP entry + graceful SIGINT/SIGTERM shutdown
        ├── config\                           # env.js (Zod env parser + prod CLIENT_URL guard), db.js (cached Mongo connection + sanitizeFilter)
        ├── constants\store.js                # 7 product category slugs and display details
        ├── controllers\                      # healthController, categoryController, productController, contactController, adminAuthController, adminDashboardController, adminProductController
        ├── middlewares\                      # auth, errorHandler, originGuard, rateLimiter, requireDb, validate
        ├── models\                           # Admin, Product, ContactMessage
        ├── routes\                           # index.js, productRoutes, categoryRoutes, contactRoutes, adminRoutes
        ├── utils\                            # AppError.js, asyncHandler.js
        └── validators\                       # adminAuthValidator.js, contactValidator.js, productValidator.js
```

---

## D. Customer Website

All customer routes render inside `<Layout />` (`ScrollToTop`, sticky `Navbar`, `<main><Outlet /></main>`, `Footer`):

| Route | Component | Implemented Functionality |
|---|---|---|
| `/` | `Home.jsx` | Renders `Hero`, `BrandIntro`, `CategoryGrid` (7 categories linking to `/shop?category=<slug>` + "View All Products"), `FeaturedProducts` (fetches live backend `listPublicProducts({ sort: 'featured', page: 1, limit: 50 })`, displays up to 4 `featured: true` products with loading skeletons, retryable error alert, and empty state), `PromoBanner`, `WhyChooseUs`, and `Testimonials`. |
| `/shop` | `Shop.jsx` | Renders `PageHeader`, debounced `SearchBar` (`250ms` debounce, instant update on clear), `SortSelect` (`featured`, `price-asc`, `price-desc`, `rating`, `name`), URL-synced `CategoryFilter` (`?category=<slug>`), live result counter (`aria-live="polite"`), 12-per-page paginated `ProductCard` grid fetched live from `GET /api/products`, `Previous`/`Next` pagination bar, skeleton loaders, error retry banner, and filter-reset empty state. |
| `/about` | `About.jsx` | Renders `PageHeader`, Brand Story (`about-story.jpg`), Mission & Vision cards, 3-step Quality & Freshness cards, 4-block Premium Sourcing grid, `WhyChooseUs`, and `Taste the difference` Shop CTA. *(Note: copy currently carries a demo-content footnote.)* |
| `/contact` | `Contact.jsx` | Renders `PageHeader`, `ContactForm` (client validation + `POST /api/contact` with character counter `0/1000`, loading spinner, confirmation state, and error alert), `ContactInfo` (clickable `tel:` and `mailto:` links for confirmed business phone `+91 99656 77789` and `shoba2026@gmail.com`, confirmed Madurai address, placeholder hours, and WhatsApp chat button), and `MapEmbed` placeholder (`mapEmbedUrl` in `siteConfig.js` is currently empty `''`). |
| `*` | `NotFound.jsx` | 404 page with link back to `/`. |

- **Navigation:** `Navbar.jsx` links (`Home`, `Shop`, `About Us`, `Contact Us`), active route gold underline (`after:bg-[#C9A244]`), collapsible mobile drawer (`#mobile-menu`) that closes on route change or `Escape` and locks background body scroll while open.
- **Image Fallback:** `ProductImage.jsx` tries each product/category `src` with `loading="lazy"` (except hero LCP `priority` image with `fetchPriority="high"`) and automatically falls back to category-specific `<NutArt />` SVG artwork on missing URL or load failure.

---

## E. Customer UI Design (White + Gold Minimalist)

The entire customer storefront uses a unified **White + Gold Minimalist** palette across `Layout`, `Navbar`, `Footer`, `Home`, `Shop`, `About`, `Contact`, `NotFound`, `ProductCard`, and all common UI primitives:

- **Background Surfaces:** Alternating pure white (`bg-white` `#FFFFFF`) and warm ivory (`#FAF8F3`) sections separated by subtle hairline borders (`#EAE4D7`, `#DDD5C4`, `#E2D6B8`) and feather-light shadows (`shadow-[0_2px_10px_rgba(24,22,19,0.04)]` to `shadow-[0_14px_30px_rgba(24,22,19,0.08)]`).
- **Typography:** Near-black / dark charcoal (`#181613`) headings (`Playfair Display`) and product titles (`Inter`), paired with warm stone-grey (`#5B564E`, `#6B645A`, `#736D63`) body/caption copy. Because `client/src/styles/index.css` `@layer base` keeps dark defaults (`h1–h4` `text-ivory`, `.eyebrow` `text-gold-light`), customer components apply explicit light-mode overrides (`!text-[#181613]`, `!text-[#8C6A1D]`).
- **Gold Accents & Buttons:**
  - Accessible bronze-gold `#8C6A1D` / `#85641A` for eyebrows, prices, active nav links, and labels on white/ivory surfaces; `#9B7521` for footer contact icons.
  - Champagne gold `#C9A244` with near-black `#141311` text for primary buttons (`Button variant="gold"`, active category chips, active weight variant pills, `ContactForm` submit, `ContactInfo` WhatsApp CTA).
  - Gold-outline (`Button variant="gold-outline"` and `ProductCard` `Order on WhatsApp`), light outline (`outline-light`), and dark pill (`dark`) variants.
- **Product Cards (`ProductCard.jsx`):** Crisp `rounded-xl` white surface (`border-[#EAE4D7]`), `#FAF8F3` `aspect-square` image container, accessible `#8C6A1D` category eyebrow & formatted price, `min-h-[44px]` weight selector pills, and full-width `min-h-[48px]` `Order on WhatsApp` CTA.
- **Header & Footer (`Navbar.jsx`, `Footer.jsx`):** Sticky `bg-white/95` header with `backdrop-blur`, `#EAE4D7` bottom border, white mobile menu drawer, and `#FAF8F3` warm ivory footer with subtle white/gold `Chat on WhatsApp` button.

---

## F. Admin Panel

Admin access consists of a single pre-bootstrapped admin account (created via `npm --prefix server run admin:create`; no public registration).

| Route | Component | Implemented Functionality |
|---|---|---|
| `/admin/login` | `AdminLogin.jsx` | Wrapped inside `RedirectAuthenticatedAdmin` (under `<Layout />`); redirects to `/admin` if already authenticated. Email/password form with client validation, show/hide password toggle, disabled submit while submitting, and server error display (`401`/`403`/`429`). |
| `/admin` | `AdminDashboard.jsx` | Protected overview fetching `GET /api/admin/dashboard/stats`. Renders 2 live KPI cards (`Total Products`, `Low-Stock Products` for any variant with integer stock `0..5`), refresh button, loading skeletons, retryable error alert, empty-DB notice, and navigation module cards (`Products`, `Messages`). |
| `/admin/products` | `AdminProducts.jsx` | Protected product catalogue manager backed by `GET /api/admin/products`. Supports debounced (`250ms`, instant clear) name search, category filter, Active/Inactive status filter, 5-option sort selector, pagination (`10`/`20`/`50` per page), desktop table + mobile/tablet cards, dismissible operation notice banner, `Activate`/`Deactivate` modal (`ToggleProductStatusDialog`), `Edit` link, and `Delete` confirmation modal (`DeleteProductDialog`). |
| `/admin/products/new` | `AdminProductFormPage.jsx` | Protected product creation page using `ProductForm.jsx` -> `POST /api/admin/products`, handling `409` duplicate slug errors and redirecting to `/admin/products` with success notice. |
| `/admin/products/:id/edit` | `AdminProductEditPage.jsx` | Protected edit page fetching `GET /api/admin/products/:identifier`, handling `400`/`404` not-found and API error/retry states, submitting updates via `PUT /api/admin/products/:identifier`. |
| `/admin/messages` | `AdminSectionPlaceholder.jsx` | Protected placeholder screen (`"Coming Soon"`). `POST /api/contact` persists customer enquiries to MongoDB `ContactMessage`, while an Admin review/inbox UI is not yet implemented. |

- **Authentication Context & Route Guards (`AdminAuthContext.jsx`, `AdminRouteGuards.jsx`, `adminAuthUtils.js`):**
  - `shouldCheckAdminSession` checks `GET /api/admin/me` **only** on `/admin` and `/admin/*` routes when `!sessionChecked`, preventing unnecessary `401` `/api/admin/me` requests on public pages.
  - `getEffectiveAdminAuthLoading` keeps `loading = true` synchronously when entering an admin route before initial verification finishes, so `RequireAdminAuth` displays `<AdminSessionLoading />` rather than prematurely redirecting.
  - Module-level `inFlightInitialCheck` deduplicates concurrent mount checks (e.g., React StrictMode in dev).
  - `login()` posts to `POST /api/admin/login` and confirms the cookie session via `GET /api/admin/me`; `logout()` posts to `POST /api/admin/logout` and clears local admin state (treating `401` as already signed out).

---

## G. Admin UI Design (White + Gold Minimalist)

Both Customer and Admin interfaces now use the **White + Gold Minimalist** design:

- **Workspace, Sidebar & Mobile Drawer (`AdminLayout.jsx`):** Pure white (`bg-white text-[#181613]`) main workspace, warm ivory `#FAF8F3` persistent desktop sidebar (`w-64`, `border-[#EAE4D7]`) and slide-over mobile drawer (`#admin-mobile-nav` over `bg-black/40` backdrop), active navigation pill (`border-[#C9A244]/55 bg-[#C9A244]/10 text-[#8C6A1D]` with vertical `#C9A244` accent bar), sticky `bg-white/95` header showing `admin?.email`, and gold-outline `Sign Out` button (`border-[#C9A244]/85 bg-white text-[#85641A]`).
- **Login & Session Loading (`AdminLogin.jsx`, `Layout.jsx`, `AdminRouteGuards.jsx`):** Clean white page canvas (`bg-white`) with `#FAF8F3` card (`border-[#EAE4D7]`), white inputs, `#181613` labels/headings, `#8C6A1D` eyebrow/icon container, and `#C9A244` primary Sign In CTA. `AdminSessionLoading` displays a `#FAF8F3` spinner card on white.
- **Dashboard & Placeholder (`AdminDashboard.jsx`, `AdminSectionPlaceholder.jsx`):** White KPI and module cards (`border-[#EAE4D7]`) with `#FAF8F3` icon wells (`#8C6A1D` icons), light ivory skeleton placeholders, light `#FAF8F3` empty/placeholder cards, and updated `Button` `outline` variant (`border-[#C9A244]/85 bg-white text-[#85641A]`).
- **Tables, Mobile Product Cards & Pagination (`AdminProducts.jsx`):** Warm ivory `#FAF8F3` filter bar and pagination bar, white inputs/selects (`border-[#DDD5C4]`), white table container with `#FAF8F3` header row and `hover:bg-[#FAF8F3]/80` rows, white mobile product cards, accessible status pills (`emerald-50`/`emerald-800` Active, `#FAF8F3`/`#5B564E` Inactive, `amber-700` low-stock text, `#C9A244/10`/`#8C6A1D` Featured), and light emerald/red alerts.
- **Forms, Variants, Image URLs & Dialogs (`ProductForm.jsx`, `VariantFields.jsx`, `ImageUrlFields.jsx`, `DeleteProductDialog.jsx`, `ToggleProductStatusDialog.jsx`):** `#FAF8F3` form sections with white nested variant/image row cards, white inputs/selects/checkboxes (`accent-[#C9A244]`), light preview status labels (`emerald-700`, `amber-700`, `red-600`), white modal `<dialog>` containers (`border-[#EAE4D7]`, `backdrop:bg-black/45`), `#C9A244` primary actions, `amber-50`/`amber-900` deactivate actions, and `red-600` delete confirmation CTAs.

---

## H. Backend and API

- **Entrypoints:**
  - `server/src/server.js`: Validates env (`env.js`), connects to MongoDB via `connectDB(env.MONGODB_URI)`, listens on `PORT` (`5000`), handles `SIGINT`/`SIGTERM` graceful shutdown via `disconnectDB()`.
  - `server/src/app.js`: Exports Express 5 `app` directly (used by both `server.js` and Vercel Serverless `entrypoint: "src/app.js"`). Enables `trust proxy: 1` only when `process.env.VERCEL === '1'`. Mounts `helmet()`, strict `cors({ credentials: true })` using `isTrustedOrigin`, `cookieParser()`, `express.json({ limit: '100kb' })`, `/api` pipeline (`apiLimiter`, `ensureDatabaseMiddleware`, `apiRouter`), `notFoundHandler`, and `errorHandler`.
- **Serverless Database Middleware (`ensureDatabaseMiddleware` in `app.js`):** Calls `connectDB(env.MONGODB_URI)` before handling `GET /api/health`, `/api/products*`, `POST /api/contact`, and `/api/admin/*` (except `/admin/logout`), skipped in `NODE_ENV === 'test'`. `requireDb` returns `503` on routes requiring an active connection (`readyState === 1`).

### Implemented API Endpoints (`/api`)

| Method & Path | Middleware & Guarding | Controller & Behavior |
|---|---|---|
| `GET /api/health` | `ensureDatabaseMiddleware` | `getHealth` — Returns HTTP `200` with `{ success: true, server: { status: 'ok' }, database: { status, connected } }`. |
| `GET /api/categories` | Public | `getCategories` — Returns static `CATEGORY_DETAILS` (the 7 approved categories). |
| `GET /api/products` | `validate(productQuerySchema, 'query')`, `requireDb` | `getProducts` — Queries `isActive: true` products by `category`, escaped-RegExp `search`, `sort`, `page`, `limit` (max `50`); returns paginated `products` and `pagination`. |
| `GET /api/products/:slug` | `validate(productSlugParamSchema, 'params')`, `requireDb` | `getProductBySlug` — Returns single active product matching `:slug` or `404`. |
| `POST /api/contact` | `contactLimiter`, `validate(contactBodySchema, 'body')`, `requireDb` | `createContactMessage` — Persists sanitized enquiry to `ContactMessage` and returns `201`. |
| `POST /api/admin/login` | `requireTrustedOrigin`, `adminLoginLimiter`, `validate(adminLoginSchema, 'body')`, `requireDb` | `loginAdmin` — Verifies `Admin` email + `bcryptjs` hash, sets signed HS256 JWT `HttpOnly` cookie, returns `200` `{ success: true, admin }`. |
| `POST /api/admin/logout` | `requireTrustedOrigin` | `logoutAdmin` — Clears admin cookie (`clearCookie` with matching cookie options) and returns `200`. |
| `GET /api/admin/me` | `requireAdmin`, `requireDb` | `getCurrentAdmin` — Fetches authenticated `Admin` by JWT `sub` or returns `401`. |
| `GET /api/admin/dashboard/stats` | `requireAdmin`, `adminReadLimiter`, `requireDb` | `getDashboardStats` — Returns `{ totalProducts, lowStockProducts }` + `lowStockThreshold: 5` (`$elemMatch` integer stock `0..5` via `mongoose.trusted`). |
| `GET /api/admin/products` | `requireAdmin`, `adminReadLimiter`, `validate(adminProductQuerySchema, 'query')`, `requireDb` | `listAdminProducts` — Lists both active & inactive products with `status` (`all`/`active`/`inactive`), `category`, `search`, `sort`, `page`, `limit`. |
| `POST /api/admin/products` | `requireAdmin`, `requireTrustedOrigin`, `validate(createProductSchema, 'body')`, `requireDb` | `createAdminProduct` — Enforces unique slug (`409`), creates `Product`, returns `201`. |
| `GET /api/admin/products/:identifier` | `requireAdmin`, `adminReadLimiter`, `validate(productIdentifierParamSchema, 'params')`, `requireDb` | `getAdminProduct` — Lookup by 24-char ObjectId `_id` or lowercase `slug`. |
| `PUT /api/admin/products/:identifier` | `requireAdmin`, `requireTrustedOrigin`, `validate(params)`, `validate(updateProductSchema, 'body')`, `requireDb` | `updateAdminProduct` — Updates product fields; slug collision check uses `mongoose.trusted({ $ne: product._id })` due to `sanitizeFilter: true`. |
| `PATCH /api/admin/products/:identifier/status` | `requireAdmin`, `requireTrustedOrigin`, `validate(params)`, `validate(productStatusSchema, 'body')`, `requireDb` | `updateAdminProductStatus` — Updates `isActive` boolean cleanly. |
| `DELETE /api/admin/products/:identifier` | `requireAdmin`, `requireTrustedOrigin`, `validate(params)`, `requireDb` | `deleteAdminProduct` — Permanently deletes product via `product.deleteOne()`. |

- **Mongoose Models (`server/src/models/`):**
  - `Admin`: `email` (unique, lowercase), `passwordHash` (`select: false`, stripped from `toJSON`/`toObject`).
  - `Product`: `name`, `slug` (unique, lowercase regex), `description`, `category` (7 enum values), `images` (`http://`/`https://` URLs, max 10 in validator), `variants` (`[{ weight, price, stock }]`, non-empty, unique weights case-insensitively), `featured`, `rating`, `reviews`, `isActive`, virtual `image` (`images?.[0] || ''`), plus dormant `inventoryLedger` field (`select: false`, kept only for schema compatibility with any pre-existing records).
  - `ContactMessage`: `name`, `email`, `phone` (normalized `10–14` digits, optional leading `+`), `message` (`10–1000` chars).
- **Error Handling (`errorHandler.js`):** Handles malformed JSON (`400`), Mongoose `ValidationError` (`400`), `CastError` (`400`), Mongo `11000` duplicate key (`409`), JWT errors (`401`), operational `AppError`, and internal `500` errors with URI redaction via `sanitizeMongoErrorMessage`.

---

## I. Database and Development Setup

- **Development Database:** Local standalone MongoDB (`shoba_jj_store_dev` configured in git-ignored `server/.env`). Atlas migration is explicitly **deferred** until the project is completed.
- **Connection Behavior (`server/src/config/db.js`):** Sets `mongoose.set('sanitizeFilter', true)`, validates URI format with `isValidMongoUri`, reuses active `readyState === 1` connections, deduplicates concurrent handshakes via `connectPromise`, uses `serverSelectionTimeoutMS: 5000`, and strips credentials/URIs from error logs.

### Required Environment Variable Names (Never Store Values in Repo)
- **Frontend (`client/.env` from `client/.env.example`):**
  - `VITE_API_URL` (defaults in `api.js` to `http://localhost:5000/api`)
  - `VITE_STORE_WHATSAPP_NUMBER` (optional public store WhatsApp Business number in international digits-only format; fallback exists in `siteConfig.js`)
- **Backend (`server/.env` from `server/.env.example`):**
  - `PORT` (default `5000`)
  - `NODE_ENV` (`development` | `test` | `production`; default `development`)
  - `CLIENT_URL` (must match frontend origin; defaults to `http://localhost:5173` outside production, **required and cannot be localhost** in `production`)
  - `MONGODB_URI` (local standalone MongoDB connection string, e.g. targeting `shoba_jj_store_dev`)
  - `JWT_SECRET` (minimum `32` chars, non-placeholder, checked by `isJwtConfigured()`)
  - `JWT_EXPIRES_IN` (duration string such as `1d`)
  - `COOKIE_NAME` (e.g. `shoba_jj_store` in `.env.example` or `shoba_admin_token` schema default)
  - `COOKIE_SECURE` (`true` | `false`; defaults to `true` in `production`)
  - `COOKIE_SAME_SITE` (`strict` | `lax` | `none`; `none` requires `COOKIE_SECURE=true`)
- **Platform Variable:** `VERCEL=1` (automatically set by Vercel; controls `app.set('trust proxy', 1)`).

### Local Commands
- **Start Backend:** `npm --prefix server run dev` (or `npm --prefix server start`)
- **Create Initial Admin Account (one-time CLI):** `npm --prefix server run admin:create`
- **Start Frontend:** `npm --prefix client run dev`
- **Build Frontend Production Bundle:** `npm --prefix client run build`
- **Run All Automated Tests:**
  - `node --test client/tests/whatsapp.test.mjs`
  - `node --test client/tests/adminAuth.test.mjs`
  - `node --test server/tests/rateLimiter.test.mjs`

---

## J. Product and WhatsApp Ordering Flow

The application uses **Option B: Direct WhatsApp Click-to-Chat** (`wa.me`) initiated by the customer—no backend WhatsApp API, no shopping cart, and no checkout submission.

1. **Catalogue Retrieval:** Home (`FeaturedProducts.jsx`) and Shop (`Shop.jsx`) fetch active MongoDB products (`isActive: true`) from `GET /api/products`.
2. **Variant Selection (`ProductCard.jsx`):**
   - Customers switch between `product.variants` pills (`weight`, fixed INR `price`) using local component state (`variantIdx`).
   - Variant selection and `"Order on WhatsApp"` URL generation intentionally **do not block** on `variant.stock === 0` (fixed pricing and catalogue availability are driven by product `isActive` and active variant fields).
3. **Number Validation & Message Construction (`client/src/utils/whatsappUtils.js`):**
   - Destination resolves `import.meta.env.VITE_STORE_WHATSAPP_NUMBER` first, then falls back to `siteConfig.contact.whatsappNumber` (`'919965677789'`).
   - `normalizeWhatsAppNumber()` accepts international digits (including `91[1-9]\d{9}` for India, `10–15` digits E.164), rejects missing values, invalid characters, zero-subscriber strings, and placeholder numbers (`910000000000`). If invalid, `"Order on WhatsApp"` link is omitted.
   - `buildWhatsAppProductMessage()` formats:
     ```text
     Hello SHOBA JJ STORE,
     I would like to order this product:

     Product: <productName>
     Weight: <weight>
     Price: ₹<formattedPrice>
     ```
   - `buildWhatsAppProductUrl()` encodes the message cleanly onto `https://wa.me/<digits>?text=...` and renders `<a target="_blank" rel="noopener noreferrer">Order on WhatsApp</a>`.
4. **General Store WhatsApp Contact Links:** `Footer.jsx` and `ContactInfo.jsx` use `whatsappLink(...)` from `client/src/data/siteConfig.js` pointing to `https://wa.me/919965677789?text=...` with `target="_blank" rel="noopener noreferrer"`.

---

## K. Security and Deployment

### Implemented Security Controls
- **Authentication & Sessions (`auth.js`, `adminAuthController.js`):**
  - Passwords hashed with `bcryptjs` (`select: false` on `passwordHash`).
  - HS256 JWT (`issuer: 'shoba-jj-store'`, `audience: 'shoba-admin'`, `JWT_SECRET >= 32` chars) stored in an `HttpOnly`, `SameSite` cookie scoped to `path: '/api'` (`Secure` enabled automatically when `NODE_ENV === 'production'`).
- **Origin & CORS Hardening (`env.js`, `originGuard.js`, `app.js`):**
  - `parseEnvConfig` rejects missing or `localhost` `CLIENT_URL` in `NODE_ENV === 'production'` (preserving `https://shobajjstore.vercel.app` when configured via env).
  - CORS uses shared `isTrustedOrigin` matching `env.TRUSTED_ORIGINS` (`credentials: true`, no wildcards or arbitrary `*.vercel.app` origin matching).
  - `requireTrustedOrigin` enforces an exact valid `Origin` header on all non-`GET/HEAD/OPTIONS` admin endpoints (`/login`, `/logout`, `/products*`).
- **Rate Limiting (`rateLimiter.js` & `app.js`):**
  - Uses `express-rate-limit` default in-memory **`MemoryStore`** (per-instance counters in serverless environments; external shared store not configured).
  - `apiLimiter`: `100` req / `15` min per IP on `/api` (skips verified `GET` admin reads via `isVerifiedAdminReadRequest` so routine admin browsing doesn't exhaust the public bucket).
  - `adminReadLimiter`: `600` req / `15` min keyed by `admin:<id>` on `GET /admin/dashboard/stats`, `GET /admin/products`, and `GET /admin/products/:identifier`.
  - `contactLimiter`: `10` req / `15` min per IP on `POST /api/contact`.
  - `adminLoginLimiter`: `10` req / `15` min per IP on `POST /api/admin/login`.
  - Express `trust proxy` is set to `1` **strictly** when `process.env.VERCEL === '1'` (`false` otherwise).
- **Injection & Request Hardening:** `helmet()`, `express.json({ limit: '100kb' })`, `zod` `z.strictObject(...)` rejecting unexpected fields, `escapeRegex` for search queries, `mongoose.set('sanitizeFilter', true)`, and redacted Mongo error logs.

### Vercel Deployment Configuration
- **Root `vercel.json`:** Defines two Vercel Services (`client` in `client/`, Vite framework, output `dist`, service-level rewrite `/(.*) -> /index.html`; `server` in `server/`, Express framework, entrypoint `src/app.js`) and top-level ordered rewrites:
  1. `/api/(.*)` -> `server` service
  2. `/(.*)` -> `client` service
- **`client/vercel.json`:** Also specifies `/(.*) -> /index.html`.
- **Production Runtime Status Note:** Live Vercel environment behavior and current UI changes have **not** been re-verified against `https://shobajjstore.vercel.app/` after the recent White + Gold frontend/admin UI edits (working tree currently contains uncommitted local changes).

---

## L. Removed and Deferred Features

### Deliberately Removed (Do Not Reintroduce Unless Explicitly Requested)
- Shopping cart state & UI (`CartContext.jsx`, `CartDrawer.jsx`, `localStorage` `shoba-jj-cart`)
- Customer checkout flow (`/checkout`, `/order-confirmation`, client COD utilities/tests)
- COD `Order` model, `orderController`, `adminOrderController`, `orderRoutes`, `orderValidator`, idempotency/inventory-reservation workflows, stock deduction, and cancellation stock restoration
- Hardcoded static product catalog (`client/src/data/products.js`) — storefront reads live MongoDB products via `/api/products`
- `Order.exists` product deletion check (`deleteAdminProduct` now deletes directly)
- *(Schema note: `Product.js` retains an internal optional `inventoryLedger` array with `select: false` solely for MongoDB schema backward compatibility.)*

### Deferred / Not Implemented
- **MongoDB Atlas Migration & Production DB Provisioning:** Deferred until project completion; local standalone MongoDB (`shoba_jj_store_dev`) remains active during development.
- **Direct Image Upload / Cloudinary Pipeline (`POST /api/admin/upload`):** Not part of the current implementation; Admin manages validated `http://`/`https://` image URLs directly via `ImageUrlFields.jsx`.
- **Admin Contact Messages Inbox (`/admin/messages`):** Backend stores `POST /api/contact` in `ContactMessage`, while the Admin route renders a `"Coming Soon"` placeholder (`AdminSectionPlaceholder.jsx`).
- **SEO & Analytics:** `client/public/` is empty (no `robots.txt` or `sitemap.xml`); `client/index.html` has a single static title/description and no canonical/Open Graph/JSON-LD tags yet.
- **Store Content & Asset Finalization:** `client/src/data/siteConfig.js` (`mapEmbedUrl: ''`, placeholder `hours`, `demo` notices in `Footer`/`ContactInfo`), `Testimonials.jsx` (`Sample reviews shown for demo purposes`), and `About.jsx` (`Sample content...` footnote) still await final client-supplied store hours, real testimonials/story copy, Google Maps URL, and optional WebP optimization of the 9 `.jpg` assets.
- **Shared Rate-Limit Store for Serverless:** Currently uses in-memory `MemoryStore` per Node instance rather than Redis/Vercel Firewall.

---

## M. Testing and Verification

Verified against the current working tree on **December 21, 2026**:

| Check | Command | Latest Result |
|---|---|---|
| Frontend Production Build | `npm --prefix client run build` | **PASSED** (`2,348` modules bundled in `2.24s`; `dist/index.html`, CSS `38.74 kB`, JS `468.69 kB`) |
| WhatsApp Ordering Unit Tests | `node --test client/tests/whatsapp.test.mjs` | **PASSED** (`12/12` assertions across `2` suites) |
| Admin Auth Unit Tests | `node --test client/tests/adminAuth.test.mjs` | **PASSED** (`7/7` assertions across `2` suites) |
| Server Rate-Limiter & Proxy Tests | `node --test server/tests/rateLimiter.test.mjs` | **PASSED** (`11/11` assertions across `2` suites) |
| Residual Dark-Token Scan | PowerShell `Select-String` across `client/src/**/*.jsx` | **PASSED** (`0` matches for legacy dark tokens) |
| Browser Responsive & Visual QA (`375px`, `430px`, `768px`, `1024px`, `1440px`) | Chrome DevTools MCP inspection | **Not verified** after both the Customer and Admin White + Gold redesigns (`DevToolsActivePort` missing / Chrome remote debugging unavailable) |

---

## N. Current Project Status & Strict Development Rules

### Current Status
- **Implemented:** Full-stack MongoDB-backed product catalogue, live Home featured & Shop search/filter/sort/pagination, per-product WhatsApp Click-to-Chat ordering (`919965677789`), validated Contact form persistence, single-admin cookie JWT authentication, protected Admin Dashboard KPIs, and full Admin Product CRUD + status toggle + delete dialogs.
- **Completed UI Redesigns:** Both customer storefront (`Home`, `Shop`, `About`, `Contact`, `NotFound`, `Layout`/`Navbar`/`Footer`/`ProductCard`) and Admin console (`AdminLogin`, `AdminLayout`, `AdminDashboard`, `AdminProducts`, `AdminProductFormPage`, `AdminProductEditPage`, `AdminSectionPlaceholder`, forms & dialogs) are updated to the **White + Gold Minimalist** design (`38` modified `.jsx` files in the current uncommitted working tree).
- **Pending Verification:** Interactive Chrome responsive inspection (`375px–1440px`) and end-to-end live browser verification of the updated White + Gold UI across customer and admin screens, plus eventual production re-deployment/verification on Vercel once committed and pushed.
- **Deferred Work:** MongoDB Atlas migration, Contact Messages Admin inbox UI, SEO files/metadata, Google Maps embed & final store copy/testimonials, and image asset optimization.

### Development Rules for Future Sessions
1. **Inspect Before Editing:** Read the actual target files before making assumptions—do not rely on outdated plans.
2. **Do Not Reintroduce Removed E-Commerce Flows:** Keep the storefront as a product catalogue with direct WhatsApp Click-to-Chat ordering unless explicitly instructed otherwise.
3. **Preserve Database Setup & Secrets:** Continue using local standalone MongoDB during development (`shoba_jj_store_dev`); do not migrate to Atlas unprompted, and never commit or log `.env` values, `MONGODB_URI`, or `JWT_SECRET`.
4. **Maintain White + Gold Consistency:** Keep pure white `#FFFFFF` + warm ivory `#FAF8F3` surfaces, `#181613` charcoal headings/text, accessible `#8C6A1D` gold labels, and `#C9A244` primary controls on both Customer and Admin screens (overriding `index.css` `@layer base` `text-ivory` / `.eyebrow` defaults cleanly unless CSS base styles are explicitly refactored in a dedicated task).
5. **Preserve Security Middleware:** Keep `sanitizeFilter: true`, `requireTrustedOrigin`, strict `CLIENT_URL` validation in production, cookie flags, Zod strict schemas, and rate-limiter separation intact.
6. **Verify Honestly:** Run builds and `node --test` suites after code changes, and never report browser visual checks as passed unless actually executed.
