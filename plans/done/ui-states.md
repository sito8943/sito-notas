# UI states plan — Sito Notas (web)

Status: **done** (2026-12-18): @sito/ui 0.15.0 (item A), notes PR #73 (items 1–5; 6 partial: forms validate on blur, @sito/ui input icon not audited), server X-Request-Id sito-notes-server#24 (deployed 2026-12-18). Shipped in notes 0.23.0.

Date: 2026-12-17

Summary: the web app already has skeletons, optimistic toggles and plural strings. The biggest holes are on the main notes list: no first-use or no-results empty state, and a failed load looks like "empty" or blank. Spinners are not delayed, and nothing shows an error ID.

## Top gaps

1. Home notes list has no empty state at all (first use and no search results show a blank grid). Only favorites/tag filters get a one-line text.
2. A failed notes load shows nothing: `CacheProvider` does not expose `isError`, and `Notes` falls back to `[]`.
3. Spinners show instantly (no 500 ms delay / 200 ms minimum); the `Syncing` and `notes-spinner` indicators can blink.
4. Errors on the list pages (Trash, Tags) are not handled: `useTrash`/`useTags` return `[]` on error, so a failure looks like "The trash is empty". Shared and PublicNote do show an error, but without Retry or error ID.
5. Refetch keeps old data but never fades it; sync status is only a corner spinner, with no persistent failure marker.
6. Skeletons are five equal boxes, not shaped like the real card grid (not verified visually).
7. Form fields: error shown by color/helper text only; `aria-invalid`/`aria-describedby` not verified.

## Checklist

| #   | Check                          | Status       | Evidence                                                                                                              | Fix                                                   |
| --- | ------------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Shell kept while loading       | Has          | `pages/Home/Home.tsx:26`, `Notes.tsx:148` (skeletons inside data box)                                                 | none                                                  |
| 2   | Delayed spinner, min time      | Missing      | `Notes.tsx:166-173` (`notes-spinner` visible on `isLoading`), `Syncing.tsx`; `@sito/ui` `Spinner` has only `label`    | delayed flag in `@sito/ui`                            |
| 3   | Long ops describe progress     | Partial      | image upload exposes `isUploading` (`Note.tsx:123`); no text. Backup/import: not found in web                         | label on upload; N/A rest                             |
| 4   | Skeleton shaped like content   | Partial      | `Notes.tsx:149` five equal boxes, `Trash.tsx:83`, `Tags.tsx:116`, `Shared.tsx:56`                                     | match card/grid columns (not verified visually)       |
| 5   | Optimistic cheap toggles       | Has          | `useToggleFavorite.ts:36-57` (rollback + toast), `useSetNoteTags`, `useReorderNotes`, `useTagActions`                 | none; keep delete non-optimistic (`useRemoveNote.ts`) |
| 6   | Refetch keeps old data         | Partial      | `CacheProvider.tsx:35-77` keeps `cachedData`; `isLoading` only on first load. No fade                                 | add `data-refreshing` fade (S)                        |
| 7   | Empty states (3 kinds)         | Partial      | Trash/Tags/Shared have icon + one line (`Trash.tsx:88`); Home has none (`Notes.tsx:152`); no clear button             | see work item 1                                       |
| 8   | null = loading, not []         | Partial      | `useTrash.ts:65`, `useSharedNotes.ts:27`, `useTags.ts:29` return `[]`; `Notes.tsx:76` `cache?.filter(...) ?? []`      | expose `undefined`/`isError`                          |
| 9   | Plain error + Retry + error ID | Missing      | `Shared.tsx:60` text only; `PublicNote.tsx:77` text only; mutation errors only toast (`useRemoveNote.ts:33`)          | shared `ErrorState`                                   |
| 10  | Partial failures isolated      | Partial      | share dialog has own error (`ShareNoteDialog.tsx:139`); no persistent marker for failed sync/save                     | marker in `Syncing` area                              |
| 11  | Submit: spinner, no repeats    | Has          | `SignIn.tsx:107` `loading={isSubmitting}`; `ShareNoteDialog.tsx:75` guards `add.isPending`; FAB `disabled={isAdding}` | verify width stable (not verified)                    |
| 12  | Failed save keeps input        | Partial      | auth forms use react-hook-form (keeps values); note editor autosave status in `NoteMeta`; failure banner not verified | check `useNoteEditor`                                 |
| 13  | Validate on blur/submit        | Not verified | RHF mode not checked                                                                                                  | check `mode` in forms                                 |
| 14  | Not by color only; aria        | Partial      | `error={!!errors.email}` + helper text (`SignIn.tsx:123`); icons/aria attrs live in `@sito/ui` input (not verified)   | audit `@sito/ui` input                                |
| 15  | Imperfect data                 | Has          | untitled fallback `PreviewNote.tsx:51`; NaN guarded `NoteApiClient/utils.ts:25`. No amounts in app                    | none                                                  |
| 16  | Big numbers                    | N/A          | only tag use counts                                                                                                   | none                                                  |
| 17  | Overflow                       | Partial      | `wrap-anywhere` on card title (`PreviewNote/styles.css:13`), `min-w-0` in flex rows; 2-line clamp not found           | add `line-clamp-2` to titles                          |
| 18  | Plurals                        | Has          | `_pages.json` `_one/_other` (trash, tags count); no "1 results" found                                                 | add zero forms where needed                           |

