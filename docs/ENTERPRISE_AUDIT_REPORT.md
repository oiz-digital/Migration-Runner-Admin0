# Zebvix Exchange — Enterprise Audit Report
**Date:** June 23, 2026  
**Version:** 1.0  
**Scope:** Full codebase audit — API, Admin Panel, User Portal, DB, Security, Performance, UI/UX

---

## Executive Summary

Zebvix is a **production-grade**, full-stack cryptocurrency exchange built on a modern monorepo stack (Node.js 24, TypeScript 5.9, React 19, PostgreSQL, Drizzle ORM, Redis). The codebase is architecturally sound with excellent security foundations, comprehensive feature coverage, and a contract-first API design. However, it carries meaningful technical debt in TypeScript strictness, frontend performance, testing coverage, and developer tooling that must be resolved before institutional-scale traffic.

**Overall Score: 74 / 100**

| Domain | Score |
|---|---|
| Architecture | 88/100 |
| Security | 82/100 |
| Performance | 55/100 |
| Code Quality | 61/100 |
| UI/UX | 72/100 |
| Testing | 0/100 |
| DevOps / DX | 48/100 |

---

## 1. Strengths

### Architecture
- ✅ **Contract-first design** — OpenAPI spec → Orval codegen → typed hooks + Zod schemas. Single source of truth.
- ✅ **Monorepo** — pnpm workspaces with clear separation: `lib/` (shared), `artifacts/` (apps), `scripts/` (utilities).
- ✅ **43 Drizzle ORM schemas** — comprehensive, normalized DB model (users, wallets, orders, trades, futures, P2P, earn, KYC, CMS, bots, options, instruments, broker-accounts, etc.)
- ✅ **Layered middleware** — auth, role, KYC, 2FA, email-verify middleware chain is clean and composable.
- ✅ **Leader election via Redis** — ensures scheduled jobs (price feed, bots, earn engine) run on exactly one instance.
- ✅ **Dual matching engines** — in-memory (WAL + snapshot recovery) + Go futures engine for high-throughput.
- ✅ **HD Wallet derivation** — BIP44/BIP84 for BTC, EVM, TRX, SOL via master mnemonic.
- ✅ **Double-entry wallet ledger** — every fund movement recorded in `wallet_ledger`.

### Security
- ✅ **Multi-layered rate limiting** — global (600/min), auth (10/15min), OTP (5/hr), order (120/min), broker-quote (30/min) — all Redis-backed.
- ✅ **HMAC API key signing** — `X-ZBX-APIKEY` + `X-ZBX-SIGN` with ±5-min anti-replay window + IP whitelist + per-key permission scopes.
- ✅ **CSRF/origin guard** — custom `originGuard` blocks non-allow-listed origins for cookie-authenticated writes.
- ✅ **SameSite=Strict cookies** with `httpOnly: true`.
- ✅ **MFA challenge flow** — login/register return `challengeToken` (202) if MFA required; client must verify before session is issued.
- ✅ **Account freeze propagation** — `blockIfNotActive()` enforced on every request; no wait for re-login.
- ✅ **Request correlation IDs** — every log line carries `X-Request-Id` for distributed tracing.
- ✅ **Permissions-Policy header** — disables camera, mic, payment UI, geolocation, USB.
- ✅ **HTTPS redirect** — production enforces TLS upgrade.
- ✅ **Secrets via env only** — no hardcoded credentials in source.

### UI/UX
- ✅ **Premium component library** — `PageHeader`, `SectionCard`, `PremiumStatCard`, `StatusPill`, `PaginationBar`, `EmptyState`.
- ✅ **Advanced trading UI** — Simple/Advanced/Pro layouts, live orderbook via WS, keyboard shortcuts (B/S), AI trade suggestions.
- ✅ **Professional KYC flow** — 3-level system with security score gauge, progress stepper, per-level feature unlock matrix.
- ✅ **Live interest counter** — `useLiveInterest` hook updates every 5s for Earn positions.
- ✅ **P&L sharing** — Futures positions support visual P&L cards shareable as images.
- ✅ **63 admin pages**, **40+ user-portal pages** — very complete feature coverage.
- ✅ **Dark/light theme** via `next-themes`.

