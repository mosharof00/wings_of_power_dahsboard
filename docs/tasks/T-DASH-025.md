# T-DASH-025 — Fix dev-tooling audit warnings + middleware → proxy

**Status:** done
**Depends on:** T-DASH-024
**Priority:** Phase 3 hygiene, before Phase 4 deployment

## Goal

1. `npm audit` reports 0 vulnerabilities, or only ones with no non-breaking fix, each recorded here.
2. The build no longer prints the Next 16 `middleware` deprecation warning.

## Scope

- Run `npm audit fix` without `--force`, so only semver-compatible updates within the existing `package.json` ranges are applied. The affected packages are dev tooling: `@typescript-eslint/*`, `typescript-eslint`, `minimatch`, `shadcn`, `ts-morph`, `@ts-morph/common`, `cross-spawn`.
- Rename `src/middleware.ts` → `src/proxy.ts` and its exported function from `middleware` to `proxy`. This is exactly the change the official codemod makes (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`, "Migration to Proxy").
- Behaviour stays the same: `/` redirects (307) to `/sign-in`, and the matcher stays `["/"]`. Proxy runs on the Node.js runtime by default in Next 16, and the file sets no `runtime` option.

## Out of scope

- Moving the `/` redirect into `next.config.ts` `redirects`. That would change the redirect status code; not needed.
- Major-version dependency bumps (`npm audit fix --force`).

## Allowed files

- `package.json` (only if `npm audit fix` changes a range), `package-lock.json`
- `src/middleware.ts` (deleted), `src/proxy.ts` (new)
- this task file

## Done when

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass; the build log has no middleware deprecation warning; `next start` returns a redirect to `/sign-in` for `/`; `npm audit` is clean or each remaining item is explained here. Status and Notes updated.

## Notes

- 2026-12-15: `npm audit fix` without `--force`. Only `package-lock.json` changed; `package.json` is byte-identical to before the fix. The audit went from 11 vulnerabilities (10 moderate, 1 critical) to **0**. Resolved versions now include:
  - `cross-spawn` 7.1.2
  - `shadcn` 4.24.1, within `^4.23.0`
  - `ts-morph` 28.0.0 and `@ts-morph/common` 0.29.1, through the shadcn CLI
  - `@typescript-eslint/*` 8.76.0
  - `minimatch` 11.0.13
- `git mv src/middleware.ts src/proxy.ts`, with `export function middleware` → `export function proxy`. Logic and matcher are unchanged. No other file referenced `middleware`.
- Validation: `npm run lint` ✅ · `npm run typecheck` ✅ · `npm test` ✅ 28 files / 257 tests · `npm run build` ✅. The build log now has **no warnings** and lists `ƒ Proxy (Middleware)`.
- Runtime check with `next start -p 3999`, stopped afterwards:
  - `GET /` → 307 → `/sign-in`
  - `GET /sign-in` → 200
  - `GET /admin/game-show` → 200, not touched by the proxy
