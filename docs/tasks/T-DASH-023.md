# T-DASH-023 — Admin game timers per age group

**Status:** done
**Depends on:** T-DASH-014, T-BE-041
**Priority:** Phase 3 (owner playtest feedback)

## Goal

On the admin Game Show page, an admin can see and edit the game timers for each age group (D71).

## Scope

- A **Game Timers** card on `/admin/game-show`, below Game Show Rules, styled like `EligibilityCards`. It shows a table: rows are Buzz, Answer, Steal, Defense (Q2), Final vote (Q4), Shootout; columns are 6–9, 10–13, Adults. Values in seconds. Each column has an **Edit** button.
- **Edit dialog** for one age group: six number inputs with the API ranges (zod, mirroring `TIMER_RANGES`), a "Reset to defaults" action that fills the D71 defaults, Save → `PATCH /api/admin/game/timer-config`, success toast, then refetch.
- Data from `GET /api/admin/game/timer-config` via TanStack Query, with skeleton and error states matching the eligibility card.
- Short helper copy: younger groups usually need more time; changes apply to matches that start after saving.

## Out of scope

- Any teacher view. Eligibility card changes.
- No design PNG covers this card (owner request, D71). Follow the eligibility card's look.

## Allowed files

- `src/features/admin/game-show/timer-model.ts` (new)
- `src/features/admin/game-show/timer-api.ts` (new)
- `src/features/admin/game-show/timer-config-card.tsx` (new)
- `src/features/admin/game-show/edit-timer-dialog.tsx` (new)
- `src/features/admin/game-show/timer-model.test.tsx` (new)
- `src/features/admin/game-show/game-show-list.tsx`
- `src/features/admin/themes/theme-form-dialog.tsx` (the T-BE-037 lint error, so the done-check can pass)
- this task file

## Done when

From `wings_of_power_dashboard/`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Status and Notes updated.

## Notes

- New: `timer-model.ts` (types, labels, ranges and defaults mirroring the backend, zod schema, `normalizeTimerItems`), `timer-api.ts` (GET/PATCH using the same `callApi` pattern as `api.ts`), `timer-config-card.tsx` (step × age-group table, one Edit button per group), `edit-timer-dialog.tsx` (react-hook-form + zod, six inputs with range hints, "Reset to recommended", toast plus refetch).
- `game-show-list.tsx`: `admin-game-timers` query; the card sits between Game Show Rules and Match History with the same skeleton and error states; the dialog opens per age group.
- `themes/theme-form-dialog.tsx`: fixed the `react-hooks/set-state-in-effect` error from T-BE-037. The form now resets during render when the dialog's open/theme key changes, instead of in `useEffect`. Behaviour is the same.
- Tests (`timer-model.test.tsx`): normalize fills groups and defaults; schema accepts defaults and rejects 2s, 301s and 7.5s; younger groups get more time; the card renders every step, group and edit button.
- Validation: `npm run lint` ✅ · `npm run typecheck` ✅ · `npm test` ✅ 28 files / 257 tests · `npm run build`: compiles and prerenders all 44 routes, then **stops with Next.js `SecurityFatalError`** (installed 16.4.3 has a known vulnerability, as in T-BE-037). Needs a Next.js upgrade task.
- 2026-12-15: build gate cleared by T-DASH-024 (Next 16.4.6); `npm run build` ✅.
