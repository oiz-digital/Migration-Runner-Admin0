---
name: Enterprise Tooling Setup
description: ESLint 9 flat config, Prettier, Husky, lint-staged, commitlint — how they're configured in this monorepo.
---

## ESLint
- Config: `eslint.config.mjs` at root (ESLint 9 flat config format, NOT `.eslintrc`)
- Package: `typescript-eslint` (unified v8 — replaces separate `@typescript-eslint/parser` + `@typescript-eslint/eslint-plugin`)
- React plugin: `eslint-plugin-react` v7 + `eslint-plugin-react-hooks` v5
- Import sorting: `eslint-plugin-simple-import-sort`
- Unused imports: `eslint-plugin-unused-imports`
- Benchmark/test files excluded from `no-console` via dedicated ignore config

## Prettier
- Config: `.prettierrc.json` at root
- Plugin: `prettier-plugin-tailwindcss` for Tailwind class ordering
- Ignores: `lib/api-client-react/src`, `lib/api-zod/src` (generated code), `pnpm-lock.yaml`

## Husky + lint-staged
- Hooks: `.husky/pre-commit` (runs lint-staged) + `.husky/commit-msg` (runs commitlint)
- lint-staged config: in root `package.json` under `"lint-staged"` key
- Commitlint: `commitlint.config.mjs` with `@commitlint/config-conventional`
- Note: Husky `prepare` script runs `husky` — git hooks need to be initialized with `pnpm exec husky` after fresh clone

## Scripts added to root package.json
- `pnpm run lint` — ESLint on all .ts/.tsx
- `pnpm run lint:fix` — ESLint with --fix
- `pnpm run format` — Prettier write
- `pnpm run format:check` — Prettier check (CI use)

**Why:** These were all missing; enforced zero-test, inconsistent formatting environment.
