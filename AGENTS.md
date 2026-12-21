<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Rentora client

Equipment-rental platform (Next 16 App Router) talking to a separate Express API in `../rentora-server`. Working today: Better Auth email/password auth, session-aware navbar, `/dashboard` role redirect, owner equipment CRUD (add/edit/delete/availability toggle), public `/equipment` listing with server-side search/filter/sort/pagination, `/equipment/[id]` detail (sign-in gated), the full Stripe checkout flow (`RentalForm` → `POST /create-checkout-session` → `/rental/success` polling `GET /checkout-session/:id`), the admin dashboards (all-users, all-equipment, all-rentals, overview stats) and profile editing for all three roles. Customer My Rentals shows the signed-in customer's bookings in a table. Deliberate stubs: `BookingButton` only toasts — it is imported in `EquipmentDetail` but not rendered; `RentalForm` is the real booking UI. `FavoriteButton` is wired to the wishlist. Still missing: Google login, JWT wiring, role middleware on API routes, analytics/charts, the remaining homepage sections (why-choose-us, reviews, footer, Framer Motion), and loading/empty/404/error polish.

## Commands

- `npm run dev` — Turbopack dev server on http://localhost:3000.
- `npm run lint` — ESLint 9 flat config. `next build` does **not** lint in Next 16, so run this separately.
- `npx next typegen && npx tsc --noEmit` — typecheck. `typegen` must come first: `.next/types` goes stale (it can reference deleted routes) and bare `tsc` then fails on generated files.
- `npm run build` — production build plus TypeScript; the authoritative verification. There is no test suite and no `typecheck` script.
- Use npm only (`package-lock.json`). The `cn` dependency requires Node >= 22.
- `framer-motion` is required by the assignment but **not installed yet**.

## Structure

- `src/app/layout.tsx` — root `<html>`/`<body>`, Geist fonts, metadata, sonner `<Toaster />`.
- Route groups: `(root)` = public site (its `layout.tsx` renders `<Navbar />`; `page.tsx` is `/`; add public pages here, not directly under `src/app/`); `(Auth)` = `/sign-in`, `/sign-up` (capital A — three groups, three casings); `(dashboard)` = all role dashboards.
- `src/app/(dashboard)/dashboard/route.ts` — `GET /dashboard` resolves the session and redirects to `roles.ts`'s `getDashboardPath(role)`.
- `src/app/api/auth/[...all]/route.ts` — Better Auth handler.
- `src/lib/` — `auth.ts` (server config + Mongo adapter), `auth-client.ts`, `roles.ts`, `fetch.ts` (equipment types, API reads, URL filter parsing), `action.ts` (server actions for owner, admin and profile mutations).
- `src/components/equipment/` — public listing/detail/booking UI; `src/components/Dashboard/` — sidebar, owner/admin tools and the shared `ProfileForm`; `src/components/allComponents/` — Hero, Navbar; `src/components/ui/` — shadcn primitives (add with `npx shadcn add <component>`; `components.json` style is `base-nova`).
- `src/hooks/use-equipment-query.ts` — writes listing filters to the URL query string.
- Path alias `@/*` → `src/*`.

## How data flows (read before adding features)

- Two paths to Express: **public reads** fetch directly from server components/hooks via `src/lib/fetch.ts`; **owner mutations** go through Next server actions in `src/lib/action.ts` (`"use server"`), which re-derive the owner's email/role from the Better Auth session before calling Express. Keep it that way — never trust client-supplied `ownerId`/`role`/amounts.
- Profile edits bypass Express: `updateProfileAction` validates and calls `auth.api.updateUser` (`POST /api/auth/update-user`). `phone`/`address` are `additionalFields` in `auth.ts`; `role` is `input:false`, so Better Auth rejects any attempt to write it (400 `FIELD_NOT_ALLOWED`).
- Base URL: `NEXT_PUBLIC_API_URL` env var, exposed as `API_BASE_URL` in `fetch.ts` (falls back to `http://localhost:5000`).
- **No JWT is sent anywhere yet**: nothing in `src/` sets an Authorization header, and the backend's `verifyToken` middleware exists but is mounted on no route. Better Auth session cookies are not JWTs (see requirements).
- Google login works: `auth.ts` configures `socialProviders.google` from `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` in `.env`, plus `account.accountLinking.requireLocalEmailVerified: false` (this app never verifies emails, so without it existing password users get `?error=account_not_linked` on their first Google sign-in — flip it back if email verification is ever added). Both `(Auth)` pages call `authClient.signIn.social` with `callbackURL: "/dashboard"`; OAuth failures land back as `?error=<code>` and are toasted by `src/hooks/use-oauth-error.ts`. **Google Cloud Console must list `http://localhost:3000/api/auth/callback/google` (and the production origin) as an authorized redirect URI.** Still pending: the dead `/forgot-password` link in sign-in, a post-signup redirect to `/sign-in`, and password complexity rules (none exist).
- `/equipment/[id]` is a server component that `redirect("/sign-in")` when there is no session; `EquipmentCard` sends guests to `/sign-in`.
- Listing filters are URL state: `useEquipmentQuery` writes the query string, the page parses `searchParams` with `parseEquipmentFilters`, and `getEquipmentList` runs search/filter/sort/pagination in MongoDB. Never filter client-side. Page size 9 (`EQUIPMENT_PAGE_SIZE`).
- The DB contains **legacy category spellings** from older forms; normalize via `LEGACY_CATEGORY_ALIASES` in `fetch.ts` instead of writing new spellings.
- Equipment images are remote ImgBB URLs rendered with a plain `<img>` (error-fallback) in `EquipmentImage.tsx` — see Next.js 16 notes on why not `next/image`.

