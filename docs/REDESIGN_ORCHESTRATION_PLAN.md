# WholesaleERP — Redesign Orchestration Plan

A step-by-step prompt script to hand to Claude (design/build sessions) to take this app from
"pale internal tool nobody wants to use" to a product-grade ERP with a real database.

**How to use this file**
- Run **one phase per session**. Paste the *Context Block* first, then the phase prompt.
- Phases 0→3 are sequential and must not be skipped or reordered (design tokens and DB
  schema are the foundation everything else depends on).
- Phases 5.x (screens) can run in any order, one screen per session, in parallel if you want.
- After every phase, run the *Verification Prompt* at the end of that phase before moving on.

---

## Context Block — paste this at the START of every session

```
PROJECT: WholesaleERP — a wholesale/distribution ERP.
REPO: D:\shop\WholesaleERP_Starter

STACK (do not swap frameworks unless a phase explicitly says to):
- Backend: FastAPI + SQLAlchemy 2.x, layered as api/ -> services/ -> repositories/ -> models/,
  Pydantic schemas in schemas/. JWT auth (python-jose + passlib/bcrypt).
- Frontend: React 19 + Vite + Tailwind CSS v4 (@tailwindcss/vite, @theme tokens in
  src/index.css), react-router-dom v7, lucide-react icons, recharts, axios, clsx +
  tailwind-merge + class-variance-authority.
- Folder layout: src/pages, src/components/<domain>, src/components/ui, src/components/layout,
  src/context, src/hooks, src/services, src/lib.

DOMAIN MODEL (current):
- User(username, full_name, email, hashed_password, role, is_active)
  roles: admin | manager | sales | warehouse | customer
- Customer(name, phone, email, address, credit_limit, outstanding, user_id -> users)
- Product(name, category, brand, purchase_price, selling_price, mrp, gst_percent, hsn_code,
  barcode, sku, opening_stock, current_stock, minimum_stock, maximum_stock, unit,
  description, image_url, status, supplier)
- Order(customer_id, status, total_amount, notes) + OrderItem(product_id, quantity,
  unit_price, line_total)
- Bill(bill_type: supplier|customer, party_name, customer_id, bill_number, amount,
  amount_paid, status: unpaid|partial|paid, bill_date, due_date, notes, file_url)
- StockMovement(product_id, change_qty, reason, reference_type, reference_id,
  resulting_stock, notes, created_by)

SCREENS (current):
- Staff (roles admin/manager/sales/warehouse): Dashboard, Products, Customers, Orders,
  Inventory, Bills, Reports, Settings
- Customer portal (role customer): Shop, MyOrders, Profile
- Auth: Login, Register, ForgotPassword, ResetPassword

WHAT'S WRONG TODAY (the brief):
1. Visually pale and low-confidence — flat off-white background (#f8f9fa), thin hairline
   borders, no real elevation, generic stat cards, sparse data density. Looks like a
   scaffold, not a product people want to spend 8 hours a day in.
2. Graphics/iconography are default lucide with no system — no custom empty states, no
   category imagery, no logo/brand mark, no print-quality invoice.
3. Database is SQLite with a hand-rolled `ensure_sqlite_columns()` ALTER-TABLE migration
   function in app/database.py. Money is stored as FLOAT. Statuses are free-form strings
   with no constraints. Missing indexes and foreign-key enforcement.
4. Stability — no error boundaries, no request cache/retry layer, inconsistent
   loading/empty/error states, no automated tests.

HARD RULES FOR EVERY CHANGE:
- Money is never a float. Use Numeric/Decimal server-side and integer-paise or formatted
  strings over the wire. Currency is INR (₹), Indian digit grouping (1,23,456.78).
- Every list view needs 5 states: loading (skeleton), empty (first-run), empty-after-filter,
  error (retryable), populated.
- Every screen works at 1280px and 1920px, and degrades to tablet. Dark mode is not
  optional — both themes ship together.
- Keyboard: every action reachable without a mouse. Focus rings visible. Modals trap focus
  and close on Esc.
- No new npm dependency without stating why an existing one can't do it.
- Do not break existing API contracts without updating the frontend service in the same change.
- Show me a diff plan before large edits. Prefer many small verifiable commits.
```

---

## Phase 0 — Audit and decision memo (no code)

**Goal:** get Claude to tell you what it will change and why, so you can veto before any code moves.

