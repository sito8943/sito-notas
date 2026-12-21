# Code health plan — Sito Notes (web)

Date: 2026-12-21

Status: **done** (0.24.0). Steps 1-4 and 6 done; step 5 (shared `useDebounce` / SW-update dialog) skipped: `@sito/ui` 0.17.0 and `@sito/app-core` 0.1.0-alpha.3 export neither. jscpd (non-blocking in CI, `--min-lines 10`, tests excluded): 12 clones, 0.80% duplicated lines.

Summary: Notes has the best setup of the audited apps: oxlint with `--max-warnings 0`, format/lint/typecheck/test/build in CI (current action majors), pinned pnpm/Node, complete `.env.example`, 42 test files, 0 TODOs in `src`. Remaining gaps are user-invisible errors (console only), an own `useDebounce`, and no TODO/dup guard. Two files carry uncommitted foreign changes: not touched. Related plans: `plans/ui-states.md`, `PLAN-style-lib-alignment.md`.

## Top gaps

1. Errors only reach the console: `ShareCopyLinkButton.tsx:40` (copy fails, no toast), `useNoteEditor.ts:114` (`flush` failure `.catch(console.error)`: unsaved note with no UI state), `TabsProvider.tsx:59`, `CacheProvider/utils.ts:37` (returns `undefined`, looks like "no cache").
2. `?? []` hides loading as empty (`CategoryTabs.tsx:36,59`, `Notes.tsx:81`, `useNoteShares.ts:50`; 10 sites) — overlaps `ui-states.md`.
3. Own `useDebounce` (`src/shared/hooks/useDebounce/useDebounce.ts:3`); wallet uses the `use-debounce` package: two implementations across apps, no shared one in `@sito/ui`.
4. `PwaUpdateDialog` is a fourth copy of the SW-update dialog that habbit-tracker, wallet and period-calendar share (see habbit-tracker plan, step 5).
5. No TODO-needs-ticket rule and no jscpd step; `no-empty` is not set explicitly (oxlint `suspicious` is `error`; whether it includes `no-empty` was not verified).
6. `@sito/ui` is pinned at 0.15.0 and `@sito/app-core` at 0.1.0-alpha.2 while the lib is at 0.17.0 / alpha.3.

## Checklist

| #   | Check                     | Status  | Evidence                                                                                                                                                                                                          | Fix                                                                |
| --- | ------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 1   | TODO/FIXME without ticket | OK      | 0 in `src`; 7 hits are only in generated, git-ignored `dev-dist/workbox-*.js`                                                                                                                                     | Add rule to keep 0                                                 |
| 2   | Wrong abstraction         | OK      | no 2+ boolean params or `true, false` call sites; `variant: "submit"` only as a prop value; large boolean types are config items (`AppSidebarItemConfig`)                                                         | none                                                               |
| 3   | Duplicated helpers        | Partial | `useDebounce` own (see gap 3); jscpd: 6 clones, 0.59%; `PwaUpdateDialog` copy                                                                                                                                     | Use a shared debounce/SW-update when one exists                    |
| 4   | Silent fake success       | Partial | see gap 1; 27 `console.error/warn` in non-test code; no mock/dummy data outside tests; `.catch(console.error)` at `useNoteEditor.ts:114`                                                                          | Show toast / error state where the user's action failed            |
| 5   | Lint guard                | Partial | `.oxlintrc.json` `correctness`+`suspicious` = error, `maxWarnings: 0`, `no-console` configured; no TODO rule; no jscpd                                                                                            | Add `no-warning-comments`; optional jscpd CI step                  |
| 6   | One-command setup         | OK      | README commands (`pnpm install/dev/build/lint/test/typecheck/format:check`) all in `package.json`; `.env.example` covers `VITE_AUTH_URL/API_URL/SHARE_URL/USAGE_*`; `engines`, `packageManager`, `.nvmrc` 22.18.0 | none                                                               |
| 7   | CI                        | OK      | `ci.yml`: frozen install, format:check, lint, typecheck, test, vite build; `checkout@v7`, `setup-node@v6`, `pnpm/action-setup@v6`                                                                                 | none                                                               |
| 8   | Agent docs                | Partial | `CLAUDE.md` 45 lines, `AGENTS.md` 7; commands and structure present; no "search before writing a helper"                                                                                                          | Add the line and where shared code lives (`src/shared`, `@sito/*`) |

## Steps

1. **S** — Surface failures: toast on copy-link failure; error/unsaved state on flush failure. Files: `ShareCopyLinkButton.tsx`, `useNoteEditor.ts` (+ tests).
2. **S** — `CacheProvider/utils.ts:37` and `TabsProvider.tsx:59`: decide log-only vs visible; document in code if log-only is intended.
3. **S** — Add `no-warning-comments` (ticket pattern) to `.oxlintrc.json`; add the agent-doc line to `CLAUDE.md`.
4. **S** — Bump `@sito/ui` / `@sito/app-core` to current (separate PR, run the test suite).
5. **M** — Replace `useDebounce` and `PwaUpdateDialog` with shared versions once they exist in `@sito/ui`/`@sito/app-core`.
6. **S** — Optional non-blocking `jscpd` step in `ci.yml`.
