# sito-notas

Notes PWA. Backend: sito-auth (accounts/tokens) + Sito Notes API (data).

## Hard rules (always)

- Local `ARCHITECTURE_RULES.md` overrides workspace folder structure.
- Context+Provider (no prop-drilling), business logic out of presentational components, managers exposed via providers, typed domain models, validate external data.
- One component/hook per file; helpers/constants/types in sibling `utils.ts`/`constants.ts`/`types.ts`; `index.ts` public exports.
- Routes centralized (`shared/routes.ts`, `as const`), never hardcoded; user-facing strings via i18n.
- Exceptions to rules must be documented in the PR.

## On-demand docs

- `ARCHITECTURE_RULES.md`: MUST read before any code change that adds/moves files, features, providers or routes.
- `AGENTS.md`: also points to `../AGENTS.md` and `../ARCHITECTURE_RULES.md`; read both before structural changes.

## Stack

- React 19.2, TypeScript 7, Vite 8 (+ vite-plugin-pwa), React Router 6, TanStack Query 5, react-hook-form 7
- Tailwind CSS 4 + `@sito/ui` 0.11; TipTap 3 editor; i18next 23
- oxlint (type-aware), Prettier 3, Vitest 4 + Testing Library (jsdom), husky
- pnpm 10, Node ^22.13; deploy: Firebase Hosting

## Commands

- Dev: `pnpm dev`; build: `pnpm build 2>&1 | tail -40` (`tsc -b && vite build`); typecheck: `pnpm typecheck`
- Lint: `pnpm lint 2>&1 | tail -40`; fix: `pnpm lint:fix`; format: `pnpm format` / `pnpm format:check`
- Test all: `pnpm test --reporter=dot`; single: `pnpm vitest run --reporter=dot path/to/file.test.tsx`; coverage: `pnpm test:coverage`
- Deploy: `pnpm deploy` (firebase hosting)

## Structure

- `src/app` composition root: `App.tsx`, router, `api/AppApiClient`
- `src/features/{auth,notes,privacy,settings,tabs}` feature slices
- `src/shared` components (atomic), hooks, providers, `lib/http`, `config.ts`, `routes.ts`
- `src/lang` i18n; `src/styles/global.css` tokens; `src/test` test setup; `public` static/PWA assets

## Conventions

- Feature-sliced + atomic design; one component/hook/provider/service per file (see rules).
- API: `shared/providers/ApiClientProvider` + declaration merging in `app/api/AppApiClient`; HTTP via `shared/lib/http`.
- Styling: no inline Tailwind chains; sibling `styles.css` per component with `@apply`, `@reference "@/styles/global.css";`, state via modifier classes.
- Reuse `@sito/ui` and `@sito/feature-usage` (feature-usage: count every user-facing action).
- Env in `.env*` (do not read/commit secrets).

## Don't read

- `node_modules`, `dist`, `coverage`, `.firebase`, `pnpm-lock.yaml`, `public` binaries