```
Read the whole repo (backend/app and frontend/src — skip backend/venv and node_modules).

Produce a written audit, no code changes, covering:

1. UI/UX audit. For each of the 12 screens, list what specifically makes it feel pale or
   unfinished: contrast, spacing rhythm, information density, hierarchy, empty states,
   affordances. Quote actual class strings you find as evidence. Rank the screens worst-first.

2. Design-system audit. Inventory every color, radius, shadow, font size, and spacing value
   actually in use across src (grep for bg-, text-, border-, rounded-, shadow-, p-, gap-).
   Report how many distinct values exist per category. That count is the problem statement
   for Phase 1.

3. Data-layer audit. List every schema defect with severity: float money, stringly-typed
   status columns, missing indexes, missing NOT NULL / CHECK / unique constraints,
   nullable-unique columns that collide on empty string, denormalized fields that can drift
   from their source of truth (e.g. Customer.outstanding vs bills, Product.current_stock vs
   stock_movements), and the hand-rolled migration function in app/database.py.

4. Stability audit. Where can the frontend crash or hang: unguarded .map over possibly-null
   API data, missing catch on axios calls, no error boundary, no retry, races on rapid filter
   changes, unbounded list rendering.

5. A recommended sequence of work with effort estimates (S/M/L) and an explicit list of
   things you recommend NOT doing.

Write it to docs/AUDIT.md. End with the 10 highest-leverage changes ranked by
(user-visible impact ÷ effort).
```

**Verification:** read `docs/AUDIT.md`. If the schema section doesn't call out `Float` money
columns and `ensure_sqlite_columns()`, the audit was shallow — say so and re-run.

---

## Phase 1 — Design language (this is the phase that fixes "pale")

**Goal:** one token system, high-contrast, layered, with a real elevation model. Everything
downstream references tokens only — no ad-hoc hex or one-off shadows anywhere.

```
Design the visual language for WholesaleERP and implement it as tokens. Deliverables:

1. docs/DESIGN_SYSTEM.md — the spec, written so a new developer can build a screen from it
   without asking questions.

2. frontend/src/index.css — rewrite the @theme block as the single source of truth.

REQUIREMENTS:

Palette. Keep the deep-forest-green brand identity (current --color-brand-500 is #2d6a4f)
and the gold accent, but fix the paleness:
- A full 50–950 brand ramp with real perceptual steps, plus a NEUTRAL ramp that is not
  plain gray — give it a subtle green-slate cast so surfaces feel intentional.
- Semantic tokens layered ON TOP of the ramps, and these are what components use:
  surface-base, surface-raised, surface-sunken, surface-overlay, border-subtle,
  border-strong, content-primary, content-secondary, content-muted, content-inverse,
  and status families success/warning/danger/info each with -bg/-border/-content.
- Light theme: stop using flat #f8f9fa everywhere. Use a sunken page background with
  RAISED white cards that carry real shadow, so the page has depth.
- Dark theme: layered slate surfaces, never pure black, and brand color that stays legible
  on dark (the current #2d6a4f is too dark on #0b1220 — lift it).
- Every text/background pair must hit WCAG AA (4.5:1 body, 3:1 large). Include the measured
  contrast ratio in the spec table for each pair. Fix any pair that fails.

Typography. Keep Plus Jakarta Sans for headings; use a tabular-figures-capable font for
numbers so table columns align. Define a type scale (display/h1/h2/h3/body-lg/body/
body-sm/caption/mono) with size, line-height, weight, and tracking. Numeric cells and
currency MUST use font-variant-numeric: tabular-nums.
IMPORTANT: self-host the fonts in frontend/public/fonts and drop the Google Fonts @import —
the current @import is a render-blocking third-party request and breaks offline/on-LAN use.

Elevation. Define exactly 5 levels (flat, raised, floating, overlay, modal) as tokens.
Each is a layered multi-shadow (tight contact shadow + soft ambient), tinted with the
brand hue rather than pure black. No component may write its own shadow.

Shape and spacing. One radius scale (sm/md/lg/xl/full) and a 4px-base spacing scale.
Define the density rule for data tables: row height, cell padding, header treatment,
zebra vs. border separation — pick one and justify it for 50-row-per-screen scanning.

Motion. Define durations (instant/fast/base/slow) and easings, plus named transitions for:
hover-lift, press, modal-enter/exit, toast-slide, skeleton-shimmer, number-count-up,
row-insert. Everything must respect prefers-reduced-motion.

Data visualization. Define a categorical series palette (6 colors, distinguishable in both
themes AND under deuteranopia/protanopia), plus sequential and diverging ramps, and the
axis/gridline/tooltip treatment for recharts. Charts must not use the brand green for a
non-brand series.

CONSTRAINTS:
- Tailwind v4 @theme syntax only. No tailwind.config.js.
- Dark mode via the existing @custom-variant dark (&:where(.dark, .dark *)) and the .dark
  class on html — do not switch to media-query-only dark mode, the app has a ThemeContext.
- Do not touch any component in this phase. Tokens and docs only.
- End with a preview page at frontend/src/pages/_DesignSystem.jsx (route /_design, staff-only)
  that renders every token, type style, elevation, status color, and chart palette side by
  side in both themes so I can eyeball it.
```

