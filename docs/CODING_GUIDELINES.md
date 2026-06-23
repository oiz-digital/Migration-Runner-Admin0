# Zebvix Exchange — Coding Guidelines

## TypeScript Rules

### 1. No `any`

`any` disables type checking. Every `any` is a potential runtime crash. Use alternatives:

| Instead of | Use |
|---|---|
| `any` (catch) | `unknown` + narrow with `toError(e)` |
| `any[]` (array) | Typed array `Order[]`, `string[]`, etc. |
| `any` (object) | `Record<string, unknown>` or a named interface |
| `any` (function param) | Generic `<T>` or union type |
| `(x as any).y` | Type guard + narrowing |

### 2. Catch blocks

TypeScript sets catch variables to `unknown` (`useUnknownInCatchVariables: true`).

```ts
// ✅ Correct
} catch (e: unknown) {
  const err = toError(e);           // from @workspace/utils
  const code = getErrorStatusCode(e); // from @workspace/utils
  res.status(code).json({ ok: false, error: err.message });
}

// ❌ Wrong — removes type safety
} catch (e: any) {
  res.status(e.code ?? 500).json({ error: e.message });
}
```

### 3. Discriminated unions over `any`

```ts
// ✅
type Result<T> = { ok: true; data: T } | { ok: false; error: string };

function handle(r: Result<Order>) {
  if (r.ok) { /* r.data is Order */ }
  else { /* r.error is string */ }
}
```

### 4. Exhaustive switch

Use `assertNever` from `@workspace/utils` in switch default branches:

```ts
function getLabel(side: OrderSide): string {
  switch (side) {
    case "buy": return "Buy";
    case "sell": return "Sell";
    default: return assertNever(side, "OrderSide");
  }
}
```

---

## React Component Rules

### Component size

Max **300 lines** per component. If larger, split:
- Extract sub-components for distinct UI sections
- Extract custom hooks for logic
- Extract helper functions to `utils/`

### Hook rules

- Custom hook names must start with `use`
- Max **150 lines** per hook
- One concern per hook (data fetching, UI state, side effects — separate them)

### Component structure (order inside a component)

```tsx
// 1. Imports
// 2. Types / interfaces (local to this file)
// 3. Constants (local to this component)
// 4. The component function
//    a. Hooks (all hooks at the top, before any logic)
//    b. Derived state
//    c. Event handlers / callbacks
//    d. Effects (useEffect last before return)
//    e. Early returns (loading, error)
//    f. Main render return
// 5. Exported sub-components (if tightly coupled)
```

### Props

```ts
// ✅ Always type props as an interface
interface OrderCardProps {
  order: Order;
  onCancel: (orderId: number) => void;
  isLoading?: boolean;
}

// ❌ Don't use any or object
function OrderCard(props: any) { ... }
```

---

## Import Order

Enforced automatically by `eslint-plugin-simple-import-sort`. The canonical order is:

```ts
// 1. React
import { useState, useEffect } from "react";

// 2. Third-party
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

// 3. Workspace packages
import { fmtPrice, relTime } from "@workspace/utils";
import type { Order } from "@workspace/types";

// 4. Internal aliases (@/)
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

// 5. Relative imports
import { OrderCard } from "./OrderCard";
import type { LocalOrderState } from "./types";
```

---

## Naming Conventions

| Item | Convention | Example |
|---|---|---|
| React component | PascalCase | `OrderBook`, `KycReviewCard` |
| Custom hook | camelCase with `use` prefix | `useOrderBook`, `useKycStatus` |
| Utility function | camelCase | `fmtPrice`, `safeFloat` |
| Type / Interface | PascalCase | `TradingPair`, `ApiResponse<T>` |
| Enum-like object | SCREAMING_SNAKE_CASE | `ORDER_TYPES.LIMIT` |
| Route handler | camelCase (verb + noun) | `getOrders`, `cancelOrder` |
| DB table ref | camelCase + `Table` suffix | `ordersTable`, `usersTable` |
| Files (components) | PascalCase.tsx | `OrderBook.tsx` |
| Files (hooks) | camelCase.ts | `useOrderBook.ts` |
| Files (utils) | kebab-case.ts | `format-price.ts` or camelCase |
| Files (pages) | kebab-case.tsx | `order-history.tsx` |

---

## Logging Standards

### API server (Express)

```ts
// ✅ In route handlers — use req.log (pino child with request context)
router.get("/orders", requireAuth, async (req, res) => {
  req.log.info({ userId: req.session.userId }, "Fetching orders");
  // ...
  req.log.error({ err, userId }, "Failed to fetch orders");
});

// ✅ Outside request context — use singleton logger
import { logger } from "../lib/logger";
logger.info({ pairId }, "Price feed updated");
logger.warn({ jobName }, "Scheduled job took too long");
```

### Frontend

```ts
// ✅ Development-only debug
if (import.meta.env.DEV) {
  console.debug("[OrderBook]", snapshot);
}

// ❌ Never in production code
console.log("order placed", order);
```

---

## Error Handling Standards

### API server

```ts
// Use typed error classes — global handler formats them into JSON
import { NotFoundError, ValidationError, InsufficientBalanceError } from "@workspace/types";

// In route handlers:
const pair = await db.query.pairsTable.findFirst({ where: eq(pairsTable.id, pairId) });
if (!pair) throw new NotFoundError("Trading pair");

// Global error handler in app.ts converts AppError → { ok: false, error: string }
```

### Frontend

```ts
// Use try/catch with mutation error callbacks
const { mutate } = usePlaceOrder({
  onError: (err) => {
    toast({ title: "Order failed", description: err.message, variant: "destructive" });
  },
});
```

---

## Constants vs Magic Numbers

```ts
// ❌ Magic numbers — hard to understand and change
if (orders.length > 100) { ... }
setTimeout(refresh, 5000);

// ✅ Named constants from @workspace/constants
import { PAGINATION_DEFAULTS, TOAST_DURATION } from "@workspace/constants";
if (orders.length > PAGINATION_DEFAULTS.MAX_PAGE_SIZE) { ... }
setTimeout(refresh, TOAST_DURATION.DEFAULT);
```

---

## Validation

Always use Zod schemas for API input validation. Schemas are generated from the OpenAPI spec via Orval:

```ts
import { placeOrderBodySchema } from "@workspace/api-zod";

// In route handlers — validate early, fail fast
const parsed = placeOrderBodySchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ ok: false, error: parsed.error.flatten() });
}
const { pairId, side, type, qty } = parsed.data;
```

For frontend form validation, use `react-hook-form` with Zod resolver:

```ts
import { zodResolver } from "@hookform/resolvers/zod";
import { placeOrderBodySchema } from "@workspace/api-zod";

const form = useForm({ resolver: zodResolver(placeOrderBodySchema) });
```