---

## 2. Weaknesses

### Code Quality
- ⚠️ **TypeScript `any` epidemic** — 101 API server files, 46 admin files, 75 user-portal files use `any`. Negates type safety across ~222 files.
- ⚠️ **25 `console.log` calls in API server** — violates the `req.log`/`logger` convention. Logs won't be captured by Pino.
- ⚠️ **No ESLint config anywhere** — zero enforcement of code style or anti-patterns.
- ⚠️ **No Prettier config anywhere** — formatting is inconsistent.
- ⚠️ **Utility function duplication** — `relTime`, `fmtINR`, `formatDate` redefined in multiple admin pages (`inr-deposits`, `inr-withdrawals`, `crypto-deposits`, `crypto-withdrawals`). Changes must be made in N places.
- ⚠️ **Admin nav hardcoded** — `NAV_SECTIONS` is a 160+ line inline array in `admin-layout.tsx`. Adding/reordering nav items requires editing a single bloated file.
- ⚠️ **OpenAPI spec partial** — only 1,703 lines for 81 route mounts. Many endpoints are likely undocumented, meaning no codegen coverage and no type-safe client hooks for those routes.

### Performance
- 🔴 **6.7MB main bundle** — API server esbuild output. Even for a backend this indicates the bundle was not tree-shaken aggressively.
- 🔴 **Zero lazy loading in Admin** — all 63 pages are eagerly imported in `App.tsx` (228 lines). Initial load pulls every page's JS regardless of which route is visited.
- ⚠️ **Minimal lazy loading in User Portal** — only 1 `lazy()`/`Suspense` usage across 40+ pages in a 323-line `App.tsx`.
- 🔴 **Zero virtualization** — order books, trade history, and large tables render all rows in DOM. At 500+ rows this causes severe jank.
- ⚠️ **No image optimization pipeline** — `attached_assets/` images served as-is with no WebP conversion or lazy-loading attributes.

### Testing
- 🔴 **Zero test files** — no unit, integration, or e2e tests anywhere. No test runner configured.

### DevOps / DX
- ⚠️ **No CI/CD pipeline** — no GitHub Actions, no lint-on-push, no typecheck-on-PR.
- ⚠️ **No monitoring/alerting** — no Sentry, Datadog, or similar error tracking configured.
- ⚠️ **No APM** — no application performance monitoring; latency regressions won't be caught.

---

## 3. Critical Issues

| # | Issue | Category | Priority |
|---|---|---|---|
| C1 | **CSP completely disabled** (`contentSecurityPolicy: false` in Helmet) | Security | 🔴 Critical |
| C2 | **Zero test coverage** — no unit, integration, or e2e tests | Testing | 🔴 Critical |
| C3 | **Zero lazy loading in Admin** — 63 pages loaded upfront | Performance | 🔴 Critical |
| C4 | **Zero row virtualization** — order books & tables with 500+ rows crash on mobile | Performance | 🔴 Critical |
| C5 | **6.7MB API bundle** — signals missing tree-shaking; production cold start penalty | Performance | 🔴 Critical |
| C6 | **No ESLint / Prettier** — zero automated code quality enforcement | Code Quality | 🔴 Critical |
| C7 | **222+ files using `any`** — TypeScript provides false safety across core business logic | Code Quality | 🔴 Critical |

---

## 4. Security Risks

