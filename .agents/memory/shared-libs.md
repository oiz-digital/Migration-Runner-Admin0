---
name: Shared Libraries (utils, types, constants)
description: Three new composite TS libs created for shared code. Structure, exports, and root tsconfig registration.
---

## Created libs
- `lib/utils` (`@workspace/utils`) — fmtINR, fmtPrice, fmtQty, fmtPct, fmtCompact, relTime, fmtDate, fmtDateTime, safeFloat, clamp, roundTo, truncate, slugify, toError, assertNever, assertDefined
- `lib/types` (`@workspace/types`) — ApiResponse<T>, PaginatedResult<T>, UserPublic, UserSession, TradingPair, Order, Trade, Wallet, KycDocument, AppError, ValidationError, NotFoundError (typed error classes)
- `lib/constants` (`@workspace/constants`) — ORDER_SIDES, ORDER_TYPES, ORDER_STATUSES, WALLET_TYPES, TX_TYPES, KYC_LEVELS, ADMIN_ROUTES, USER_ROUTES, API_PATHS, PAGINATION_DEFAULTS, STORAGE_KEYS, CHART_COLORS

## Root tsconfig.json
Added to `references`: `./lib/utils`, `./lib/types`, `./lib/constants`

## Pattern
Each lib: `package.json` (with `"workspace"` export condition → `src/index.ts`), `tsconfig.json` (composite + emitDeclarationOnly), `src/index.ts` (re-exports all sub-modules).

**Why:** Codebase had 200+ duplicate formatting utils and no shared type interfaces. Centralizing prevents divergence.
