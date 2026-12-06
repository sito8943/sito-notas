# Changelog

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