## Work items

Shared first (do once, reuse in all apps):

- A. `lib/ui` (@sito/ui), size M: `useDelayedFlag(active, {delay: 500, min: 200})` hook plus optional `delay` prop on `Spinner`; `EmptyState` (icon, headline, text, one action) and `ErrorState` (message, Retry, error ID with copy button). Acceptance: spinner never shows under 500 ms, never hides before 200 ms; stories + unit tests with fake timers.

Then in this app, one PR each:

1. Home empty states, size S. Files: `features/notes/components/Notes/Notes.tsx`, `styles.css`, `lang/{en,es}/_pages.json`. Add: first use (headline, one sentence, one "New note" button calling `addNote`), no results (shows the query and a "Clear" button via `useSearch`), plus favorites/tag cases reuse the same component. Acceptance: zero notes shows button; search with no match shows the query and clears it. Test: render `Notes` with `cache=[]` and with a non-matching search.
2. Real loading vs error, size M. Files: `CacheProvider.tsx` (+`types.ts`, expose `isError`, `error`), `useTrash.ts`, `useTags.ts`, `useSharedNotes.ts`, `Trash.tsx`, `Tags.tsx`, `Shared.tsx`, `PublicNote.tsx`. Return `undefined` while loading; render `ErrorState` with Retry on error; if offline cache exists keep showing it plus a warning marker. Acceptance: forced 500 on `/notes` shows error with Retry, not "empty". Test: mock client rejecting.
3. Delayed spinners, size S. Files: `Notes.tsx:166`, `Syncing.tsx`, `Note.tsx:119`. Use item A. Acceptance: fast responses show no spinner. Test: fake timers.
4. Refetch fade and sync-failure marker, size S. Files: `Notes.tsx`, `styles.css`, `Syncing.tsx`. `isFetching && data` fades the grid (`data-refreshing`), failed sync leaves a persistent marker with tooltip (not only toast). Acceptance: refetch does not return to skeleton.
5. Overflow and skeleton shape, size S. Files: `PreviewNote/styles.css`, `TrashNote`, `SharedNote`, `TagRow` styles; skeleton CSS in `Notes/styles.css`. 2-line clamp, skeleton uses the grid columns from `NotesGrid`. Acceptance: long URL title wraps, no horizontal scroll.
6. Form a11y audit, size S. Files: `@sito/ui` input and `features/auth/pages/*`, `features/settings/components/Password`. Confirm `aria-invalid`, `aria-describedby`, error icon, validation mode `onBlur`. Test: Testing Library `toHaveAttribute('aria-invalid')`.