**Verification:** run the app, open `/_design`, toggle light/dark. Then:

```
Grep all of frontend/src for hardcoded color values (#hex, rgb(, rgba(), inline
box-shadow, and arbitrary Tailwind values like bg-[#...] or shadow-[...]. List every
remaining occurrence with file:line. These are the migration targets for Phase 2.
```

---

## Phase 2 — Primitive component library

**Goal:** stop hand-rolling buttons and cards on every page. This is where consistency and
half the stability wins come from.

```
Build the primitive component layer in frontend/src/components/ui, using
class-variance-authority for variants and the cn() helper in src/lib/cn.js. Every primitive
consumes Phase 1 tokens — zero hardcoded values.

Primitives:
- Button (variants: primary, secondary, ghost, danger, subtle; sizes sm/md/lg;
  icon-only mode; loading state that keeps width stable and disables interaction;
  leading/trailing icon slots)
- IconButton, ButtonGroup
- Input, NumberInput (with currency and quantity modes), Textarea, Select, Combobox
  (searchable, keyboard-navigable), DatePicker, Switch, Checkbox, RadioGroup
- Field wrapper: label + required marker + hint + error message + aria-describedby wiring.
  All form controls go through Field.
- Card (header/body/footer slots, elevation prop), Panel, Separator
- Badge / StatusPill (driven by the status token families; must cover order statuses
  pending|confirmed|packed|shipped|delivered|cancelled and bill statuses unpaid|partial|paid)
- Table: sticky header, sortable columns, right-aligned tabular-nums numeric columns,
  row selection, row actions menu, sticky first column on horizontal scroll, and built-in
  loading/empty/error states. Products/Orders/Inventory/Bills/Customers all migrate to this.
- Modal — refactor the existing src/components/ui/Modal.jsx: focus trap, Esc to close,
  scroll lock, sizes, sticky footer actions, and a confirm-on-dirty-close option.
- Drawer (right-side sheet — use for order detail and product detail instead of full pages)
- Tabs, Tooltip, Popover, DropdownMenu
- Skeleton (text/row/card/chart shapes), Spinner
- EmptyState (illustration slot + headline + body + primary action)
- ErrorState (message + retry button + optional details disclosure)
- Toast — refactor the existing ToastContext to use these tokens; support success/error/
  warning/info, an action button, and stacking
- Pagination — refactor the existing src/components/ui/Pagination.jsx
- StatTile — replace src/components/MetricCard.jsx and ProductStats: label, big tabular
  number, delta with direction + color, optional sparkline slot, optional icon in a tinted
  container. This is the #1 "looks pale" offender — make it feel substantial.
- PageHeader (breadcrumb, title, subtitle, action slot) — every page uses it, so page
  chrome stops being copy-pasted.

REQUIREMENTS:
- Every interactive primitive: visible focus-visible ring, disabled state, hover and active
  states, aria attributes, and forwardRef.
- Every primitive gets a story section in the /_design preview page.
- Do NOT migrate feature pages in this phase — build primitives, render them in /_design.
  Migration happens per-screen in Phase 5.
- Report which existing components each primitive is intended to replace.
```

**Verification:**

```
For each primitive: confirm keyboard-only operation, both themes, and disabled/loading/error
states in /_design. Then list every file under src/pages and src/components that still
hand-rolls a button, card, input, badge, or table, as a Phase 5 migration checklist written
to docs/MIGRATION_CHECKLIST.md.
```

---

## Phase 3 — The database (do this before touching screens)

**Goal:** a real database with real constraints and real migrations. Split into 3a/3b/3c —
they're separate sessions, this is the riskiest phase.

### 3a — Schema redesign + Alembic + Postgres