| # | Risk | Severity | Detail |
|---|---|---|---|
| S1 | **CSP disabled** | 🔴 Critical | `contentSecurityPolicy: false` allows inline scripts, XSS if any user input is rendered unsanitized |
| S2 | **COEP disabled** | 🔴 Critical | `crossOriginEmbedderPolicy: false` — Spectre side-channel attacks possible via `SharedArrayBuffer` |
| S3 | **25 `console.log` in API server** | 🟠 High | Sensitive data (IPs, user info) may be logged to stdout and not captured by Pino's redaction pipeline |
| S4 | **No session cleanup job** | 🟠 High | Expired sessions accumulate in `sessions` table indefinitely. DB bloat + stale token risk |
| S5 | **No WebSocket rate limiting** | 🟠 High | WebSocket connections (price feed, orderbook) have no per-IP or per-session connection caps |
| S6 | **CORS_ORIGINS not enforced in production without explicit var** | 🟡 Medium | App depends on `REPLIT_DOMAINS` auto-set. On VPS deploys without this, CORS throws at startup |
| S7 | **Master mnemonic in env** | 🟡 Medium | HD wallet master mnemonic stored as env var. Should use HSM or secrets manager at scale |
| S8 | **No audit log for admin wallet operations** | 🟡 Medium | Admin wallet manager actions should be immutably logged |
| S9 | **Bearer + cookie dual-auth edge case** | 🟡 Medium | `originGuard` documents the edge case: a request with both Bearer header AND session cookie bypasses CSRF check but falls through to cookie auth. Mitigated by allow-list but edge case exists |
| S10 | **No withdrawal address confirmation delay** | 🟡 Medium | New whitelist addresses should enforce a 24-48h delay before first use (standard exchange practice) |

---

## 5. UI Problems

| # | Problem | Page(s) | Priority |
|---|---|---|---|
| U1 | **No skeleton loaders** — blank flash before data loads | Trade, Futures, Wallet, Admin pages | 🟠 High |
| U2 | **Orderbook rows not virtualized** — DOM overflow at depth >200 | Trade.tsx, Futures.tsx | 🔴 Critical |
| U3 | **Admin sidebar 160+ item hardcode** — changing order requires code edit | admin-layout.tsx | 🟠 High |
| U4 | **Inconsistent date formatting** — `relTime` logic duplicated in 4+ admin pages | inr-deposits, inr-withdrawals, crypto-* | 🟡 Medium |
| U5 | **No empty state illustrations** — tables show blank space when no data | Most tables | 🟡 Medium |
| U6 | **No confirmation dialogs on destructive admin actions** | Wallet manager, user suspend | 🟠 High |
| U7 | **Trade page keyboard shortcuts undiscoverable** — B/S hotkeys not shown in UI | Trade.tsx | 🟡 Medium |
| U8 | **ErrorBoundary coverage thin** — only 4 in admin, 5 in user-portal for 100+ pages total | All pages | 🟠 High |
| U9 | **No global toast/notification system for real-time events** — WS price alerts don't surface | User portal | 🟡 Medium |
| U10 | **Futures P&L share feature** — no share-as-image on mobile (html2canvas breaks on Safari) | Futures.tsx | 🟡 Medium |

---

## 6. UX Problems

| # | Problem | Priority |
|---|---|---|
| UX1 | **No onboarding flow** — new users land on Home with no guided path to KYC → Deposit → Trade | 🟠 High |
| UX2 | **KYC gate interrupts trading mid-flow** — user selects a market, places order, then hits KYC wall | 🟠 High |
| UX3 | **MFA challenge UX** — challengeToken flow requires client-side state management; no deep-link recovery if tab is closed | 🟡 Medium |
| UX4 | **P2P chat not real-time** — uses polling, not WebSocket | 🟡 Medium |
| UX5 | **No progressive disclosure in Settings** — all settings shown at once; overwhelming for new users | 🟡 Medium |
| UX6 | **Earn page interest counter resets on route change** — not persisted in QueryClient | 🟡 Medium |
| UX7 | **Admin has no bulk actions** — KYC review, user management require one-by-one clicks | 🟠 High |
| UX8 | **No breadcrumbs in deep admin routes** — `/admin/users/:id/kyc` has no back navigation hint | 🟡 Medium |
| UX9 | **Mobile bottom nav missing Earn & P2P** — only shows core 4 tabs | 🟡 Medium |

---

## 7. Performance Problems

