# Changelog

## 0.24.0 - 2026-12-21

### Fixed

- Copying a note link that fails now says so; a save that fails when you close a note tells you and keeps what you typed in the open copy of the note (`2a110b1`)

### Changed

- `@sito/ui` 0.17.0 and `@sito/app-core` 0.1.0-alpha.3 (`916d7a0`)

### Internal

- Explain why cache and saved-tabs storage failures are log-only (`c8ff2b1`)
- Lint forbids `todo`/`fixme` comments; agent docs say to search before writing a helper (`153e4c1`)
- CI reports duplicate code with a non-blocking jscpd step (`d35c823`)
- UI-states rules and archived plans (`55f7feb`); code-health plan archived

## 0.23.0 - 2026-12-18

### Features

- Move guest data to your account: after signing in from guest mode, a dialog offers to move guest notes and tags (tags merged by name), shows progress, and retries only what failed (`a80377e`, `81c4b19`)
- Empty states on the notes list: first use offers "New note"; a search with no results names the query and clears it (`f04701f`)
- Failed loads say so instead of looking empty, with Retry and a copyable error ID on the notes list, Trash, Tags, Shared and public notes (`b0d81a9`)
- Spinners only show after 500 ms and never blink; image uploads say "Uploading image…" (`a5140cf`)
- Refreshing fades the list instead of blanking it; a failed refresh leaves a corner marker with retry (`41ee38e`)
- Long titles wrap to two lines; the loading skeleton matches the note grid (`4124b97`)

### Changed

- Sign-in and password forms validate when leaving a field, not while typing (`1732fac`)
- Remove menu items use the `@sito/ui` error colour; `@sito/ui` 0.15.0 (`ab2112f`, `6247ae9`, `aa71afb`)

### Fixed

- PWA icons padded like native macOS icons and versioned so installed apps refresh (`a96ac88`, `ebe8a05`)

### Internal

- Drop unused `.button-loading` rules (`ee93b5e`)

## 0.22.0 - 2026-12-06

### Features

- Guest mode: use Sito Notas without an account, with notes and tags kept in this browser. "Continue as guest" on the sign-in page; sharing, images and account settings need an account (`d323931`, `c5cd6fe`, `db30d95`, `f7a511a`, `f67709c`)

### Changed

- Use `@sito/app-core` for HTTP, session, account, theme, query client, i18n and consent-gated feature usage; storage keys are kept so sessions stay open (`797efac`, `0790cb8`, `e91f851`, `1de818b`, `a30517a`, `7d6c092`)
- Soft rounded corners instead of pill shapes (`d8cd0bd`)

### Fixed

- Sidebar brand logo aligned with the nav icons (`6bdb070`)

### Internal

- `prettier-plugin-tailwindcss` sorts Tailwind classes (`d983778`)
- Conditional class names built with `clsx` (`3e18afb`)