## UI stack gotchas

- shadcn here is built on **Base UI** (`@base-ui/react`), not Radix. Compose with the `render` prop (`<Button render={<Link href="/x" />}>…`), **not** `asChild`; `asChild` does not exist and fails typecheck/build.
- Class merging uses the `cn` package (compiled clsx + tailwind-merge): `import { cn } from "cn"`. shadcn files import from `"cn"` directly; `src/lib/utils.ts` only re-exports it.
- Tailwind v4 is CSS-first: theme and tokens live in `src/app/globals.css`; there is no `tailwind.config.*` or PostCSS config. CSS runs through the `@tailwindcss/turbopack` loader set in `next.config.ts` — do not add `@tailwindcss/postcss`.
- Brand accent is hard-coded as `#80bd50` (hover `#6da640`); shadcn theme tokens are neutral. Hero/nav buttons override radius (`rounded-none`) and size inline.
- **Two toast libraries are mounted.** `sonner` (`<Toaster />`, bottom-right) drives almost every toast; `react-toastify` (`<ToastContainer position="top-center">`, CSS imported in `layout.tsx`) is used **only** by sign-in (`src/app/(Auth)/sign-in/page.tsx`) and sign-out (`Navbar.tsx`, `AppSidebar.tsx`). In those three files `toast` is imported from `react-toastify`, everywhere else from `sonner`. Keep the two container positions apart so they never stack.
- Font wiring is incomplete: `layout.tsx` exposes Geist as `--font-geist-sans`, but `globals.css` maps `--font-sans` to itself, so `font-sans` does not resolve to Geist. Fix the theme variable if typography matters.

## Next.js 16 specifics

- `cacheComponents`, `partialPrefetching`, and `reactCompiler` are enabled in `next.config.ts`; `experimental.serverActions.bodySizeLimit` is `10mb` (equipment image uploads go through a Server Action) — don't lower it.
- Data is dynamic by default: put dynamic reads inside `<Suspense>` and opt into caching with `use cache` plus `cacheLife`/`cacheTag`. `runtime = "edge"` is unsupported with Cache Components.
- Route props use generated global helpers (`LayoutProps<"/">`, `PageProps<"/route">`) — never import them; they exist after `next typegen`, `next dev`, or `next build`.
- No `images.remotePatterns` is configured: `next/image` only accepts files in `public/`. Remote equipment images therefore use plain `<img>` — do not "fix" them to `next/image` without adding config.
- **Start any Suspense-wrapped server component that reads the session with `await connection()`.** `headers()` alone does not stop dev's prerender pass: `auth.api.getSession`/`getToken` stamp `Date.now()`/`new Date()` while signing cookies/JWTs, and `cacheComponents` fails the route with "Next.js encountered the unstable value … while prerendering" (it showed up on `/` and `/equipment`, and only in dev — `next build` stays clean). `FeaturedEquipment`, `EquipmentResults` and `EquipmentDetail` all begin with `await connection()`; keep that for any new session-reading component inside `<Suspense>`. Components that read `headers()` at the top level (the dashboard pages) bail out on their own.

## Backend repo (`../rentora-server`)

Separate Express app at `D:\project\Assaignment 9\rentora-server`; `npm run dev` here does not start it.