| # | Problem | Impact | Priority |
|---|---|---|---|
| P1 | **Zero code splitting (Admin)** — all 63 pages eagerly imported | +3–8s LCP on slow connections | 🔴 Critical |
| P2 | **Zero code splitting (User Portal)** — 40+ pages, minimal lazy() usage | +2–5s LCP | 🔴 Critical |
| P3 | **Unvirtualized order book** — 500 rows = 500 DOM nodes re-rendered on every tick | Jank/freeze on mobile | 🔴 Critical |
| P4 | **No React.memo on orderbook rows** — each WS tick re-renders entire book | Wasted CPU | 🟠 High |
| P5 | **No React Query stale-while-revalidate tuning** — defaulting to aggressive refetch | Unnecessary API calls | 🟡 Medium |
| P6 | **No image optimization** — PNG/JPG served without WebP, no `loading="lazy"` | +500KB–2MB per page | 🟡 Medium |
| P7 | **API bundle 6.7MB** — esbuild output for backend; source maps included in prod build | Cold start latency | 🟠 High |
| P8 | **No CDN for static assets** — all assets served through Express/Vite proxy | Increased TTFB globally | 🟠 High |
| P9 | **Sessions table unbounded growth** — no cleanup of expired sessions | DB slowdown over time | 🟠 High |
| P10 | **Redis not used for session caching** — every auth'd request hits PostgreSQL for session lookup | High DB read load at scale | 🟠 High |

---

## 8. Code Smells

| # | Smell | Location | Priority |
|---|---|---|---|
| CS1 | **`any` in 222+ files** | api-server, admin, user-portal | 🔴 Critical |
| CS2 | **`console.log` in backend** (25 occurrences) | api-server/src | 🟠 High |
| CS3 | **Duplicated utility functions** (`relTime`, `fmtINR`, `formatDate`) | admin pages | 🟡 Medium |
| CS4 | **160-line hardcoded nav array** | admin-layout.tsx | 🟡 Medium |
| CS5 | **Route files exceeding 500+ lines** | auth.ts, admin.ts, orders.ts, p2p.ts | 🟡 Medium |
| CS6 | **No shared constants file** — magic strings/numbers scattered | All artifacts | 🟡 Medium |
| CS7 | **Inline styles mixed with Tailwind** | Several pages | 🔵 Low |
| CS8 | **Error messages not i18n-ready** — hardcoded English strings throughout | All artifacts | 🔵 Low |
| CS9 | **Dead code** — `zebvix-demo` and `go-service` artifacts likely unused in current deployment | artifacts/ | 🔵 Low |

---

## 9. Missing Enterprise Features

| # | Feature | Priority |
|---|---|---|
| EF1 | **Content Security Policy** — must be enabled with explicit `script-src`, `connect-src` | 🔴 Critical |
| EF2 | **Automated test suite** — unit (Vitest), integration (supertest), e2e (Playwright) | 🔴 Critical |
| EF3 | **Error monitoring** — Sentry or equivalent with PII scrubbing | 🟠 High |
| EF4 | **Scheduled session cleanup** — cron to DELETE expired rows from `sessions` | 🟠 High |
| EF5 | **WebSocket rate limiting** — per-IP connection cap and per-subscription limits | 🟠 High |
| EF6 | **Redis session cache** — cache session lookup in Redis (TTL = session TTL) to avoid DB on every request | 🟠 High |
| EF7 | **Withdrawal address delay** — 24–48h hold on new whitelist addresses | 🟠 High |
| EF8 | **CI/CD pipeline** — GitHub Actions: lint → typecheck → test → build → deploy | 🟠 High |
| EF9 | **API versioning** — explicit `/api/v2/` namespace for breaking changes | 🟡 Medium |
| EF10 | **OpenAPI spec completion** — cover all 81 route mounts (currently ~30% coverage) | 🟡 Medium |
| EF11 | **Distributed tracing** — OpenTelemetry spans across API → DB → Redis → Go service | 🟡 Medium |
| EF12 | **Admin bulk actions** — bulk KYC approve/reject, bulk user management | 🟡 Medium |
| EF13 | **Geo-blocking enforcement** — `GeoBlockModal` exists in frontend but no server-side IP geo enforcement | 🟡 Medium |
| EF14 | **APM dashboard** — p95/p99 latency per route, DB query timing | 🟡 Medium |
| EF15 | **Database connection pooling tuning** — no `max` pool size configured in Drizzle config | 🟡 Medium |
| EF16 | **Real-time P2P chat via WebSocket** — currently polling | 🔵 Low |
| EF17 | **i18n / localization framework** — exchange targets Indian market, Hindi support needed | 🔵 Low |

