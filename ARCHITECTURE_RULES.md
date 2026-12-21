# Sito Notas Architecture Rules For Agents (CLAUDE/CODEX)

This file overrides the styling (5) and folder-structure (6 and 7) sections of
the workspace `../ARCHITECTURE_RULES.md` for Sito Notas. Every other workspace
rule still applies (Context + Provider, managers, routing, i18n).

## Scope

- React 19 + TypeScript (strict) under `src/`.
- Backend: sito-auth (accounts, tokens) + Sito Notes API (data).
- Styling: Tailwind CSS v4 + `@sito/ui` 0.10.x, tokens in `src/styles/global.css`.

---

## 1) Folder Structure (Required) — Feature-Sliced + Atomic Design

```txt
src/
  app/                       # Composition root
    App.tsx                  # Router + route table
    api/                     # AppApiClient: aggregates feature services
    layouts/                 # App shells that wire feature state (AuthLayout, ViewLayout)
    pages/                   # Feature-less pages (NotFound)
    providers/               # AppProviders: provider tree
    index.ts

  shared/                    # Domain-agnostic code only
    components/
      atoms/                 # Smallest UI units (FAB, Syncing)
      molecules/             # Small compositions (Field, InputControl, ThemeToggle)
      organisms/             # Larger self-contained blocks (ErrorHandler, SplashScreen)
      templates/             # Presentational page shells (AuthTemplate, AppShellTemplate)
    hooks/
    lib/                     # http (HttpClient, SessionManager), queryClient, storage helpers
    providers/               # ApiClientProvider, ThemeProvider
    config.ts
    routes.ts                # AppRoute + route helpers

  features/
    <feature>/               # auth, notes, settings
      pages/                 # Route-level screens of the feature
      components/
      providers/
      models/                # Typed domain entities (Note, Account)
      services/              # API access for the feature domain
      constants.ts
      index.ts               # Public feature API

  lang/                      # i18n resources
  styles/                    # global.css (Tailwind entry + tokens), animations/
  main.tsx
```

### Atomic levels

- **atoms**: one element or a thin wrapper over a `@sito/ui` primitive.
- **molecules**: a few atoms working together for one purpose.
- **organisms**: a complete UI block that may hold local state.
- **templates**: layout skeletons that receive content through props/children.
  A shell that reads feature state (account, cache) is not a template; it goes
  to `app/layouts/`.
- Pages are not an atomic level here: they live in `features/<feature>/pages/`
  (or `app/pages/` when they belong to no feature).
- Before creating a component, check whether `@sito/ui` already provides it.

### Dependency rules

- `app/` may import `shared/` and `features/`.
- `features/` may import `shared/` and other features **only through their
  `index.ts`**. Never import another feature's internals.
- `shared/` must never import `features/` or `app/`.
- Import other folders with the `@/` alias (`@/shared/...`, `@/features/notes`);
  use `./` only for siblings inside the same unit. Never use `../`.
- Exception: `app/App.tsx` lazy-loads `features/*/pages/*` directly so each
  page stays its own chunk.
- Promote code to `shared/` only when it is domain-agnostic or reused by more
  than one feature.

---

## 2) Unit-Level File Structure (Mandatory)

```txt
Something/
  Something.tsx|ts   # One component, hook, provider or service per file
  constants.ts
  utils.ts
  types.ts           # Props, context values and other type aliases
  index.ts           # Public exports (values and types)
```

- Move helpers to `utils.ts` and constants to `constants.ts`, as siblings of
  the unit they support.
- Put props, context values and other types in `types.ts`.
- Providers split context (`XContext.ts`), hook (`useX.ts`) and component.
- Closed sets are `as const` objects with a derived union type.
- Every unit folder exposes its API through `index.ts`; import through it.

---

## 3) API Access

- `shared/providers/ApiClientProvider` declares an empty `ApiClient`
  interface; `app/api/AppApiClient.ts` extends it by declaration merging, so
  `useAppApiClient()` is typed without `shared` depending on features.
