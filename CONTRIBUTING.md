# Contributing to Zebvix Exchange

## Prerequisites

- Node.js 24+
- pnpm 10+
- PostgreSQL (auto-provided by Replit)
- Redis (auto-started by API server in dev)

## Getting started

```bash
# Install dependencies
pnpm install

# Push DB schema
pnpm --filter @workspace/db run push

# Seed development data
bash deploy/seed.sh

# Start the API server (workflow: artifacts/api-server: API Server)
# Start the Admin panel (workflow: artifacts/admin: web)
# Start the User Portal (workflow: artifacts/user-portal: web)
```

---

## Development standards

### TypeScript

- **Zero `any`** — use `unknown`, generics, interfaces, or type guards.
- **No `@ts-ignore`** — if you must suppress, use `@ts-expect-error` with a comment.
- **Catch blocks**: catch variables are `unknown`. Narrow with `toError(e)` from `@workspace/utils`.
- Prefer `interface` over `type` for object shapes; use `type` for unions, intersections, aliases.

```ts
// ✅ Good
try {
  await doSomething();
} catch (e: unknown) {
  const err = toError(e);
  logger.error({ err }, "Operation failed");
}

// ❌ Bad
try {
  await doSomething();
} catch (e: any) {
  console.log(e.message);
}
```

### Imports

Imports are automatically sorted by ESLint (`simple-import-sort`). Order:

1. React / React DOM
2. Third-party packages
3. `@workspace/*` packages
4. Internal aliases (`@/`)
5. Relative imports
6. Style imports

### Logging (API server)

Never use `console.log` in server code. Use the logger:

```ts
// In route handlers:
req.log.info({ userId }, "Order placed");
req.log.error({ err }, "Failed to match order");

// Outside request context:
import { logger } from "../lib/logger";
logger.warn({ pairId }, "Pair not found in cache");
```

### Error handling

Use typed error classes from `@workspace/types`:

```ts
import { AppError, NotFoundError, ValidationError } from "@workspace/types";

// Throw typed errors in route handlers
if (!pair) throw new NotFoundError("Trading pair");
if (!isValid) throw new ValidationError("Invalid order size");

// Global error handler catches these and formats JSON responses
```

### Shared utilities

Before writing a new utility function, check:

- **`@workspace/utils`** — formatting (fmtINR, fmtPrice, fmtQty, relTime, fmtDate), number helpers (safeFloat, roundTo), string utils (truncate, slugify), type guards (toError, assertDefined, assertNever)
- **`@workspace/types`** — shared interfaces (Order, Trade, Wallet, User, KYC, Pagination, ApiResponse)
- **`@workspace/constants`** — ORDER_SIDES, ORDER_TYPES, WALLET_TYPES, KYC_LEVELS, ADMIN_ROUTES, USER_ROUTES

---

## Commit convention

We use [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `revert`, `ci`, `build`, `security`

**Scopes:** `api`, `admin`, `user-portal`, `db`, `auth`, `wallet`, `trading`, `futures`, `p2p`, `earn`, `kyc`, `cms`, `types`, `utils`, `constants`, `config`, `deps`, `infra`

```bash
# Examples
feat(trading): add stop-limit order type
fix(auth): resolve 2FA challenge token expiry bug
refactor(kyc): extract document upload hook
chore(deps): upgrade drizzle-orm to v0.39
```

Commits are validated by `commitlint` on the `commit-msg` git hook.

---

## Pre-commit hooks

On every `git commit`, the following runs automatically:

- **ESLint** auto-fix on staged `.ts`/`.tsx` files
- **Prettier** format on staged files

If ESLint fails (errors, not warnings), the commit is blocked.

---

## Code quality scripts

```bash
# Run ESLint on entire codebase
pnpm run lint

# Auto-fix ESLint issues
pnpm run lint:fix

# Format all files with Prettier
pnpm run format

# Check formatting without changing files (CI)
pnpm run format:check

# Full TypeScript typecheck (libs + artifacts)
pnpm run typecheck
```

---

## Adding new features

### New API endpoint

1. Add to OpenAPI spec: `lib/api-spec/openapi.yaml`
2. Run codegen: `pnpm --filter @workspace/api-spec run codegen`
3. Add route handler: `artifacts/api-server/src/routes/<feature>.ts`
4. Register in `artifacts/api-server/src/app.ts`
5. Use the generated Zod schemas for input validation
6. Use the generated React Query hooks in the frontend

### New database table

1. Add schema: `lib/db/src/schema/<table>.ts`
2. Export from `lib/db/src/schema/index.ts`
3. Run migration: `pnpm --filter @workspace/db run push`

### New shared type

Add to `lib/types/src/<category>.ts` and export from `lib/types/src/index.ts`.

### New shared utility

Add to `lib/utils/src/<category>.ts` and export from `lib/utils/src/index.ts`.

### New constant

Add to `lib/constants/src/<category>.ts` and export from `lib/constants/src/index.ts`.

---

## File size limits

| Artifact | Limit | Action |
|---|---|---|
| React component | 300 lines | Split into sub-components |
| Custom hook | 150 lines | Split or extract utils |
| Utility function file | 200 lines | Split by domain |
| Route handler | 250 lines | Extract service functions |

---

## Folder structure per feature

```
artifacts/admin/src/
├── pages/
│   └── <feature>/
│       ├── index.tsx           # Page component (thin)
│       ├── components/         # Feature-specific components
│       ├── hooks/              # Feature-specific hooks
│       └── types.ts            # Feature-local types
├── components/                 # Shared components
│   └── ui/                     # shadcn/ui primitives
├── hooks/                      # Shared hooks
├── lib/                        # Shared logic (auth, api client, etc.)
└── App.tsx                     # Root
```