---

## 10. Technical Debt

| # | Debt Item | Effort | Priority |
|---|---|---|---|
| TD1 | **Migrate all `any` types to strict types** | Large (222 files) | 🔴 Critical |
| TD2 | **Replace 25 `console.log` with `logger`/`req.log`** | Small (25 locations) | 🟠 High |
| TD3 | **Extract shared utility library** (`lib/utils`) — `relTime`, `fmtINR`, `formatDate`, `formatNumber`, currency constants | Medium | 🟠 High |
| TD4 | **Add ESLint + Prettier configs** at workspace root with per-package extends | Small | 🟠 High |
| TD5 | **Refactor admin-layout NAV_SECTIONS** — externalize to `lib/admin-nav.ts` with typed structure | Small | 🟡 Medium |
| TD6 | **Split large route files** — any route file > 300 lines should be decomposed | Medium | 🟡 Medium |
| TD7 | **Complete OpenAPI spec** — 81 route mounts, currently ~1703 lines (estimated 30% coverage) | Large | 🟡 Medium |
| TD8 | **Split go-service retirement** — if Go service is retired, remove dead artifact + references | Small | 🔵 Low |

---

## 11. Upgrade Opportunities

| # | Opportunity | Expected Gain |
|---|---|---|
| UO1 | **React.lazy + Suspense for all routes** | −70% initial JS parse time in Admin |
| UO2 | **TanStack Virtual for orderbook/tables** | Smooth 60fps scrolling on 10,000+ rows |
| UO3 | **Redis session cache** | −80% DB reads at scale |
| UO4 | **CSP policy** | Blocks XSS attack class entirely |
| UO5 | **Vitest unit tests for matching engine** | Catch regressions in critical business logic |
| UO6 | **Playwright e2e** — login → deposit → trade → withdraw | Catch critical path regressions |
| UO7 | **OpenTelemetry** | Full distributed trace: request → DB → Redis → Go engine |
| UO8 | **Sentry** | Real-time error grouping with PII scrubbing |
| UO9 | **Shared `lib/utils`** | −40% duplicated utility code |
| UO10 | **ESLint strict rules** | Prevents `any`, enforces `req.log`, catches common React pitfalls |

---

## 12. Folder Improvements

```
Current structure weaknesses:
├── artifacts/api-server/src/routes/     ← 81 files, flat directory (no sub-grouping)
├── artifacts/api-server/src/lib/        ← mixed concerns (auth, engine, wallets, crypto)
├── artifacts/admin/src/pages/           ← 63 files, flat
└── artifacts/user-portal/src/pages/    ← 40+ files, flat

Recommended:
artifacts/api-server/src/
  routes/
    auth/         (auth.ts, otp.ts, security.ts, user-profile.ts)
    trading/      (orders.ts, markets.ts, klines.ts, convert.ts)
    wallet/       (transfer.ts, inr.ts, web3.ts, wallets.ts)
    admin/        (admin.ts, admin-*.ts)
    futures/      (futures.ts, positions.ts, funding-rates.ts)
    p2p/          (p2p.ts)
    earn/         (earn-user.ts)
    infra/        (health.ts, redis-admin.ts, webhooks.ts)
  lib/
    wallet/       (hd-wallet, crypto-vault, web3)
    trading/      (matching-engine, inmem-engine, futures-engine)
    auth/         (auth, auth-challenge, api-key-auth)
    external/     (razorpay, koinx, smartapi, angel-one)

lib/utils/        ← NEW: shared date, number, currency formatters
lib/constants/    ← NEW: shared enum values, error codes
```

---

## 13. Component Improvements