- ESM, Express 5, `mongodb` 7, `cors`, `dotenv`, `jose` (JWT), `stripe`. Run with **its own** `npm run dev` (`node --watch index.js`) or `npm start`.
- Split into `config/{db,stripe}.js`, `controllers/`, `middlewares/auth.js`, `routes/`, `services/`, `utils/`.
- Endpoints: `GET/POST /all-equipments`, `GET/PATCH/DELETE /all-equipments/:id`, `GET /all-equipments/:id/availability`, `GET /equipment-search` (public marketplace: search/filter/sort/paginate in MongoDB — `getEquipmentList` calls this, not `/all-equipments`), `POST /upload-image`, `POST /create-checkout-session`, `GET /checkout-session/:sessionId`, Stripe webhook, `GET /all-users` + `PATCH /all-users/:id/role` (admin), `GET /admin-equipments` + `PATCH /admin-equipments/:id/status` + `PATCH /admin-equipments/:id` + `DELETE /admin-equipments/:id` (admin), `GET /admin-rentals` + `PATCH /admin-rentals/:id/status` (admin), `GET /admin-stats` (admin — role counts + today/all-time totals over `paymentStatus: "paid"` rentals only, today = server-local midnight), `GET /customer-rentals` (a customer's own bookings by session email), `POST /wishlist`, `GET /wishlist/:email`, `DELETE /wishlist/:id` (wishlist rows in the `wishlist` collection, unique per `{userEmail, equipmentId}`). Admin routes share `utils/adminGuard.js` — an `adminEmail` MongoDB re-check until `verifyToken`/`verifyAdmin` are mounted; equipment `status` only ever changes through the `/status` endpoint (the field is not in the update whitelist), and rental `paymentStatus` is never writable from any admin route (webhook only).
- The webhook router is mounted **before** `express.json()` in `index.js` — Stripe signature verification needs the raw body. Don't reorder. Config imports also run before the DB connection (Stripe env validation fails fast).
- Booking is substantially implemented: checkout validates quantity/dates/availability server-side; the signature-verified webhook saves the rental idempotently (`rentalService` upserts by Stripe session; overbooked payments become `needs_review`); totals come from `session.amount_total`.
- `middlewares/auth.js` exports `verifyToken` (Better Auth JWKS via `jose`) but **no route uses it yet**, and `verifyRenter`/`verifyOwner`/`verifyAdmin` don't exist — role middleware is the next backend task.
- Its `.env` keys: `MONGODB_URI`, `IMGBB_API_KEY`, `CORS_ORIGIN`, `CLIENT_URL`, `PORT`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. CORS is still bare `cors()` with no allow-list; `CORS_ORIGIN`/`CLIENT_URL` are not read yet.
- Same MongoDB database (`rentora`) and same `user` collection Better Auth here writes to — both processes must share `MONGODB_URI`. Never duplicate the auth collections from Express.
- **Schema divergence to flag, not silently propagate:** backend collections are `equipments` and `rentals`, and equipment references owners by `ownerEmail`/`ownerName`, while the requirements below specify `equipment`/`bookings`/`payments` and `ownerId`. Requirements win eventually, but changing it touches both repos — confirm before migrating.

## Rentora — assignment requirements (condensed source of truth)

When asked to build a feature, implement it against this section, keep the existing
auth/dashboard code working, and tick or add checklist items as work lands. If a
requirement here conflicts with the current code, the requirement wins — but flag the
change instead of silently rewriting large parts of the app.

**Stack**
- Frontend: Next 16 App Router, TypeScript, Tailwind v4, shadcn (Base UI), Framer Motion, sonner toasts.
- Auth: Better Auth with the MongoDB adapter, JWT for API calls, Google login, RBAC.
- Backend: a **separate Express + MongoDB app** at `../rentora-server` (own `package.json`; target layout `routes/`, `controllers/`, `middlewares/`, `config/`, `utils/`). Business APIs and Stripe webhooks belong there, not in Next route handlers. See the backend section above.
- Payments: Stripe Checkout + signature-verified webhook.
- Images: ImgBB upload or direct image URL.
- Env vars live in `.env` / `.env.local` and are never committed: Mongo URI, Better Auth URL/secret, Google OAuth client id/secret, ImgBB key, Stripe secret key + webhook secret, Express port, and the API base URL used by the frontend. Frontend reads the API through a `NEXT_PUBLIC_*` variable; the backend keeps its own `.env` in `../rentora-server`.

**Roles:** `customer` | `owner` | `admin`. New users get `customer` (Better Auth already
defaults this and blocks client input). Only an admin changes roles; never from
registration or profile updates.

**Routes**
- Public: `/`, `/equipment`, `/sign-in`, `/sign-up`, `/about` (optional), `/contact` (optional).
- Private: `/equipment/[id]`.
- `/dashboard/customer/{my-rentals,favorites,profile}`
- `/dashboard/owner/{add-equipment,my-equipment,my-equipment-rental,analytics,profile}`
- `/dashboard/admin/{all-users,all-equipment,all-rentals,analytics,profile}`

**Collections:** `user` (Better Auth-owned, plus `role`, phone, address), `equipment`,
`favorites`, `bookings`, `payments`. Use one spelling per field everywhere — equipment
has `ownerId`, `status`, `price`, `rentalType`; bookings have `customerId`, `ownerId`,
`equipmentId`, `rentalDuration`, `totalAmount`, `paymentStatus`, `bookingStatus`;
payments have `bookingId`, `stripeSessionId`, `stripePaymentIntentId`, `amount`.

**Non-negotiable rules**
- The server never trusts client `ownerId`, `role`, `totalAmount`, or `paymentStatus`; re-derive them from the JWT and DB.
- Express middleware: `verifyToken` (401 when missing/invalid), then `verifyRenter` / `verifyOwner` / `verifyAdmin` (403 when the role is wrong). Every private route carries the right pair. Better Auth session cookies are **not** JWTs — enable the JWT plugin (or sign explicitly) and verify with the matching config.
- Equipment starts `pending`; only an admin moves it to `approved`/`rejected`. Owners can never approve their own listings. Public pages return approved equipment only.
- Guests clicking "View Details" are sent to `/sign-in`; signed-in users go to `/equipment/[id]`.
- Booking total = price × duration in the correct unit (daily/weekly/monthly) × quantity, recomputed on the server; dates and quantity are validated there too. Availability is re-checked so concurrent bookings cannot oversell.
- The Stripe webhook is the only source of truth for `paid`. Verify its signature, make handling idempotent (no duplicate payment rows on retries), and record failed/cancelled/expired outcomes.
- Search (name/title, category, location), filters (category, rental type, price range, availability), sorting (price asc/desc, newest) and pagination all run in MongoDB — never fetch everything and filter in the client.
- Owner APIs and dashboards scope by the authenticated owner; customers can read only their own bookings and favorites, and only delete their own favorite records.
- Analytics come from real collections with aggregations, scoped by owner where relevant; revenue counts paid payments only.
- No email verification and no password recovery — do not build or link them.

**Frontend features still to build:** homepage banner, exactly 6 featured equipment (limit 6), 6 categories linking to filtered `/equipment`, why-choose-us, 4+ static reviews, Framer Motion on these sections; footer; All Equipment grid with search/filter/sort/pagination; detail page booking modal; loading, empty, 404 and error states; toasts for every mutation listed in the brief; profile editing for all roles.

**Progress checklist (keep updated)**
- [x] Better Auth email/password, `role` additional field, sign-in/sign-up UI, session-aware navbar, `/dashboard` role redirect, dashboard shells
- [x] Express app split into `config/`/`controllers/`/`middlewares/`/`routes/`/`services/`, dev/start scripts, Mongo connection, env wiring, equipment CRUD + availability + image upload
- [x] Public equipment list (server-side search/filter/sort/pagination via `getEquipmentList`), detail page (sign-in gated), owner add/edit/delete + availability toggle
- [x] Stripe Checkout (`create-checkout-session`), `/rental/success` status page, signature-verified idempotent webhook saving rentals with server-computed totals, availability re-check at checkout
- [x] Google login — `socialProviders.google` in `auth.ts` (reads `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`), account-linking gate lowered for the no-email-verification setup, `signIn.social` buttons on both `(Auth)` pages redirecting to `/dashboard`, and OAuth `?error=` surfaced as a toast via `useOAuthErrorToast`
- [ ] Password rules (uppercase, lowercase, 6+) + redirect to `/sign-in` after signup + remove the dead forgot-password link
- [ ] Mount `verifyToken` on API routes, add `verifyRenter`/`verifyOwner`/`verifyAdmin`, send the JWT from the client, tighten CORS to the Next origin
- [x] Admin approval UI is done (all-equipment table: approve/reject/update/delete, status badges); wishlist collection/API + heart buttons + `/dashboard/customer/favorites` page are done
- [x] Profile editing for all roles — shared `ProfileForm` (name, phone, address, picture URL with initials fallback, role badge, save/reset + toasts) on all three `/dashboard/*/profile` pages, backed by `updateProfileAction` → Better Auth `update-user`
- [ ] Customer / owner / admin dashboards with real data (done: owner add-equipment/my-equipment/overview stats via `/owner-stats`, admin all-users + all-equipment + all-rentals + overview stats cards, customer overview stats + My Rentals table + wishlist; analytics + charts pending)
- [x] Homepage banner (`Hero`), featured equipment (6 approved listings via MongoDB `limit`, sign-in-gated details) and six category cards linking to filtered `/equipment`
- [ ] Homepage why-choose-us, static reviews, footer, Framer Motion, `/equipment` polish, loading/empty/404/error states