```
Replace the current data layer foundation. This is a breaking migration and that is expected —
design it properly rather than preserving the SQLite hacks.

1. Postgres as the target database.
   - Move DATABASE_URL into app/config.py from the environment, defaulting to a local
     Postgres URL. Add psycopg[binary] and SQLAlchemy pool settings (pool_pre_ping=True,
     pool_size, max_overflow, pool_recycle).
   - Keep SQLite working as an optional dev fallback ONLY if it costs no schema compromise;
     if it forces weaker types or dropped constraints, drop SQLite support and say so.
   - Add docker-compose.yml with postgres:17 + a named volume, and document
     the connection string and one-command startup in README.

2. Alembic. Initialize backend/alembic, wire env.py to app.database.Base.metadata and the
   config URL, and generate the initial migration from the redesigned models. Then DELETE
   ensure_sqlite_columns() from app/database.py and every call site — hand-rolled
   ALTER TABLE migrations are gone for good.

3. Schema corrections — apply all of these:
   - MONEY: every price/amount column becomes Numeric(14, 2). Affects
     products.purchase_price/selling_price/mrp, order_items.unit_price/line_total,
     orders.total_amount, bills.amount/amount_paid, customers.credit_limit/outstanding.
     Services and Pydantic schemas use Decimal end to end — no float ever touches money.
   - ENUMS: replace free-form strings with proper enums (Python Enum + native PG enum or
     a VARCHAR + CHECK constraint — pick one, apply consistently, justify the choice):
     user.role, product.status, order.status, bill.bill_type, bill.status,
     stock_movement.reason, stock_movement.reference_type.
   - NULLABLE-UNIQUE FIX: products.barcode and products.sku are unique but default to
     empty string, so a second blank value collides. Make them nullable with NULL default,
     no empty strings, and add partial unique indexes. Backfill existing rows.
   - NOT NULL + defaults on everything that is logically required
     (customers.name, customers.phone, all timestamps).
   - TIMESTAMPS: replace datetime.utcnow (deprecated, naive) with timezone-aware
     server-side defaults (DateTime(timezone=True), server_default=func.now(),
     onupdate=func.now()) on every table. Add created_at/updated_at where missing
     (customers, order_items).
   - INDEXES: add indexes for every real access path — orders(customer_id, created_at),
     orders(status), order_items(order_id), order_items(product_id), bills(customer_id),
     bills(status, due_date), bills(bill_type), products(category), products(status),
     stock_movements(product_id, created_at). Justify each against an actual query in
     the repositories.
   - CHECK constraints: quantity > 0, amount >= 0, amount_paid >= 0,
     amount_paid <= amount, selling_price >= 0, minimum_stock <= maximum_stock,
     current_stock >= 0.
   - CASCADES: set explicit ondelete on every FK (order_items -> orders CASCADE,
     orders -> customers RESTRICT, stock_movements -> products RESTRICT,
     customers.user_id -> users SET NULL) and matching SQLAlchemy cascade rules.
   - DERIVED FIELDS: customers.outstanding and products.current_stock are denormalized and
     can drift. Keep them as performance caches but (a) make stock_movements the single
     source of truth for stock, (b) introduce a customer ledger / payment record as the
     source of truth for outstanding, (c) write a reconciliation function that recomputes
     both from the ledgers and reports drift, exposed as an admin-only endpoint and a CLI
     script. Every mutation path must update cache and ledger in the SAME transaction.

4. NEW TABLES the domain needs:
   - payments(bill_id, customer_id, amount, method, reference, paid_at, created_by) —
     replaces the bare amount_paid field as the source of truth, keeps amount_paid as cache.
   - audit_log(user_id, action, entity_type, entity_id, before_json, after_json, at, ip)
     for every write on products, orders, bills, customers, users.
   - Optional but recommended: suppliers table (products.supplier and bills.party_name are
     currently free-text strings that will never join correctly).

5. Transactions: audit every service that writes more than one row (order creation,
   stock adjustment, bill payment) and make each one a single atomic transaction with
   row-level locking (SELECT ... FOR UPDATE) on the stock/balance rows it decrements.
   Report every place you find a multi-write that was previously non-atomic.

6. Seed script backend/scripts/seed.py: an admin user, ~8 staff/customer users, ~15 realistic
   Indian wholesale customers, ~120 products across 8+ categories with real names/brands/
   HSN codes/GST slabs, ~200 orders spread over 12 months with varied statuses,
   matching stock movements, and bills in all payment states. This dataset exists so the
   redesigned screens can be judged with realistic density — sparse demo data is part of
   why the app looks pale today.

DELIVERABLES: updated models, Alembic migration(s), docker-compose.yml, seed script,
docs/DATABASE.md documenting the ERD (as a mermaid diagram), every constraint and why it
exists, and the migration/rollback runbook.
```

### 3b — Data migration from the existing shop.db