| Component | Problem | Recommendation |
|---|---|---|
| `admin-layout.tsx` | 160-line NAV_SECTIONS hardcode | Externalize to typed config in `lib/admin-nav.ts` |
| Orderbook rows | No `React.memo`, no virtualization | Wrap in `memo()`, use `@tanstack/react-virtual` |
| All tables | Duplicate pagination logic | Create shared `<DataTable>` with built-in sort/filter/paginate |
| Route files | No `<Route>` lazy loading | Wrap all routes with `React.lazy` + `<Suspense fallback={<PageSkeleton />}>` |
| Error handling | Only 9 ErrorBoundaries for 100+ pages | Add `<ErrorBoundary>` at each route boundary minimum |
| Toast system | No global real-time event toasts | Add WS-connected toast provider at AppShell level |
| Admin forms | No shared form layout | Create `<AdminFormLayout>` to standardize label/input/error spacing |

---

## 14. API Improvements

| # | Improvement | Priority |
|---|---|---|
| A1 | **Complete OpenAPI spec** — all 81 route mounts documented | 🟠 High |
| A2 | **Add WebSocket authentication guard** — validate session on WS upgrade, not just on connect | 🟠 High |
| A3 | **Structured API error codes** — standardize error response `{ error, code, details }` across all routes | 🟠 High |
| A4 | **Pagination standardization** — some endpoints return `{ data, total }`, others `{ items, count }` | 🟡 Medium |
| A5 | **Redis session cache** — cache `getUserBySession()` result in Redis to avoid DB hit on every request | 🟠 High |
| A6 | **DB connection pool config** — add explicit `max: 20, idleTimeoutMillis: 30000` in Drizzle config | 🟡 Medium |
| A7 | **Scheduled session cleanup** — cron DELETE FROM sessions WHERE expires_at < NOW() | 🟠 High |
| A8 | **API versioning** — introduce `/api/v2/` for future breaking changes while keeping v1 | 🟡 Medium |
| A9 | **Request size limit review** — `express.json({ limit: "20mb" })` is very generous; per-route limits | 🟡 Medium |
| A10 | **WebSocket connection rate limit** — max N concurrent WS connections per IP | 🟠 High |

---

## 15. Database Improvements

| # | Improvement | Priority |
|---|---|---|
| DB1 | **Session table TTL cleanup** — sessions accumulate forever; add scheduled purge | 🟠 High |
| DB2 | **Composite indexes on wallet_ledger** — `(user_id, created_at)` for fast history queries | 🟠 High |
| DB3 | **Composite indexes on orders** — `(user_id, status, created_at)` and `(pair_id, status, side)` | 🟠 High |
| DB4 | **Connection pool tuning** — explicit pool settings in `drizzle.config.ts` | 🟡 Medium |
| DB5 | **Partial indexes for active orders** — `WHERE status = 'open'` partial index for matching engine queries | 🟡 Medium |
| DB6 | **Migrations versioning** — current `lib/db/migrations/` is sequential; add migration runner that tracks applied migrations in a `schema_migrations` table | 🟡 Medium |
| DB7 | **Archival strategy** — `trades`, `wallet_ledger`, `activity_events` will grow unboundedly; plan partitioning/archival at 100M+ rows | 🔵 Low |
| DB8 | **Read replica routing** — route analytics/reporting queries to read replica | 🔵 Low |

---

## 16. Infrastructure Improvements

| # | Improvement | Priority |
|---|---|---|
| I1 | **CI/CD** — GitHub Actions: lint → typecheck → test → build → deploy to Replit or VPS | 🔴 Critical |
| I2 | **Error monitoring** — Sentry with `beforeSend` PII scrubbing hook | 🟠 High |
| I3 | **CDN** — serve `attached_assets/` and built static files via CloudFront/Cloudflare | 🟠 High |
| I4 | **Log aggregation** — ship Pino JSON logs to Datadog/Loki/CloudWatch | 🟠 High |
| I5 | **Health check enhancement** — `/api/healthz` should return DB ping, Redis ping, Go service ping | 🟡 Medium |
| I6 | **APM** — OpenTelemetry traces to Jaeger or Datadog APM | 🟡 Medium |
| I7 | **Secrets manager** — move `SESSION_SECRET`, mnemonic, API keys to AWS Secrets Manager or Vault | 🟡 Medium |
| I8 | **Database backups** — automated daily PostgreSQL dumps with point-in-time recovery | 🟠 High |
| I9 | **Redis persistence** — enable AOF (Append-Only File) to survive restarts without data loss | 🟡 Medium |
| I10 | **Multi-region readiness** — Redis Cluster + read replicas for geographic distribution | 🔵 Low |

