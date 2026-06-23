---
name: Any-Type Fix Patterns
description: Patterns used to replace `any` in orders.ts and auth.ts without breaking functionality.
---

## codedError helper (both orders.ts and auth.ts)
```ts
interface CodedError extends Error { code: number }
function codedError(message: string, code: number): CodedError {
  return Object.assign(new Error(message), { code });
}
```
Replaces: `const e: any = new Error("..."); e.code = NNN; throw e;`
With: `throw codedError("...", NNN);`

## catch block narrowing
```ts
} catch (e: unknown) {
  if (e instanceof Error && "code" in e) {
    const coded = e as CodedError;
    res.status(coded.code).json({ error: coded.message });
    return;
  }
  throw e;
}
```

## Drizzle condition arrays
- `as any[]` → `as SQL<unknown>[]` (import `type { SQL } from "drizzle-orm"`)
- Works with `and(...spotConds)` spread

## Drizzle transaction type
```ts
type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
```
Replaces `tx: any` in functions that accept a Drizzle transaction.

## OrderLike / PairLike interfaces
- DB returns `side: string` (not a union), so `OrderLike.side = string` (not `"buy" | "sell"`)
- DB pair type does NOT have `quoteSymbol` — was only in `(pair as any).quoteSymbol` hacks

## Pre-existing typecheck errors (NOT caused by enterprise upgrade)
7 errors remain in api-server (devices.ts, mobile-home.ts, user-preferences.ts, user-profile.ts) — argument count mismatches and missing column — existed before this upgrade.

**Why:** These patterns were the most common `any` usage in server routes. Documenting for consistent future fixes.