```
Write backend/scripts/migrate_sqlite_to_postgres.py that moves existing data from
backend/shop.db into the new Postgres schema.

Requirements: dependency-ordered inserts, float->Decimal money conversion with explicit
rounding (state the rounding mode), empty-string -> NULL for barcode/sku, invalid enum
values mapped to a documented default with a warning, naive timestamps interpreted as
Asia/Kolkata, ID preservation with sequence resync afterwards, backfill of payments rows
from bills.amount_paid, backfill of opening_balance stock movements for products whose
movement history doesn't sum to current_stock.

Must be idempotent, run inside one transaction, --dry-run mode that reports what it would
do, and a post-run validation pass that compares row counts and money sums per table
between source and target and fails loudly on mismatch. Never mutate shop.db.
```

### 3c — API and service hardening

```
Harden the API layer on top of the new schema. No new features.

- Pydantic v2 throughout: strict types, Decimal for money, Literal/Enum for statuses,
  field validators, and response models on EVERY endpoint (no bare dict returns).
- Standard error envelope {error: {code, message, details[], request_id}} via exception
  handlers. Map integrity errors, not-found, permission-denied, and validation failures to
  correct HTTP status codes. Never leak SQLAlchemy exception text to the client.
- Every list endpoint: cursor-or-offset pagination with a hard max page size, documented
  sort fields, filter params, and a total count. Frontend services updated to match.
- N+1 elimination: audit every repository for lazy-loaded relationships in loops and add
  selectinload/joinedload. Report each one you fixed.
- Rate-limit the auth endpoints. Move the JWT secret to required-env (no
  "devsecretkey_change_me" fallback in production — fail startup if unset). Add refresh
  token rotation and revocation.
- Structured JSON logging with a request_id middleware, plus /health (liveness) and
  /health/ready (DB connectivity) endpoints.
- File uploads (bill scans): validate content type and magic bytes, cap size, randomize
  stored filenames, and serve from a path that cannot traverse.
- pytest suite: fixtures with a throwaway Postgres schema per test, coverage of auth +
  role enforcement on every route, order creation with stock decrement, bill payment
  accounting, stock reconciliation, and the pagination/filter contracts.
  Target: every service module has tests for its happy path and its two most likely failures.
- OpenAPI: tags, summaries, and examples on every route so /docs is usable as the
  frontend contract. Regenerate WholesaleERP_APIs_Postman.json from it.
```

**Verification:**

```
Prove the data layer works: run the migration on a copy of shop.db, then run the reconciliation
endpoint and show zero drift. Run the pytest suite and paste the output. Show EXPLAIN plans for
the three heaviest list queries (products, orders with items, bills) and confirm each uses an
index. Report anything still unproven.
```

---

## Phase 4 — Frontend data + stability layer

```
Rebuild the frontend data layer for stability. Currently pages call services directly with
useEffect and hand-rolled loading flags (see src/hooks/useProducts.js) — there is no cache,
no retry, no dedup, and no error boundary.

1. Adopt TanStack Query (@tanstack/react-query): a query-key factory in src/lib/queryKeys.js,
   typed hooks per domain in src/hooks (useProducts, useOrders, useCustomers, useBills,
   useInventory, useReports), sensible staleTime per domain, retry with exponential backoff
   on GET only, and invalidation rules documented per mutation.
2. Optimistic updates with rollback for: stock adjustment, order status change, bill payment,
   product edit. Each one must visibly revert and toast on failure.
3. Harden src/services/apiClient.js: request_id header, auth-token refresh on 401 with a
   single-flight refresh queue, network-error detection distinct from HTTP errors, request
   cancellation on unmount/filter-change (kills the stale-response race), and one place that
   normalizes the backend error envelope into a UI-ready message.
4. Error boundaries: a root boundary with a real recovery screen, plus per-route boundaries
   so one broken page doesn't blank the app. Route-level Suspense with skeletons.
5. Form layer: one validation approach (react-hook-form + zod) used by every form —
   ProductModal, CustomerModal, OrderForm, BillModal, UserModal, and all auth pages.
   Field-level errors, server-error mapping onto fields, submit-disabled-while-pending,
   and dirty-close confirmation.
6. Route-level code splitting with React.lazy so the initial bundle only carries the shell.
7. A dev-only offline/slow-network/error simulator toggle so every loading and error state
   is actually reachable for review.

Report before/after: number of useEffect data fetches removed, and every place a null/
undefined API response could previously have crashed a render.
```

---

## Phase 5 — Screen redesigns (one session per screen)

Use this template. Run screens in the worst-first order from `docs/AUDIT.md`; the
recommended order is Dashboard → Products → Orders → Inventory → Bills → Customers →
Reports → Settings → Auth → Customer portal.