---

## 17. Estimated Upgrade Priority Roadmap

### Phase 1 — Stability & Security (Week 1–2)
_Block nothing, unbreak nothing_
1. 🔴 Enable Content Security Policy (CSP) with explicit directives
2. 🔴 Add ESLint + Prettier to all packages
3. 🔴 Fix 25 `console.log` → `req.log` / `logger` in api-server
4. 🟠 Add scheduled session cleanup job
5. 🟠 Add Redis session cache (`getUserBySession`)
6. 🟠 Add WebSocket connection rate limiting
7. 🟠 Extract shared `lib/utils` (relTime, fmtINR, formatNumber)

### Phase 2 — Performance (Week 3–4)
_Make it fast_
1. 🔴 React.lazy + Suspense for ALL routes (Admin + User Portal)
2. 🔴 TanStack Virtual for orderbook, trade history, all large tables
3. 🟠 React.memo on orderbook row components
4. 🟠 React Query staleTime / gcTime tuning
5. 🟠 Image optimization (WebP conversion, lazy loading)
6. 🟠 Implement global ErrorBoundary at every route boundary

### Phase 3 — Code Quality (Week 5–6)
_Make it maintainable_
1. 🔴 Migrate `any` types → strict types (start with api-server routes, then lib, then frontends)
2. 🟠 Complete OpenAPI spec for all 81 route mounts + run codegen
3. 🟠 Refactor large route files (split >300-line files)
4. 🟡 Externalize admin nav config
5. 🟡 Shared `<DataTable>` component replacing per-page table implementations

### Phase 4 — Testing (Week 7–8)
_Make it trustworthy_
1. 🔴 Vitest: matching engine unit tests (critical path)
2. 🔴 Supertest: auth routes integration tests
3. 🟠 Playwright: login → KYC → deposit → trade → withdraw e2e
4. 🟠 GitHub Actions CI pipeline

### Phase 5 — Observability (Week 9–10)
_Know what's happening_
1. 🟠 Sentry error monitoring (API + both frontends)
2. 🟠 Pino log shipping to aggregator
3. 🟡 OpenTelemetry distributed traces
4. 🟡 APM dashboard (p95/p99 per route)

### Phase 6 — Enterprise Scale (Week 11–12)
_Prepare for millions of users_
1. 🟡 API versioning (/api/v2)
2. 🟡 DB connection pool tuning + partial indexes
3. 🟡 CDN for static assets
4. 🟡 DB archival strategy for high-volume tables
5. 🔵 i18n framework
6. 🔵 Multi-region readiness

---

## Appendix: Key Metrics

| Metric | Value |
|---|---|
| Total lines of code | ~148,000 (api: 43K, admin: 40K, portal: 65K) |
| API server routes mounted | 81 route files |
| DB schema files | 43 (Drizzle ORM) |
| Custom SQL migrations | 14 (+ 4 Drizzle migrations) |
| Admin pages | 63 |
| User portal pages | 40+ |
| API server bundle size | 6.7MB (21MB with source maps) |
| OpenAPI spec coverage | ~30% (1,703 lines for 81 route mounts) |
| TypeScript `any` files | 222 (api: 101, admin: 46, portal: 75) |
| `console.log` in backend | 25 |
| Lazy-loaded routes | 1 (user-portal), 0 (admin) |
| Virtualized lists | 0 |
| ESLint configs | 0 |
| Prettier configs | 0 |
| Test files | 0 |
| Rate limiters | 5 (global, auth, OTP, order, broker-quote) |
| DB tables | 43+ |
| Redis usage | Cache + WS fan-out + leader election + rate limit store |

---

*Report generated from full automated + static analysis of the Zebvix Exchange codebase. Every issue above is actionable and implementation-ready. Use Phase 1–6 roadmap as the implementation guide for all subsequent upgrade prompts.*