- `shared/lib/http` holds the domain-agnostic HTTP layer: `HttpClient`
  (JSON fetch, Bearer token, `HttpError`, retry once after a 401) and
  `SessionManager` (token storage, proactive single-flight refresh).
- Each feature owns its service in `features/<feature>/services/`, built on an
  `HttpClient` it receives (never `fetch` directly).
- `app/api/AppApiClient` creates one `SessionManager`, one `HttpClient` per
  server and the feature services; `AppProviders` injects one instance into
  `shared/providers/ApiClientProvider`.
- Components read the client with `useAppApiClient()`; never instantiate
  services or HTTP clients from UI code.

---

## 4) Styling

- No inline Tailwind utility chains in `className`. Each component owns a
  sibling `styles.css` with semantic classes built with `@apply`, starting with
  `@reference "@/styles/global.css";`, and imports it (`import "./styles.css"`).
- Name classes after the component (`.sidebar`, `.sidebar-header`); express
  states as modifier classes (`.sidebar.open`, `.sidebar-item.active`), not
  ternaries over utility strings.
- `className` only lists those semantic classes, shared helpers
  (`.reveal-after-grow`, `.primary`) or props forwarded by the parent.
- Tokens stay in `src/styles/global.css`. The theme resets `--color-*`, so only
  palette colors exist as utilities (no `bg-black`); use plain CSS otherwise.

---

## 5) Routing

- All paths live in `shared/routes.ts` (`AppRoute`, `getNoteRoute(id)`).
- Do not hardcode route strings in `navigate`, `<Link to>` or `<Route path>`.

---

## 6) UI States (Mandatory)

Every view that loads or sends data designs five states: loading, empty, error, overflow, loaded. Build the shared pieces once in `@sito/ui` (delayed spinner, skeleton, empty state, error state) and reuse them; don't hand-roll them per app.

- Loading keeps the page shell (nav, title, search, labels); only the box holding the data shows loading. No full-screen spinner that hides the layout.
- Spinners wait ~500 ms before showing and stay at least ~200 ms once shown (no blink).
- Long operations (sync, import/export, backup, batch actions) say what they are doing and how far along (step text, "3 of 10").
- Skeletons copy the real content's size and columns (no layout shift); never skeleton static text.
- Refetch keeps the old data on screen (faded / `placeholderData`), never back to the skeleton.
- Cheap toggles (mark done, star, archive) are optimistic, with rollback plus a visible message on failure. Never optimistic for payments, transfers or deletes.
- Data starts as `undefined`/`null` (loading), not `[]` (server said zero). An error never falls back to `[]` and never shows the empty state.
- Empty states have three kinds:
  - first use: short headline, one sentence on what goes here, one button that does it;
  - no results: show the query and a "Clear" button;
  - all done: say so.
- Errors say what failed in plain words and whose fault it is, offer Retry, and after a failed retry show an error ID with a copy button. Only the broken box shows the error; partial failures say how many failed and leave a persistent marker (not only a toast).
- Submit buttons: spinner inside, stable width, ignore repeat clicks until the answer arrives.
- A failed save keeps everything typed; the error goes at the top and retry is one click.
- Validate on blur or submit, not while typing; clear the error the moment it is fixed.
- Errors are never color-only: icon + message, `aria-invalid` + `aria-describedby`.
- Imperfect data: missing icon → fallback icon; missing amount → "Not set"; totals sum only known values. Never render `undefined` or `NaN`.
- Numbers: exact under 1,000, compact above when space is tight (`Intl.NumberFormat`).
- Overflow: long unbroken text (URLs, file names) uses `overflow-wrap: anywhere` and clamps to 2 lines; ellipsis in flex rows needs `min-width: 0` on the shrinking child.
- Plurals: zero/one/many get their own strings (i18next `_zero`/`_one`/`_other`), never "1 results".