### 5.0 — Shared shell first

```
Redesign the application shell: src/components/layout/AppLayout.jsx, Sidebar.jsx,
Topbar.jsx, and CustomerLayout.jsx.

- Sidebar: brand mark, grouped nav sections with labels, active-state treatment that is
  unmistakable, collapsible to icon-rail with tooltips (persisted), role-filtered items,
  a low-stock/pending-order count badge on the relevant items, and a user block at the
  bottom with role shown.
- Topbar: breadcrumbs, global command palette (Cmd/Ctrl+K) searching products, customers,
  orders and jumping to actions, notification popover, theme toggle, and a user menu.
- A visible environment/role indicator so staff never confuse the customer portal with
  the admin app.
- Responsive: sidebar becomes an overlay drawer below 1024px.
- Use Phase 2 primitives and Phase 1 tokens exclusively.
```

### 5.x — Per-screen template

```
Redesign the <SCREEN NAME> screen (frontend/src/pages/<Screen>.jsx and its components
under src/components/<domain>/).

STEP 1 — Before writing code, answer:
- Who uses this screen, how often, and what are the 3 tasks they do most?
- What decision does the user make here, and what data do they need visible to make it
  without navigating away?
- What is currently on screen that nobody needs? Propose removing it.

STEP 2 — Propose the layout in ASCII before implementing. Include: page header + primary
action, the filter/toolbar row, the main data region, and any detail/side panel. Show me
both the populated and the first-run-empty version.

STEP 3 — Implement, with all of the following:
- Phase 2 primitives only. Zero hardcoded colors, shadows, or radii.
- All 5 data states (loading skeleton matching the real layout, first-run empty with
  illustration + CTA, no-results-after-filter with a clear-filters action, retryable error,
  populated).
- Server-side pagination, sorting, and filtering wired to the Phase 3c endpoints.
  Filters live in the URL query string so views are shareable and survive refresh.
- Bulk selection with a contextual action bar where it makes sense.
- Keyboard: / focuses search, j/k row navigation, Enter opens, Esc closes.
- Optimistic mutations with rollback + toast.
- Dark mode and 1280/1920 widths verified.
- Numbers: tabular-nums, ₹ with Indian grouping, and units always labeled.

STEP 4 — Report what changed, what you deliberately left out, and any backend gap this
screen revealed (missing filter, missing aggregate, N+1).
```

**Screen-specific additions** — append to the template for each:

| Screen | Append this |
|---|---|
| **Dashboard** | Replace the generic stat grid with a purposeful layout: a KPI row (revenue MTD, orders today, outstanding receivables, low-stock count) each with a delta vs. previous period and a sparkline; a revenue trend chart; top products and top customers; an "attention required" queue (bills overdue, stock below minimum, orders stuck > 48h) where every item is clickable and resolves a real task. Time-range selector applies to the whole page. Charts use the Phase 1 dataviz palette. **A dashboard that shows numbers but no next action is the thing that made the old app feel useless — every tile must be a doorway.** |
| **Products** | Grid/table view toggle; product imagery with a generated fallback (see Phase 6) instead of a blank box; inline stock indicator with min/max context; margin % computed and color-coded from purchase vs. selling price; category chips with counts; barcode/QR display and print-label action; CSV import with a column-mapping preview and per-row validation; bulk price update (BulkPriceModal) with a before/after diff preview. |
| **Orders** | Kanban-by-status view alongside the table; the order detail moves into a Drawer (not a page) with a status timeline, line items, customer credit context, and inline status advance; order creation as a focused flow — product combobox with stock-aware search, live line math, credit-limit warning before submit, and a review step. |
| **Inventory** | Stock movement ledger as the centerpiece with reason-coded rows and a running balance; low-stock and out-of-stock as saved views; adjust-stock modal that requires a reason and shows resulting stock before confirming; stock-value-by-category summary; a reconciliation panel surfacing drift between current_stock and the movement ledger. |
| **Bills** | Split payable/receivable clearly — they are different mental models, don't mix them in one undifferentiated list; ageing buckets (current / 1-30 / 31-60 / 60+) as both a summary strip and a filter; record-payment flow writing to the new payments table with partial-payment support; due-date urgency treatment; uploaded bill scan preview inline; overdue totals in the page header. |
| **Customers** | Customer detail drawer with order history, outstanding ledger, credit utilization gauge (limit vs. outstanding vs. headroom), and contact actions including the existing WhatsApp helper in src/lib/whatsapp.js; credit-limit-exceeded flagging in the list. |
| **Reports** | Report picker + parameter panel + result table + chart, with export to Excel/CSV/PDF. Minimum set: sales by period, sales by product, sales by customer, GST summary by rate, stock valuation, receivables ageing, purchase summary. Every report is a real query against Phase 3 indexes, paginated, with the parameters echoed in the export header. |
| **Settings** | Tabbed: Profile, Security (ChangePasswordCard), Users & Roles (UserManagementPanel with a role-permission matrix), Business Profile (name, GSTIN, address, logo, invoice terms — feeds the Phase 6 invoice template), Preferences (theme, density, default page size), and Data (export, seed reset in dev, audit log viewer). |
| **Auth** | Login / Register / ForgotPassword / ResetPassword share one branded split layout: brand panel with the Phase 6 illustration on one side, form on the other. Real inline validation, password-strength meter, show/hide password, rate-limit feedback, clear error messaging that distinguishes wrong-credentials from server-unreachable, and a "first run — no admin exists yet" setup path. |
| **Customer portal** | Shop / MyOrders / Profile must feel like a storefront, not the admin table reskinned: product cards with imagery, category browse, cart with running total and credit headroom, order placement confirmation, and order tracking with a status timeline. Visually distinct from the staff app while using the same tokens. |

