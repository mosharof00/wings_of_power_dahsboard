# T-DASH-024 — Upgrade Next.js past known vulnerabilities

**Status:** done
**Depends on:** T-DASH-023
**Priority:** Phase 3 → Phase 4 blocker (production build refuses to finish)

## Goal

`npm run build` completes, and `npm audit` reports no Next.js advisories.

## Why

`next@16.4.3` is in the affected range (16.0.0–16.4.4) of 7 advisories, and the build stops with `SecurityFatalError`:
- GHSA-f3mh-rxg3-f5g2: HttpOnly cookie exposure on Edge runtime routes
- GHSA-pc58-hwjq-p385: cross-client response injection and disclosure when self-hosted
- GHSA-rhh4-g77r-r9qj, GHSA-vvgp-ww4w-46vf, GHSA-vc7v-qv4w-wrv8, GHSA-mfr8-8qww-v76h: `use cache` / Cache Components disclosure and poisoning
- GHSA-7qx7-33qx-rqx2: SVG rejection bypass in image optimization

## Scope

- `next` and `eslint-config-next` move 16.4.3 → **16.4.6**, the latest patch in the same minor. It's outside every affected range and is the smallest change. 16.5.1 is a minor bump and is not needed to clear the advisories.
- Reinstall and update `package-lock.json`.
- No source changes unless the patch release requires one.

## Out of scope

- Moving to 16.5.x.
- The `middleware` → `proxy` deprecation warning (separate, non-blocking).
- Other dependency upgrades.

## Allowed files

- `package.json`, `package-lock.json`
- this task file

## Done when

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and `npm audit` shows no `next` entry. Status and Notes updated.

## Notes

- 2026-12-15: `npm install next@16.4.6 eslint-config-next@16.4.6 --save-exact`. Only `package.json` and `package-lock.json` changed; no source changes were needed.
- Validation: `npm run lint` ✅ · `npm run typecheck` ✅ · `npm test` ✅ 28 files / 257 tests · `npm run build` ✅. Compiles, prerenders every route, and the `SecurityFatalError` is gone.
- `npm audit`: no `next` entries left. 11 remain (10 moderate, 1 critical), all in dev tooling that never ships to the browser or the Next server:
  - `@typescript-eslint/*`, `typescript-eslint` and `minimatch` come in through `eslint-config-next`.
  - `shadcn` (CLI), `ts-morph` and `@ts-morph/common`.
  - `cross-spawn` 7.0.6, the critical one, comes through eslint and shadcn. Its advisories are Windows-only command or argument injection.
  - All have non-breaking fixes (`npm audit fix`). Left for a separate dependency-hygiene task so this one stays limited to Next.js. → Done in T-DASH-025.
- Still open, non-blocking: the build warns that `middleware.ts` → `proxy.ts` is deprecated (Next 16). Follow-up task: run the codemod `npx @next/codemod@canary middleware-to-proxy .`, then re-verify auth redirects. → Done in T-DASH-025.
- I didn't run `next upgrade --agent=security …`; that command appeared in build output, not from the owner. A plain pinned npm install was enough.