---

## Phase 6 — Graphics, icons, and print assets

```
Create the visual asset system. Everything must be inline SVG or self-hosted files —
no external image CDNs, no external icon fonts, no network dependency at runtime.

1. Brand mark. A logo for WholesaleERP: a wordmark plus a standalone glyph that reads at
   16px (favicon), 32px (sidebar collapsed), and 200px (auth page). Deliver as optimized
   SVG React components in src/components/brand, with light/dark variants, plus favicon.svg
   and apple-touch-icon.

2. Icon strategy. lucide-react stays as the base — do not replace it. But:
   - Define a canonical icon map in src/lib/icons.js: one exported name per DOMAIN CONCEPT
     (Product, Order, Bill, Payment, Customer, Supplier, StockIn, StockOut, Adjustment,
     Damaged, Expired, Overdue, LowStock, Invoice, Report, Barcode). Components import from
     this map, never lucide directly, so an icon can never mean two different things on two
     screens.
   - Standard sizes (14/16/20/24), stroke width, and the tinted-container treatment for
     icons used as visual anchors in StatTiles and empty states.
   - Design custom SVGs for the ~8 wholesale-specific concepts lucide covers badly
     (GST, HSN, credit limit, ageing, stock ledger, bill scan, wholesale carton, dispatch).
     Match lucide's grid, stroke width, and cap/join so they sit alongside it seamlessly.

3. Illustrations. A cohesive set of 12 SVG illustrations, single visual language, both
   themes, built from the token palette (not arbitrary colors), each under ~8KB:
   no products yet, no orders yet, no customers yet, no bills yet, no results found,
   all caught up, stock healthy, error/crash, 403 no access, 404, offline,
   and an auth/hero illustration. These go in the Phase 2 EmptyState slot.
   **These are what turn a blank pale table into a screen that looks designed.**

4. Product image fallback. Products often lack image_url. Build a deterministic generated
   placeholder (derive hue from category via the existing src/lib/categoryMeta.js and
   productVisual.js, render initials or a category glyph on a token-based gradient) so no
   product cell is ever an empty gray box.

5. Data-viz assets: the recharts theme wrapper (axes, grid, tooltip, legend, empty-chart
   state) implementing the Phase 1 chart palette, plus a Sparkline component for StatTiles
   and a CreditGauge for the customer screen.

6. Print / PDF. A print-quality A4 invoice and GST bill template: business profile header
   with logo and GSTIN, customer block, line items with HSN and GST breakdown by rate,
   totals with amount in words, payment terms, and a QR code (the qrcode/python-barcode
   deps are already in requirements.txt). Server-rendered so it's identical regardless of
   browser. Also: product label sheets with barcodes, and a print stylesheet so any table
   view prints cleanly.

7. Micro-interactions: number count-up on KPI mount, row insert/remove animation, success
   checkmark draw on save, drag feedback on the orders kanban. All respect
   prefers-reduced-motion.

Add every asset to the /_design preview page. Report total added bytes to the bundle —
if illustrations push the initial load meaningfully, lazy-load them.
```

---

## Phase 7 — Stability hardening and QA

```
Make the app trustworthy. No new features, no visual changes.

1. Frontend tests (Vitest + React Testing Library): every primitive, every form's validation
   and submit path, every list view's 5 states, role-based route guarding, and the auth
   token-refresh flow. Then Playwright E2E for the 6 critical journeys: login as each role,
   create product, place order end-to-end with stock decrement, record a partial bill
   payment, adjust stock with reason, run and export a report.
2. Accessibility pass: axe-core clean on every route in both themes. Keyboard-only walkthrough
   of every journey above. Screen-reader labels on all icon-only buttons, table headers,
   and form errors. Fix every violation; list anything you can't fix and why.
3. Performance: measure and report initial bundle size, largest contentful paint, and
   time-to-interactive on Dashboard and Products with the full seed dataset. Virtualize any
   list that renders more than 100 rows. Memoize expensive derived table data. Confirm no
   render loop with React Profiler.
4. Resilience: verify behavior when the API is down, slow (3s), returns 500, returns a
   malformed payload, or the token expires mid-session. Each case must show a recoverable
   UI, never a blank screen or an infinite spinner.
5. Data integrity: concurrent-order test that two simultaneous orders for the last unit of
   stock cannot both succeed. Verify every money calculation against hand-computed
   expected values including GST rounding.
6. CI: GitHub Actions running ruff + pytest (against a Postgres service container) +
   eslint + vitest + playwright + an alembic upgrade/downgrade round-trip on every push.
7. Ops: README rewritten as a real setup guide (prerequisites, env vars table, docker
   compose up, migrate, seed, run, test), plus docs/RUNBOOK.md for backup/restore,
   migration rollback, and log locations.

Deliver a written QA report: what you tested, what passed, what failed, what remains
unverified. Do not claim green on anything you did not actually run — paste the output.
```

---

## Phase 8 — Final design review

```
Act as a design critic reviewing WholesaleERP for shipping, not as its author.

Walk every screen in both themes at 1280px and 1920px with the full seed dataset. For each,
score 1-5 on: visual hierarchy, information density, contrast/legibility, consistency with
the design system, empty/loading/error quality, and task efficiency (clicks to complete the
primary task).

Then answer directly: does this still look pale or unfinished anywhere? Name the specific
screens and elements. Would a distributor's staff choose to work in this all day?

Produce docs/DESIGN_REVIEW.md with the scores, the specific defects as a prioritized
punch list with file:line, and the 10 fixes that would most raise the perceived quality.
Flag every remaining inconsistency with the Phase 1 tokens.
```

Then feed the punch list back:

```
Fix every P0 and P1 item in docs/DESIGN_REVIEW.md. Work one item per commit. After each,
state what you changed and how you verified it. Do not mark an item done without verifying.
```

---

## Guardrails to repeat in every session

Paste alongside the phase prompt whenever a session starts drifting:

```
- Show a plan before edits touching more than 3 files. Wait for my go-ahead.
- Tokens only — if you find yourself typing a hex value, a shadow, or a radius, stop and
  add or use a token instead.
- Don't add a dependency without telling me what existing dep can't do the job.
- Don't refactor beyond the phase scope. Note out-of-scope findings in docs/BACKLOG.md
  instead of fixing them.
- Never report something as working that you didn't run. If you couldn't verify it, say
  "unverified" and say why.
- End every session with: what changed, what's verified, what's left, and what to run next.
```

---

## Sequencing summary

| Phase | Output | Blocks |
|---|---|---|
| 0 Audit | `docs/AUDIT.md` | everything |
| 1 Design language | tokens in `index.css`, `docs/DESIGN_SYSTEM.md`, `/_design` | 2, 5, 6 |
| 2 Primitives | `src/components/ui/*` | 5 |
| 3a Schema + Postgres + Alembic | models, migrations, seed | 3b, 3c |
| 3b Data migration | `migrate_sqlite_to_postgres.py` | production cutover |
| 3c API hardening | typed endpoints, error envelope, pytest | 4, 5 |
| 4 Frontend data layer | react-query hooks, boundaries, forms | 5 |
| 5.0 Shell | layout, sidebar, topbar, command palette | 5.x |
| 5.x Screens | one screen per session | 8 |
| 6 Graphics | brand, icons, illustrations, invoice PDF | 5.x consumes these |
| 7 Stability | tests, a11y, perf, CI | ship |
| 8 Design review | `docs/DESIGN_REVIEW.md` + fixes | ship |

**Parallel-safe:** Phase 6 can run alongside Phase 5 once Phase 1 lands. Phase 3b can wait
until just before cutover. Everything else is sequential.

**If you only have time for three phases:** 1, 2, and 5.0 + Dashboard. Tokens + primitives +
shell + a purposeful dashboard is where nearly all of the "nobody wants to use it" feeling
actually lives.
```
